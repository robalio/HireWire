package com.hirewire.hirewire_api.api;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api")
public class ResumeController {

    private static final long MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

    private final JdbcTemplate jdbcTemplate;

    public ResumeController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @PostMapping(
        path = {"/me/resume", "/resumes/upload"},
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadResume(
        @RequestHeader(value = "X-Applicant-Id", required = false) Integer applicantIdHeader,
        @RequestParam(value = "applicant_id", required = false) Integer applicantIdParam,
        @RequestParam("resume") MultipartFile resumeFile
    ) {
        Integer applicantId = resolveApplicantId(applicantIdHeader, applicantIdParam);
        if (applicantId == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Missing applicant identifier."));
        }

        if (resumeFile == null || resumeFile.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "A non-empty resume file is required."));
        }

        if (resumeFile.getSize() > MAX_RESUME_BYTES) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(Map.of(
                    "error", "Resume exceeds the 5 MB limit.",
                    "max_bytes", MAX_RESUME_BYTES
                ));
        }

        if (!applicantExists(applicantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "error", "Applicant not found.",
                    "applicant_id", applicantId
                ));
        }

        byte[] resumeBytes;
        try {
            resumeBytes = resumeFile.getBytes();
        } catch (IOException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Unable to read uploaded file."));
        }

        if (!isPdf(resumeFile.getContentType(), resumeFile.getOriginalFilename(), resumeBytes)) {
            return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                .body(Map.of("error", "Only PDF resumes are accepted."));
        }

        String safeFilename = sanitizeFileName(resumeFile.getOriginalFilename());

        try {
            jdbcTemplate.update(
                """
                UPDATE applicant
                SET resume = ?, resume_filename = ?, resume_size_bytes = ?
                WHERE applicant_id = ?
                """,
                resumeBytes,
                safeFilename,
                (long) resumeBytes.length,
                applicantId
            );
        } catch (DataAccessException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to store resume.", "message", ex.getMessage()));
        }

        return ResponseEntity.ok(Map.of(
            "applicant_id", applicantId,
            "resume_filename", safeFilename,
            "resume_size_bytes", (long) resumeBytes.length
        ));
    }

    @GetMapping(path = {"/me/resume", "/resumes/download"})
    public ResponseEntity<?> downloadResume(
        @RequestHeader(value = "X-Applicant-Id", required = false) Integer applicantIdHeader,
        @RequestParam(value = "applicant_id", required = false) Integer applicantIdParam
    ) {
        Integer applicantId = resolveApplicantId(applicantIdHeader, applicantIdParam);
        if (applicantId == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Missing applicant identifier."));
        }

        if (!applicantExists(applicantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "error", "Applicant not found.",
                    "applicant_id", applicantId
                ));
        }

        Map<String, Object> resumeRow;
        try {
            resumeRow = jdbcTemplate.queryForMap(
                "SELECT resume, resume_filename, resume_size_bytes FROM applicant WHERE applicant_id = ?",
                applicantId
            );
        } catch (EmptyResultDataAccessException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "error", "Applicant not found.",
                    "applicant_id", applicantId
                ));
        }

        byte[] resumeBytes = (byte[]) resumeRow.get("resume");
        if (resumeBytes == null || resumeBytes.length == 0) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "error", "No resume on file.",
                    "applicant_id", applicantId
                ));
        }

        String filename = Objects.toString(resumeRow.get("resume_filename"), "resume.pdf");
        Object sizeObject = resumeRow.get("resume_size_bytes");
        long contentLength = sizeObject instanceof Number
            ? ((Number) sizeObject).longValue()
            : resumeBytes.length;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentLength(contentLength);
        headers.setContentDisposition(
            ContentDisposition.attachment()
                .filename(filename, StandardCharsets.UTF_8)
                .build()
        );

        return new ResponseEntity<>(new ByteArrayResource(resumeBytes), headers, HttpStatus.OK);
    }

    @DeleteMapping(path = {"/me/resume", "/resumes"})
    public ResponseEntity<?> deleteResume(
        @RequestHeader(value = "X-Applicant-Id", required = false) Integer applicantIdHeader,
        @RequestParam(value = "applicant_id", required = false) Integer applicantIdParam
    ) {
        Integer applicantId = resolveApplicantId(applicantIdHeader, applicantIdParam);
        if (applicantId == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Missing applicant identifier."));
        }

        if (!applicantExists(applicantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "error", "Applicant not found.",
                    "applicant_id", applicantId
                ));
        }

        jdbcTemplate.update(
            """
            UPDATE applicant
            SET resume = NULL,
                resume_filename = NULL,
                resume_size_bytes = NULL
            WHERE applicant_id = ?
            """,
            applicantId
        );

        return ResponseEntity.ok(Map.of(
            "applicant_id", applicantId,
            "deleted", true
        ));
    }

    private Integer resolveApplicantId(Integer headerId, Integer paramId) {
        return headerId != null ? headerId : paramId;
    }

    private boolean applicantExists(Integer applicantId) {
        Integer count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM applicant WHERE applicant_id = ?",
            Integer.class,
            applicantId
        );
        return count != null && count > 0;
    }

    private static boolean isPdf(String contentType, String filename, byte[] bytes) {
        boolean headerMatches = bytes.length >= 4
            && bytes[0] == '%'
            && bytes[1] == 'P'
            && bytes[2] == 'D'
            && bytes[3] == 'F';
        boolean mimeMatches = contentType != null
            && MediaType.APPLICATION_PDF_VALUE.equalsIgnoreCase(contentType);
        boolean extensionMatches = filename != null
            && filename.toLowerCase(Locale.ROOT).endsWith(".pdf");
        return headerMatches && (mimeMatches || extensionMatches);
    }

    private static String sanitizeFileName(String originalFilename) {
        if (originalFilename == null || originalFilename.isBlank()) {
            return "resume.pdf";
        }
        String normalized = originalFilename.replace("\\", "/");
        String leaf = normalized.substring(normalized.lastIndexOf('/') + 1);
        if (leaf.isBlank()) {
            return "resume.pdf";
        }
        return leaf.length() > 255 ? leaf.substring(leaf.length() - 255) : leaf;
    }
}


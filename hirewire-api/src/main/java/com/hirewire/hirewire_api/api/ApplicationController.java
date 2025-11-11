package com.hirewire.hirewire_api.api;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApplicationController {

    private final JdbcTemplate jdbcTemplate;

    public ApplicationController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record ApplicationJsonReq(
        @JsonProperty("applicant_id") Integer applicantId
    ) {}

    private boolean recordExists(String sql, Object... params) {
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, params);
        return count != null && count > 0;
    }

    private ResponseEntity<?> ensureApplicantAndJobExist(Integer applicantId, Integer jobId) {
        if (!recordExists("SELECT COUNT(*) FROM applicant WHERE applicant_id = ?", applicantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Applicant not found", "applicant_id", applicantId));
        }
        if (!recordExists("SELECT COUNT(*) FROM job WHERE job_id = ?", jobId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Job not found", "job_id", jobId));
        }
        return null;
    }

    private ResponseEntity<?> checkAlreadyApplied(Integer applicantId, Integer jobId) {
        if (recordExists("SELECT COUNT(*) FROM application WHERE applicant_id = ? AND job_id = ?", applicantId, jobId)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", "Already applied", "applicant_id", applicantId, "job_id", jobId));
        }
        return null;
    }

    private ResponseEntity<?> insertApplication(Integer applicantId, Integer jobId) {
        final String insertSql = "INSERT INTO application (applicant_id, job_id) VALUES (?, ?)";
        final KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(insertSql, Statement.RETURN_GENERATED_KEYS);
            ps.setInt(1, applicantId);
            ps.setInt(2, jobId);
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();
        if (generatedId == null) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to create application"));
        }

        Map<String, Object> created = Map.of(
            "application_id", generatedId.longValue(),
            "applicant_id", applicantId,
            "job_id", jobId,
            "status", "applied"
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping(
        path = "/jobs/{jobId}/applications",
        consumes = MediaType.APPLICATION_JSON_VALUE
    )
    public ResponseEntity<?> submitApplicationJson(
        @PathVariable Integer jobId,
        @RequestBody ApplicationJsonReq req
    ) {
        if (req == null || req.applicantId() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Missing applicant_id"));
        }
        ResponseEntity<?> notFound = ensureApplicantAndJobExist(req.applicantId(), jobId);
        if (notFound != null) return notFound;

        ResponseEntity<?> conflict = checkAlreadyApplied(req.applicantId(), jobId);
        if (conflict != null) return conflict;

        return insertApplication(req.applicantId(), jobId);
    }

    @PostMapping(
        path = "/jobs/{jobId}/applications",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> submitApplicationMultipart(
        @PathVariable Integer jobId,
        @RequestParam("applicant_id") Integer applicantId,
        @RequestPart(value = "resume", required = false) MultipartFile resume
    ) {
        if (applicantId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Missing applicant_id"));
        }
        ResponseEntity<?> notFound = ensureApplicantAndJobExist(applicantId, jobId);
        if (notFound != null) return notFound;

        ResponseEntity<?> conflict = checkAlreadyApplied(applicantId, jobId);
        if (conflict != null) return conflict;

        // Note: Resume upload storage is not implemented; request is accepted and data ignored.
        return insertApplication(applicantId, jobId);
    }

    @GetMapping("/{applicant_id}/applications")
    public ResponseEntity<?> listUserApplications(@PathVariable("applicant_id") Integer applicantId) {
        try {
            // Confirm user exists to return 404 rather than empty list confusion
            if (!recordExists("SELECT COUNT(*) FROM applicant WHERE applicant_id = ?", applicantId)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Applicant not found", "applicant_id", applicantId));
            }

            String sql = """
                SELECT 
                  a.application_id,
                  a.applicant_id,
                  a.job_id,
                  j.title,
                  j.city,
                  j.state,
                  j.employer_id,
                  'applied' AS status
                FROM application a
                JOIN job j ON j.job_id = a.job_id
                WHERE a.applicant_id = ?
                ORDER BY a.application_id DESC
                """;
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, applicantId);

            return ResponseEntity.ok(rows);
        } catch (EmptyResultDataAccessException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "No applications found for applicant", "applicant_id", applicantId));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch applications", "message", ex.getMessage()));
        }
    }
}



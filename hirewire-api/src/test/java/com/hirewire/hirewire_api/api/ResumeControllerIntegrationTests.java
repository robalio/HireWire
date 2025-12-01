package com.hirewire.hirewire_api.api;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import java.nio.charset.StandardCharsets;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("vm-test")
class ResumeControllerIntegrationTests {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @AfterEach
    void tearDown() {
        jdbcTemplate.update("DELETE FROM applicant WHERE email LIKE 'resume_test_%'");
    }

    @Test
    void uploadResume_withValidPdf_persistsBlobAndMetadata() {
        Integer applicantId = insertApplicant("upload");
        byte[] pdfBytes = Objects.requireNonNull(minimalPdf());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);
        headers.add("X-Applicant-Id", applicantId.toString());

        ByteArrayResource fileResource = new ByteArrayResource(pdfBytes) {
            @Override
            public String getFilename() {
                return "test.pdf";
            }
        };

        HttpHeaders fileHeaders = new HttpHeaders();
        fileHeaders.setContentType(MediaType.APPLICATION_PDF);
        HttpEntity<ByteArrayResource> filePart = new HttpEntity<>(fileResource, fileHeaders);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("resume", filePart);

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
            "/api/me/resume",
            HttpMethod.POST,
            requestEntity,
            new ParameterizedTypeReference<Map<String, Object>>() {}
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        Map<String, Object> payload = Objects.requireNonNull(response.getBody());
        assertThat(payload.get("applicant_id")).isEqualTo(applicantId);
        assertThat(payload.get("resume_filename")).isEqualTo("test.pdf");
        assertThat(((Number) payload.get("resume_size_bytes")).longValue()).isEqualTo(pdfBytes.length);

        Map<String, Object> dbRow = jdbcTemplate.queryForMap(
            "SELECT resume_filename, resume_size_bytes FROM applicant WHERE applicant_id = ?",
            applicantId
        );
        assertThat(dbRow.get("resume_filename")).isEqualTo("test.pdf");
        assertThat(((Number) dbRow.get("resume_size_bytes")).longValue()).isEqualTo(pdfBytes.length);
    }

    @Test
    void downloadResume_streamsPdfWithHeaders() {
        Integer applicantId = insertApplicant("download");
        byte[] pdfBytes = Objects.requireNonNull(minimalPdf());
        jdbcTemplate.update(
            """
            UPDATE applicant
            SET resume = ?, resume_filename = ?, resume_size_bytes = ?
            WHERE applicant_id = ?
            """,
            pdfBytes,
            "download.pdf",
            pdfBytes.length,
            applicantId
        );

        HttpHeaders headers = new HttpHeaders();
        headers.add("X-Applicant-Id", applicantId.toString());
        HttpEntity<Void> requestEntity = new HttpEntity<>(null, headers);

        ResponseEntity<byte[]> response = restTemplate.exchange(
            "/api/me/resume",
            HttpMethod.GET,
            requestEntity,
            byte[].class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getHeaders().getContentType()).isEqualTo(MediaType.APPLICATION_PDF);
        assertThat(response.getHeaders().getContentDisposition().getFilename()).isEqualTo("download.pdf");
        assertThat(response.getHeaders().getContentLength()).isEqualTo(pdfBytes.length);
        byte[] responseBody = response.getBody();
        assertThat(responseBody).isNotNull();
        assertThat(responseBody).containsExactly(pdfBytes);
    }

    private Integer insertApplicant(String suffix) {
        String unique = UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        String email = "resume_test_" + suffix + "_" + unique + "@example.com";
        String username = "resume_user_" + suffix + "_" + unique;

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                "INSERT INTO applicant (first_name, last_name, email, username) VALUES (?, ?, ?, ?)",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setString(1, "Resume");
            ps.setString(2, "Tester");
            ps.setString(3, email);
            ps.setString(4, username);
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();
        if (generatedId == null) {
            throw new IllegalStateException("Failed to generate applicant id for resume test");
        }
        return generatedId.intValue();
    }

    private byte[] minimalPdf() {
        String pdf = """
            %PDF-1.4
            1 0 obj <<>> endobj
            trailer <<>> 
            %%EOF
            """;
        return pdf.getBytes(StandardCharsets.UTF_8);
    }
}


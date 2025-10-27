package com.hirewire.hirewire_api.api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.*;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.util.Map;
import java.util.UUID;
import java.util.Objects;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("vm-test")
class AuthControllerIntegrationTests {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void signup_createsApplicant_andReturns201() {
        String uniqueSuffix = UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String email = "new_" + uniqueSuffix + "@example.com";
        String username = "user_" + uniqueSuffix;

        try {
            // Ensure clean slate for this email/username
            jdbcTemplate.update("DELETE FROM applicant WHERE email = ? OR username = ?", email, username);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            String payload = "{" +
                    "\"first_name\":\"Test\"," +
                    "\"last_name\":\"User\"," +
                    "\"email\":\"" + email + "\"," +
                    "\"username\":\"" + username + "\"" +
                    "}";
            HttpEntity<String> request = new HttpEntity<>(payload, headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    "/api/signup",
                    HttpMethod.POST,
                    request,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );

            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
            Map<String, Object> body = Objects.requireNonNull(response.getBody());
            assertThat(body.get("email")).isEqualTo(email);
            assertThat(body.get("username")).isEqualTo(username);

            Integer count = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM applicant WHERE email = ? AND username = ?",
                    Integer.class,
                    email,
                    username
            );
            assertThat(count).isNotNull();
            assertThat(count).isEqualTo(1);
        } finally {
            // Cleanup the row created by the test
            jdbcTemplate.update("DELETE FROM applicant WHERE email = ? OR username = ?", email, username);
        }
    }

    @Test
    void signup_withDuplicateEmailOrUsername_returns409Conflict() {
        String uniqueSuffix = UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String email = "dupe_" + uniqueSuffix + "@example.com";
        String username = "dupe_" + uniqueSuffix;

        try {
            // Seed an existing applicant to force a duplicate condition
            jdbcTemplate.update(
                    "INSERT INTO applicant (first_name, last_name, email, username) VALUES (?, ?, ?, ?)",
                    "Existing",
                    "User",
                    email,
                    username
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            String payload = "{" +
                    "\"first_name\":\"Another\"," +
                    "\"last_name\":\"Person\"," +
                    "\"email\":\"" + email + "\"," +
                    "\"username\":\"" + username + "\"" +
                    "}";
            HttpEntity<String> request = new HttpEntity<>(payload, headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    "/api/signup",
                    HttpMethod.POST,
                    request,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );

            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
            Map<String, Object> body = Objects.requireNonNull(response.getBody());
            assertThat(body.get("success")).isEqualTo(false);
            assertThat((String) body.get("message")).contains("already in use");
        } finally {
            // Cleanup the seeded row
            jdbcTemplate.update("DELETE FROM applicant WHERE email = ? OR username = ?", email, username);
        }
    }
}



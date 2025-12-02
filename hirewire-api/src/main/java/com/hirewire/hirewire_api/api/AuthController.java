package com.hirewire.hirewire_api.api;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.Map;

// REST controller exposing signup and login endpoints backed by JDBC
@RestController
@RequestMapping("/api")
public class AuthController {

  // Spring's JDBC helper for executing SQL statements
  private final JdbcTemplate jdbcTemplate;

  public AuthController(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  // Simple health check endpoint
  @GetMapping("/ping")
  public Map<String, Object> ping() {
    return Map.of("ok", true);
  }

  // Request/response payload types for login
  public record LoginReq(String username, String password) {
  }

  public record PasswordReq(String password) {
  }

  public record LoginResp(boolean success, String message) {
  }

  // Request payload for signup; maps snake_case JSON to camelCase fields
  public record SignupReq(
      @JsonProperty("first_name") String firstName,
      @JsonProperty("last_name") String lastName,
      String email,
      String username,
      String password) {}
  

  // Creates a new applicant row and returns the created record
  @PostMapping("/signup")
  public ResponseEntity<?> signup(@RequestBody SignupReq req) {

    // Checks for already-existing username or email and if so, returns early
    String checkSql = "SELECT COUNT(*) FROM applicant WHERE email = ? OR username = ?";
    Integer count = jdbcTemplate.queryForObject(checkSql, Integer.class, req.email(), req.username());
    if (count != null && count > 0) {
      return ResponseEntity.status(HttpStatus.CONFLICT)
          .body(Map.of("success", false, "message", "Email or username already in use"));
    }

    final String insertSql = "INSERT INTO applicant (first_name, last_name, email, username, password) VALUES (?, ?, ?, ?, ?)";
    final KeyHolder keyHolder = new GeneratedKeyHolder();

    jdbcTemplate.update(connection -> {
      PreparedStatement ps = connection.prepareStatement(insertSql, Statement.RETURN_GENERATED_KEYS);
      ps.setString(1, req.firstName());
      ps.setString(2, req.lastName());
      ps.setString(3, req.email());
      ps.setString(4, req.username());
      ps.setString(5, req.password());
      return ps;
    }, keyHolder);

    Number generatedId = keyHolder.getKey();
    // If no key is returned, indicate a server-side failure
    if (generatedId == null) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("success", false, "message", "Failed to create user"));
    }

    // Fetch the inserted row by its generated ID
    Map<String, Object> created = jdbcTemplate.queryForMap(
        "SELECT * FROM applicant WHERE applicant_id = ?",
        generatedId.longValue());
    // Respond 201 Created with the new row
    return ResponseEntity.status(HttpStatus.CREATED).body(created);
  }

  // Looks up a user by username; returns 200 with user or 401 if not found
  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody LoginReq req) {
    try {
      // Query for a single user by username
      Map<String, Object> user = jdbcTemplate.queryForMap(
          "SELECT * FROM applicant WHERE BINARY username = ? AND BINARY password = ? LIMIT 1", // Password Authentication
          req.username(),
          req.password());
      return ResponseEntity.ok(Map.of(
          "success", true,
          "user", user));
    } catch (EmptyResultDataAccessException e) {
      // Return 401 (Unauthorized) when no user is found
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
          .body(new LoginResp(false, "Non existent user or incorrect password"));
    }
  }

  // Fetches the latest applicant profile (including resume metadata) by ID
  @GetMapping("/applicants/{applicantId}")
  public ResponseEntity<?> getApplicant(@PathVariable("applicantId") Integer applicantId) {
    try {
      Map<String, Object> user = jdbcTemplate.queryForMap(
          """
          SELECT applicant_id,
                 first_name,
                 last_name,
                 email,
                 username,
                 resume_filename,
                 resume_size_bytes
          FROM applicant
          WHERE applicant_id = ?
          """,
          applicantId
      );
      user.put("exists", true);
      return ResponseEntity.ok(user);
    } catch (EmptyResultDataAccessException e) {
      return ResponseEntity.ok(Map.of(
          "exists", false,
          "applicant_id", applicantId
      ));
    }
  }
}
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

@RestController
@RequestMapping("/api")
public class AuthController {

  private final JdbcTemplate jdbcTemplate;

  public AuthController(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  @GetMapping("/ping")
  public Map<String, Object> ping() {
    return Map.of("ok", true);
  }

  public record LoginReq(String username) {}
  public record LoginResp(boolean success, String message) {}

  public record SignupReq(
      @JsonProperty("first_name") String firstName,
      @JsonProperty("last_name") String lastName,
      String email,
      String username
  ) {}

  @PostMapping("/signup")
  public ResponseEntity<?> signup(@RequestBody SignupReq req) {
    
    //Checks for already-existing username or email and if so, returns early
    String checkSql = "SELECT COUNT(*) FROM applicant WHERE email = ? OR username = ?";
    Integer count = jdbcTemplate.queryForObject(checkSql, Integer.class, req.email(), req.username());
    if (count != null && count > 0) {
    return ResponseEntity.status(HttpStatus.CONFLICT)
        .body(Map.of("success", false, "message", "Email or username already in use"));
  }
    
    final String insertSql = "INSERT INTO applicant (first_name, last_name, email, username) VALUES (?, ?, ?, ?)";
    final KeyHolder keyHolder = new GeneratedKeyHolder();

    jdbcTemplate.update(connection -> {
      PreparedStatement ps = connection.prepareStatement(insertSql, Statement.RETURN_GENERATED_KEYS);
      ps.setString(1, req.firstName());
      ps.setString(2, req.lastName());
      ps.setString(3, req.email());
      ps.setString(4, req.username());
      return ps;
    }, keyHolder);

    Number generatedId = keyHolder.getKey();
    if (generatedId == null) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("success", false, "message", "Failed to create user"));
    }

    Map<String, Object> created = jdbcTemplate.queryForMap(
        "SELECT * FROM applicant WHERE applicant_id = ?",
        generatedId.longValue()
    );
    return ResponseEntity.status(HttpStatus.CREATED).body(created);
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody LoginReq req) {
    try {
      Map<String, Object> user = jdbcTemplate.queryForMap(
          "SELECT * FROM applicant WHERE username = ? LIMIT 1",
          req.username()
      );
      return ResponseEntity.ok(Map.of(
          "success", true,
          "user", user
      ));
    } catch (EmptyResultDataAccessException e) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
          .body(new LoginResp(false, "User not found"));
    }
  }
}
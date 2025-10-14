package com.hirewire.hirewire_api.api;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {

  @GetMapping("/ping")
  public Map<String, Object> ping() {
    return Map.of("ok", true);
  }

  // only username is required now
  public record LoginReq(String username) {}
  public record LoginResp(boolean success, String message) {}

  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody LoginReq req) {
    if ("admin".equalsIgnoreCase(req.username())) {
      return ResponseEntity.ok(Map.of(
          "success", true,
          "user", Map.of("name", req.username())
      ));
    }
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
        .body(new LoginResp(false, "User not found"));
  }
}

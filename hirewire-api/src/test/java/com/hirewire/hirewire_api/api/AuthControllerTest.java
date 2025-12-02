package com.hirewire.hirewire_api.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.PreparedStatementCreator;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.dao.EmptyResultDataAccessException;

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Slice test for the AuthController using MockMvc; injects a mocked JdbcTemplate
@WebMvcTest(AuthController.class)
@Import(AuthControllerTest.MockConfig.class)
class AuthControllerTest {

  @Autowired
  private MockMvc mockMvc;

  @Autowired
  private ObjectMapper objectMapper;

  @Autowired
  private JdbcTemplate jdbcTemplate;

  // Reset the mock between tests to avoid cross-test interference
  @AfterEach
  void resetMocks() {
    Mockito.reset(jdbcTemplate);
  }

  @TestConfiguration
  // Provide a mocked JdbcTemplate bean for the controller under test
  static class MockConfig {
    @Bean
    @Primary
    JdbcTemplate jdbcTemplate() {
      return Mockito.mock(JdbcTemplate.class);
    }
  }

  @Test
  @DisplayName("POST /api/signup returns 201 with created user when insert succeeds")
  void signup_createsUser_whenInsertSucceeds() throws Exception {
    // Simulate insert returning a generated key, then stub fetch of created row
    when(jdbcTemplate.update(Mockito.any(PreparedStatementCreator.class), Mockito.any(KeyHolder.class)))
        .thenAnswer(invocation -> {
          KeyHolder keyHolder = invocation.getArgument(1);
          keyHolder.getKeyList().clear();
          keyHolder.getKeyList().add(Map.of("GENERATED_KEY", 10001L));
          return 1;
        });

    Map<String, Object> created = Map.of(
        "applicant_id", 10001,
        "first_name", "Jane",
        "last_name", "Doe",
        "email", "jane@example.com",
        "username", "jane",
        "password", "secret");
    when(jdbcTemplate.queryForMap(anyString(), Mockito.<Object[]>any())).thenReturn(created);

    Map<String, Object> payload = Map.of(
        "first_name", "Jane",
        "last_name", "Doe",
        "email", "jane@example.com",
        "username", "jane",
        "password", "secret");

    mockMvc.perform(post("/api/signup")
        .contentType(MediaType.APPLICATION_JSON)
        .content(objectMapper.writeValueAsString(payload)))
        .andExpect(status().isCreated())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
        .andExpect(jsonPath("$.applicant_id", is(10001)))
        .andExpect(jsonPath("$.username", is("jane")))
        .andExpect(jsonPath("$.email", is("jane@example.com")));
  }

  @Test
  @DisplayName("POST /api/signup returns 500 when no generated key is returned")
  void signup_returnsServerError_whenNoKeyGenerated() throws Exception {
    // Simulate update call that doesn't populate a generated key
    when(jdbcTemplate.update(Mockito.any(PreparedStatementCreator.class), Mockito.any(KeyHolder.class))).thenReturn(1);

    Map<String, Object> payload = Map.of(
        "first_name", "John",
        "last_name", "Smith",
        "email", "john@example.com",
        "username", "john",
        "password", "secret2");

    mockMvc.perform(post("/api/signup")
        .contentType(MediaType.APPLICATION_JSON)
        .content(objectMapper.writeValueAsString(payload)))
        .andExpect(status().isInternalServerError())
        .andExpect(jsonPath("$.success", is(false)))
        .andExpect(jsonPath("$.message", containsString("Failed to create user")));
  }

  @Test
  @DisplayName("POST /api/login returns 200 with user when username exists")
  void login_returnsUser_whenUsernameExists() throws Exception {
    // Stub DB lookup to return a user map for the given username
    Map<String, Object> user = Map.of(
        "applicant_id", 10023,
        "first_name", "Alex",
        "last_name", "Lee",
        "email", "alex@example.com",
        "username", "alex",
        "password", "secret3");
    // when(jdbcTemplate.queryForMap(anyString(),
    // Mockito.<Object[]>any())).thenReturn(user);
    when(jdbcTemplate.queryForMap(anyString(), eq("alex"), eq("secret3"))).thenReturn(user);

    Map<String, Object> payload = Map.of("username", "alex", "password", "secret3");
    mockMvc.perform(post("/api/login")
        .contentType(MediaType.APPLICATION_JSON)
        .content(objectMapper.writeValueAsString(payload)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success", is(true)))
        .andExpect(jsonPath("$.user.username", is("alex")))
        .andExpect(jsonPath("$.user.applicant_id", is(10023)));
  }

  @Test
  @DisplayName("POST /api/login returns 401 when username not found")
  void login_returnsUnauthorized_whenUsernameNotFound() throws Exception {
    // Simulate DB not finding any row for the username (throws
    // EmptyResultDataAccessException)
    // when(jdbcTemplate.queryForMap(anyString(), Mockito.<Object[]>any()))
    // .thenThrow(new org.springframework.dao.EmptyResultDataAccessException(1));

    when(jdbcTemplate.queryForMap(anyString(), eq("missing"), eq("incorrect")))
        .thenThrow(new EmptyResultDataAccessException(1));

    Map<String, Object> payload = Map.of("username", "missing", "password", "incorrect");

    mockMvc.perform(post("/api/login")
        .contentType(MediaType.APPLICATION_JSON)
        .content(objectMapper.writeValueAsString(payload)))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.success", is(false)))
        .andExpect(jsonPath("$.message", is("Non existent user or incorrect password")));
  }
}
package com.hirewire.hirewire_api;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/db")
public class DbTestController {

	private final JdbcTemplate jdbcTemplate;

	public DbTestController(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
	}

	@GetMapping("/applicants")
	public List<Map<String, Object>> getAllApplicants() {
		return jdbcTemplate.queryForList("SELECT * FROM applicant");
	}

	@PostMapping("/applicants")
	public Map<String, Object> createApplicant(@RequestBody CreateApplicantRequest request) {
		final String insertSql = "INSERT INTO applicant (first_name, last_name, email, username) VALUES (?, ?, ?, ?)";
		final KeyHolder keyHolder = new GeneratedKeyHolder();

		jdbcTemplate.update(connection -> {
			PreparedStatement ps = connection.prepareStatement(insertSql, Statement.RETURN_GENERATED_KEYS);
			ps.setString(1, request.getFirstName());
			ps.setString(2, request.getLastName());
			ps.setString(3, request.getEmail());
			ps.setString(4, request.getUsername());
			return ps;
		}, keyHolder);

		Number generatedId = keyHolder.getKey();
		if (generatedId == null) {
			throw new IllegalStateException("Failed to create applicant: no generated key returned");
		}

		return jdbcTemplate.queryForMap("SELECT * FROM applicant WHERE applicant_id = ?", generatedId.longValue());
	}

	public static class CreateApplicantRequest {
		private String firstName;
		private String lastName;
		private String email;
		private String username;

		public CreateApplicantRequest() {}

		@JsonProperty("first_name")
		public String getFirstName() {
			return firstName;
		}

		@JsonProperty("last_name")
		public String getLastName() {
			return lastName;
		}

		public String getEmail() {
			return email;
		}

		public String getUsername() {
			return username;
		}
	}
}





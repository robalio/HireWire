package com.hirewire.hirewire_api;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/db")
public class DbTestController {

	private final JdbcTemplate jdbcTemplate;

	public DbTestController(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
	}

	@GetMapping("/users")
	public List<Map<String, Object>> getAllUsers() {
		return jdbcTemplate.queryForList("SELECT * FROM users");
	}
}



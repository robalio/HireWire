package com.hirewire.hirewire_api.api;

import java.util.List;
import java.util.Map;

import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs")
public class JobController {
    private final JdbcTemplate jdbcTemplate;

    public JobController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public ResponseEntity<?> getAllJobs() {
        try {
            // modified query to include min_salary
            List<Map<String, Object>> jobs = jdbcTemplate.queryForList(
                "SELECT j.job_id AS id, j.title, e.name AS company, " +
                "j.city AS city, j.state AS state, j.employment_type AS employment_type, " +
                "j.pay AS pay " +   
                "FROM job j " +
                "LEFT JOIN employer e ON j.employer_id = e.employer_id"
            );
            return ResponseEntity.ok(jobs);
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to load jobs", "message", ex.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getJobById(@PathVariable Long id) {
        try {
            Map<String, Object> job = jdbcTemplate.queryForMap(
                "SELECT * FROM job WHERE job_id = ?",
                id
            );
            return ResponseEntity.ok(job);
        } catch (EmptyResultDataAccessException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Job not found"));
        }
    }
}

package com.hirewire.hirewire_api;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class TestController {

	@GetMapping("/test")
	public Map<String, Object> getTest() {
		return Map.of(
			"message", "Hirewire API is up",
			"status", "ok"
		);
	}
}





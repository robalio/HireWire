# Research Report

## Spring Boot API Setup with Gradle (VS Code)

### Summary of Work

I researched and implemented the initial setup for a Spring Boot REST API using **Gradle** in **Visual Studio Code**. I learned how to use the Spring Boot Extension Pack and Spring Initializr to scaffold the project, selected minimal dependencies for an API-first setup, created a smoke‑test controller (`GET /api/test`), configured the app to run locally, and temporarily disabled JPA auto‑configuration to avoid database start‑up errors until MySQL is wired in.

### Motivation

Our project (Hirewire) uses **Spring Boot** as the single backend that owns the database. I needed a fast, repeatable way to spin up a production‑style API skeleton so the React frontend and future Python microservice have a stable HTTP surface to call. The research ensures we have a working Gradle project, a known run command, a health‑check‑like endpoint for verification, and an approach to keep the app booting even before the DB is connected.

### Time Spent

- ~20 minutes, installing/confirming JDK and setting up VS Code extensions (Spring Boot Extension Pack, Java extensions).  
- ~75 minutes, watching setup and beginner tutorial videos and taking notes [^1] [^2].  
- ~20 minutes, generating the project with Spring Initializr (Gradle, Java 25, group `com.hirewire`, artifact `hirewire-api`) and selecting dependencies (Spring Web, Spring Data JPA, MySQL Driver).  
- ~15 minutes, adding a `TestController` and verifying `GET /api/test` returns a message.  
- ~10 minutes, disabling JPA auto‑configuration to prevent boot errors before MySQL is connected [^3].  
- ~10 minutes, running and testing with `./gradlew bootRun` and verifying in the browser/Postman.  

**Total:** approximately **2.5–3.0 hours** (research + implementation).

### Results

#### 1) Tools and extensions
- **VS Code** with **Spring Boot Extension Pack** enabled Spring Initializr integration directly in the editor.  
- Verified local **JDK** (Java 25).

#### 2) Project scaffold (Gradle)
- **Group:** `com.hirewire`  
- **Artifact / name:** `hirewire-api`  
- **Language/Java:** Java 25 via Gradle toolchain (Initializr may default to 21; the toolchain can be bumped in `build.gradle` if needed).  
- **Dependencies chosen now:**  
  - **Spring Web** – to create REST controllers.  
  - **Spring Data JPA** – planned ORM layer to talk to MySQL (kept, but temporarily disabled auto‑config until DB is ready).  
  - **MySQL Driver** – JDBC driver for later DB connectivity.

> Other dependencies like Validation, Actuator, and Flyway will be added in a later commit to keep the initial setup minimal and focused on booting the service.

#### 3) Disable JPA auto‑configuration (temporary)
Until MySQL is running and credentials are set, Hibernate/DataSource auto‑config can fail the app at startup. I used the property‑based approach to exclude it (per Baeldung) so `bootRun` succeeds while we stand up the DB:

`src/main/resources/application.properties`
```properties
# Temporary: prevent Spring Data/Hibernate from trying to auto-configure before MySQL is ready
spring.autoconfigure.exclude=\
org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration,\
org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration
```

This is a *temporary* measure; once MySQL is configured and reachable, we’ll remove these exclusions and add Flyway migrations.

#### 4) Smoke‑test endpoint
I added a minimal controller to confirm the app is up and serving HTTP:

`src/main/java/com/hirewire/api/TestController.java`
```java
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
```

#### 5) Run and verify
Build and run:
```bash
./gradlew bootRun
```
Test in a browser or with curl/Postman:
```bash
curl http://localhost:8080/api/test
# -> "Hirewire API is up"
```

#### 6) Next steps (not done in this research block but unblocked by it)
- Add **Validation**, **Actuator**, and **Flyway** dependencies.  
- Configure MySQL datasource and remove the JPA auto‑config exclusions.  
- Create initial entities/DTOs, repositories, and first real endpoints with pagination.

### Sources

- Create Spring Boot Project in Visual Studio Code | Spring Boot Using VS Code | Spring Boot REST API [^1]  
- Spring Boot Tutorial for Beginners [2025] [^2]  
- Disable Spring Data / JPA Auto‑Configuration (Baeldung) [^3]

[^1]: https://www.youtube.com/watch?v=reNlEKqNwTg&t=195s
[^2]: https://www.youtube.com/watch?v=gJrjgg1KVL4&t=611s
[^3]: https://www.baeldung.com/spring-data-disable-auto-config

package com.hirewire.hirewire_api.repository;

import com.hirewire.hirewire_api.model.Employer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
public class EmployerRepositoryTest {

    @Autowired
    private EmployerRepository employerRepository;

    @Test
    void testSaveAndFindEmployer() {
        // Create a new employer entity
        Employer employer = new Employer();
        employer.setName("Tech Corp");
        employer.setLocation("New York");
        employer.setIndustry("Software");

        // Save to DB
        Employer savedEmployer = employerRepository.save(employer);

        // Verify ID was generated
        assertThat(savedEmployer.getEmployerId()).isNotNull();

        // Retrieve the same employer
        Optional<Employer> retrieved = employerRepository.findById(savedEmployer.getEmployerId());

        assertThat(retrieved).isPresent();
        assertThat(retrieved.get().getName()).isEqualTo("Tech Corp");
        assertThat(retrieved.get().getLocation()).isEqualTo("New York");
        assertThat(retrieved.get().getIndustry()).isEqualTo("Software");
    }
}

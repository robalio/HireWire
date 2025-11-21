package com.hirewire.hirewire_api.repository;

import com.hirewire.hirewire_api.model.Applicant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
public class ApplicantRepositoryTest {

    @Autowired
    private ApplicantRepository applicantRepository;

    @Test
    void testSaveAndFindApplicant() {
        // Create and save a new applicant
        Applicant applicant = new Applicant("Alice", "Smith", "alice.smith@example.com", "alicesmith", "alicepassword");
        Applicant savedApplicant = applicantRepository.save(applicant);

        // Verify applicantId was generated
        assertThat(savedApplicant.getApplicantId()).isNotNull();

        // Retrieve the applicant by id
        Optional<Applicant> retrieved = applicantRepository.findById(savedApplicant.getApplicantId());

        // Verify the retrieved values
        assertThat(retrieved).isPresent();
        assertThat(retrieved.get().getEmail()).isEqualTo("alice.smith@example.com");
        assertThat(retrieved.get().getUsername()).isEqualTo("alicesmith");
    }
}

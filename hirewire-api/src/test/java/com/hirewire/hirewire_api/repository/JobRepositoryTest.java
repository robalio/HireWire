package com.hirewire.hirewire_api.repository;

import com.hirewire.hirewire_api.model.Employer;
import com.hirewire.hirewire_api.model.Job;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
public class JobRepositoryTest {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private EmployerRepository employerRepository;

    @Test
    void testSaveAndFindJob() {
        // Create and save employer
        Employer employer = new Employer();
        employer.setName("Tech Corp");
        employer.setLocation("New York");
        employer.setIndustry("Software");
        Employer savedEmployer = employerRepository.save(employer);

        // Create a new job entity
        Job job = new Job();
        job.setTitle("Software Engineer");
        job.setLocation("Remote");
        job.setPay(BigDecimal.valueOf(120000.00));
        job.setDescription("Develop and maintain software solutions.");
        job.setEmploymentType(Job.EmploymentType.FULL_TIME);
        job.setEmployer(savedEmployer);

        // Save to DB
        Job savedJob = jobRepository.save(job);

        // Verify ID was generated
        assertThat(savedJob.getJobId()).isNotNull();

        // Retrieve the same job
        Optional<Job> retrieved = jobRepository.findById(savedJob.getJobId());

        assertThat(retrieved).isPresent();
        assertThat(retrieved.get().getTitle()).isEqualTo("Software Engineer");
        assertThat(retrieved.get().getLocation()).isEqualTo("Remote");
        assertThat(retrieved.get().getPay()).isEqualByComparingTo(BigDecimal.valueOf(120000.00));
        assertThat(retrieved.get().getDescription()).isEqualTo("Develop and maintain software solutions.");
        assertThat(retrieved.get().getEmploymentType()).isEqualTo(Job.EmploymentType.FULL_TIME);
        assertThat(retrieved.get().getEmployer().getEmployerId()).isEqualTo(savedEmployer.getEmployerId());
    }
}

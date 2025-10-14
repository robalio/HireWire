-- Job Board Database Schema
-- Description: SQL schema for Job Board ERD implementation

CREATE DATABASE IF NOT EXISTS job_board;
USE job_board;

-- applicant table
CREATE TABLE applicant (
    applicant_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL
);
ALTER TABLE applicant AUTO_INCREMENT = 10000;

-- employer table
CREATE TABLE employer (
    employer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    industry VARCHAR(255)
);
ALTER TABLE employer AUTO_INCREMENT = 10000;

-- job table
CREATE TABLE job (
    job_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    pay DECIMAL(10, 2),
    description TEXT,
    employment_type ENUM('Full-time', 'Part-time', 'Contract', 'Temporary', 'Internship'),
    employer_id INT NOT NULL,
    FOREIGN KEY (employer_id) REFERENCES employer(employer_id)
);
ALTER TABLE job AUTO_INCREMENT = 10000;

-- application table
CREATE TABLE application (
    application_id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_id INT NOT NULL,
    job_id INT NOT NULL,
    FOREIGN KEY (applicant_id) REFERENCES applicant(applicant_id),
    FOREIGN KEY (job_id) REFERENCES job(job_id)
);
ALTER TABLE application AUTO_INCREMENT = 10000;

-- End of Schema


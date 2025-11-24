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
    username VARCHAR(255) UNIQUE NOT NULL,
    resume LONGBLOB,
    resume_filename VARCHAR(255),
    resume_size_bytes INT UNSIGNED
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

-- Alter employer and job to replace single location with country/state/city

-- Employer table: remove legacy location and add country/state/city
ALTER TABLE employer 
    DROP COLUMN location,
    ADD COLUMN country VARCHAR(255) AFTER name,
    ADD COLUMN state VARCHAR(255) AFTER country,
    ADD COLUMN city VARCHAR(255) AFTER state;

-- Job table: remove legacy location and add country/state/city
ALTER TABLE job 
    DROP COLUMN location,
    ADD COLUMN country VARCHAR(255) AFTER title,
    ADD COLUMN state VARCHAR(255) AFTER country,
    ADD COLUMN city VARCHAR(255) AFTER state;

-- Ensure primary key columns are explicitly NOT NULL
ALTER TABLE applicant 
    MODIFY COLUMN applicant_id INT NOT NULL AUTO_INCREMENT;

ALTER TABLE employer 
    MODIFY COLUMN employer_id INT NOT NULL AUTO_INCREMENT;

ALTER TABLE job 
    MODIFY COLUMN job_id INT NOT NULL AUTO_INCREMENT;

ALTER TABLE application 
    MODIFY COLUMN application_id INT NOT NULL AUTO_INCREMENT;

-- Applicant table: add resume storage columns when upgrading an existing schema
ALTER TABLE applicant 
    ADD COLUMN IF NOT EXISTS resume LONGBLOB NULL AFTER username,
    ADD COLUMN IF NOT EXISTS resume_filename VARCHAR(255) NULL AFTER resume,
    ADD COLUMN IF NOT EXISTS resume_size_bytes INT UNSIGNED NULL AFTER resume_filename;




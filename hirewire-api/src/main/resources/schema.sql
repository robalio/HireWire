CREATE TABLE IF NOT EXISTS applicant (
  applicant_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  first_name   VARCHAR(100),
  last_name    VARCHAR(100),
  email        VARCHAR(255) UNIQUE,
  username     VARCHAR(100) UNIQUE
);

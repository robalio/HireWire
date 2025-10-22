EMPLOYER:
-employer_id PK
-name
-location
-industry

JOB:
job_id PK
title
location
pay
description
employment_type
employer_id FK

APPLICANT:
applicant_id PK
first_name
last_name
email
username

APPLICATION:
application_id PK
applicant_id FK
job_id FK

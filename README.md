# Specification Document

Please fill out this document to reflect your team's project. This is a living document and will need to be updated regularly. You may also remove any section to its own document (e.g. a separate standards and conventions document), however you must keep the header and provide a link to that other document under the header.

Also, be sure to check out the Wiki for information on how to maintain your team's requirements.

## TeamName

HireWire

### Project Abstract

Our project will develop a job board platform that helps users find internshp and job opportunities without relying on external job sites. Users will be able to browse available positions and apply directly through the system.

<!-- This is an example paragraph written in markdown. You can use *italics*, **bold**, and other formatting options. You can also <u>use inline html</u> to format your text. The example sections included in this document are not necessarily all the sections you will want, and it is possible that you won't use all the one's provided. It is your responsibility to create a document that adequately conveys all the information about your project specifications and requirements.

Please view this file's source to see `<!--comments-->` with guidance on how you might use the different sections of this document.  -->

### Customer

The customer base for this software is primarily unemployed people, more specifically, students who will be the target demographic due to the access to internships as well as full time employment opportunities provided. 

### Specification


<!--A detailed specification of the system. UML, or other diagrams, such as finite automata, or other appropriate specification formalisms, are encouraged over natural language.-->

<!--Include sections, for example, illustrating the database architecture (with, for example, an ERD).-->

<!--Included below are some sample diagrams, including some example tech stack diagrams.-->

#### Technology Stack


```mermaid
flowchart RL
subgraph Front End
	A(Javascript: React)
end
	
subgraph Back End
	B(Python: Flask/FastAPI)
end
	
subgraph Database
	C[(MySQL)]
end

A <-->|"REST API"| B
B <-->|SQLAlchemy| C
```

<!-- We have not decded anything other than tech stack -->


#### Database

```mermaid

---
title: Entity Relationship Database
---

erDiagram
    Applicant ||--o{ Application : "submits"
    Job ||--o{ Application : "receives"
    Employer ||--o{ Job : "posts"

    Applicant {
        int applicant_id PK
        string first_name
	string last_name
        string email
        string username
    }

    Application {
        int application_id PK
        int applicant_id FK
        int job_id FK
    }

    Employer {
        int employer_id PK
        string name
        string location
        string industry
    }

    Job {
        int job_id PK
        int employer_id FK
        string title
	string location
	string pay
	string description
	string employment_type
    }
```

### Standards & Conventions

<!--This is a link to a seperate coding conventions document / style guide-->
[Style Guide & Conventions](STYLE.md)

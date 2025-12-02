# Specification Document

Please fill out this document to reflect your team's project. This is a living document and will need to be updated regularly. You may also remove any section to its own document (e.g. a separate standards and conventions document), however you must keep the header and provide a link to that other document under the header.

Also, be sure to check out the Wiki for information on how to maintain your team's requirements.

## TeamName

HireWire

### Project Abstract

Our project will develop a job board platform that helps users find internship and job opportunities without relying on external job sites. Users will be able to browse available positions and apply directly through the system.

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
	B(Spring Boot)
end
	
subgraph Database
	C[(MySQL)]
end

A <-->|"REST API"| B
B <-->|JDBC| C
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


## Local Development - Boot Instructions

This section outlines how to run the full stack locally: the React frontend, the SSH tunnel to MySQL, and the Spring Boot API. Follow the steps in separate terminals.

### Prerequisites

- Node.js 18+ and npm
- Java 21 (matching the Gradle toolchain)
- SSH client (OpenSSH) configured to access the CS lab host
- MySQL accessible via the CS lab network (through SSH tunnel)

### 1) Start the frontend (Terminal A)

```bash
cd frontend/login-app
npm install
npm install react-router-dom
npm run dev
```

The Vite dev server will start (by default at `http://localhost:5173`). The `vite.config.js` proxies `/api` to `http://localhost:8080`.

### 2) Open the SSH tunnel to MySQL (Terminal B)

Forward local port `3307` to the remote MySQL `3306` on the CS host. Replace `<cs-username>` with your CS account username and enter your CS password when prompted.

```bash
ssh -L 127.0.0.1:3307:127.0.0.1:3306 <cs-username>@cs506x03.cs.wisc.edu
```

Once the tunnel is open, use the following command to access MySQL running inside the Docker container.

```bash
docker exec -it mysql-container mysql -u root -p
```

When prompted, enter the MySQL root password:

```bash
Enter password: password
```

Once logged in, you can execute the following SQL commands:
1. Show all databases:
    ```bash
    show databases;
    ```
    
2. Select the `job_board` database:
    ```bash
    use job_board
    ```
3. Show all tables in the `job_board` database
    ```bash
    show tables;
    ```
4. View all rows from any table. Replace `<table_name>` with the name of the table you want to view (e.g. `applicant`).
    ```bash
    select * from <table_name>;
    ```

Keep this session open while you develop. The Spring app connects to MySQL via `jdbc:mysql://127.0.0.1:3307/job_board`. Re-run the last SQL command above to see updates to a table between queries.

### 3) Run the Spring Boot API (Terminal C)

```bash
cd hirewire-api
./gradlew bootRun
```

The API will start on `http://localhost:8080`. Endpoints used by the frontend include:

- `POST /api/signup` — create a new applicant
- `POST /api/login` — fetch applicant by username
- `GET /api/ping` — simple health check

### Notes & Dependencies

- Database credentials and JDBC URL are configured in `hirewire-api/src/main/resources/application.properties`:
  - URL: `jdbc:mysql://127.0.0.1:3307/job_board?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`
  - Driver: `com.mysql.cj.jdbc.Driver`
- Gradle dependencies (see `hirewire-api/build.gradle`): Spring Web, Spring Data JPA, MySQL Connector/J
- Java toolchain: Java 21 (ensure your local JDK aligns or let Gradle toolchain provision it)
- Frontend dev server: Vite, React; API calls are proxied via `/api` to the backend during development

If `bootRun` cannot reach the database, verify the SSH tunnel is running and that your CS credentials permit connecting to MySQL on the remote host.

### Deployment

Use this workflow if you want to develop the React frontend locally but connect it to the stable backend already deployed on the `cs506x03` VM.

#### 1) Stop Local Services

Ensure that you have stopped any local instances of the Spring Boot API and the Database Tunnel to avoid port conflicts.

#### 2) Tunnel to Remote Backend

Open a terminal and run the following command to forward your local port `8080` to the remote VM's port `8080`. Replace `<cs-username>` with your actual CS username.

```bash
ssh -L 8080:localhost:8080 <cs-username>@cs506x03.cs.wisc.edu
```

#### 3) Frontend: open another terminal and input; npm run dev

### Standards & Conventions

<!--This is a link to a seperate coding conventions document / style guide-->
[Style Guide & Conventions](STYLE.md)
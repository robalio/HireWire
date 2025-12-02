# Research Report

## Backend Deployment Strategy & CI/CD Automation on CS506 Team VM

### Summary of Work

This research focused on establishing a robust deployment pipeline for our Spring Boot backend on the departmental Team VM (`cs506x03`). The work involved packaging the application as an executable JAR, deploying it to a remote Linux environment, and configuring the necessary networking infrastructure (SSH Tunneling and CORS) to allow our local React frontend to communicate with the remote backend. Furthermore, I automated this entire process by implementing a GitLab CI/CD pipeline that builds, tests, and deploys the code automatically upon merging to the `main` branch, utilizing SSH keys with AFS (Andrew File System) permission configurations.

### Motivation

Our project relies on a MySQL database hosted on the CS department's infrastructure, which is not accessible from external networks. This created a significant bottleneck where team members could not run the full stack locally. We needed to deploy the backend to the Team VM to coexist with the database. Additionally, manually uploading JAR files and restarting servers via SSH was error-prone and inefficient. Therefore, establishing an automated CI/CD pipeline was crucial to ensure rapid iteration and a stable shared development environment for the team.

### Time Spent

Approximately 3 hours were spent on this research:

- **1 hours:** Investigating Spring Boot packaging and initial manual deployment (SCP/SSH).
- **1 hours:** Research on debugging connectivity issues, specifically configuring Global CORS support and establishing SSH Tunnels to bypass the campus firewall.
- **1 hours:** Research on Setting up GitLab CI/CD, researching UW-Madison specific AFS file permissions for SSH keys, and writing the server-side automation scripts.

### Results

#### 1. Deployment Architecture & Connectivity

The most critical finding was that direct access to port `8080` (where our Tomcat server runs) is blocked by the campus firewall. To solve this, we adopted a **hybrid development model**:

- **Backend:** Runs on the Team VM (`cs506x03`) to access the local Docker MySQL container.
- **Frontend:** Runs locally on developers' machines.
- **Bridge:** We utilize **SSH Tunneling** (`ssh -L 8080:localhost:8080 user@host`) to map the remote backend to the local machine.

To enable this, I had to modify the Spring Boot configuration to handle **CORS (Cross-Origin Resource Sharing)**. By default, browsers block requests from `localhost:5173` (Frontend) to `localhost:8080` (Backend Tunnel). I implemented a `WebMvcConfigurer` to explicitly allow these origins^1.

#### 2. Process Management & "Zombie" Processes

I learned that simply closing the SSH terminal kills the backend process. The solution is using `nohup` (No Hang Up) combined with background execution (`&`). However, restarting the server introduced "Address already in use" errors. I developed a shell script logic to handle graceful restarts:

1. Identify the PID of the running JAR using `ps -ef`.
2. Terminate it using `kill -9`.
3. Start the new instance with `nohup`.

#### 3. AFS Permissions & SSH Keys (Critical for CI/CD)

Automating deployment required the GitLab Runner to SSH into our VM without a password. However, `ssh-copy-id` failed initially because the CS department uses **AFS (Andrew File System)**. Standard Linux permissions (`chmod 700`) were insufficient. I discovered that the SSH daemon requires AFS-specific Access Control List (ACL) permissions to read the `authorized_keys` file. The solution required granting "read" and "lookup" permissions to the system:

#### 4. The CI/CD Pipeline

I implemented a `.gitlab-ci.yml` pipeline with a `deploy` stage. It performs the following steps automatically:

- Installs an SSH agent.
- Injects the private deployment key.
- Transfers the build artifact (JAR) via `scp`.
- Executes a remote script (`start.sh`) on the VM to restart the service with the correct database credentials.

### Sources

- Spring Boot CORS Configuration Guide
- OpenAFS User Guide - Access Control Lists
- GitLab CI/CD SSH Keys Documentation
- Nohup Command Usage in Linux
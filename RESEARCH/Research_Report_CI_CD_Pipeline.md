## Research Report

### **Implementing a CI/CD Pipeline in GitLab**

#### **Summary of Work**

I researched how to design a correct and maintainable CI/CD pipeline for a full-stack web application using GitLab’s built-in runners. The goal was to understand how CI/CD can automate builds, tests, and quality checks across separate frontend (React + Vite) and backend (Spring Boot) projects. Through trial and comparison, I studied job dependencies, caching strategies, and stage design, and determined how GitLab interprets `.gitlab-ci.yml` in multi-module repositories.

------

#### **Motivation**

Our team’s codebase is split between two independent services that must stay synchronized.

Before adding automated testing and deployment, every developer had to build and run both parts manually. To make collaboration smoother, I wanted to answer several questions through research:

1. How does GitLab structure jobs and stages for projects with multiple sub-folders (frontend + backend)?
2. How do “needs” and “rules” influence job execution order?
3. How can we extend this setup to include style-checks and deployment without rewriting the pipeline?
4. What is the most efficient way to cache dependencies (npm + Gradle) between runs?

------

#### **Time Spent**

- ~45 minutes learning GitLab’s documentation on pipelines, runners, and YAML schema.
- ~25 minutes of examples of multi-module CI pipelines and understanding “needs” vs. “stages.”
- ~20 minutes testing pipeline triggers, observing how commits and merge requests create distinct pipeline contexts.

------

#### **Results**

The research phase clarified several key ideas about how CI/CD works conceptually:

**CI as reproducibility.**
Each job runs in a clean container, so every dependency (JDK, Node, npm, Gradle) must be explicitly declared. This taught me to think of pipelines as “mini-environments” that rebuild our app from zero every time.

**Stages and dependencies.**
At first I assumed the `stages:` order determined all dependencies, but I learned that GitLab uses `needs:` to model job-to-job relationships more flexibly. This helps parallelize frontend and backend builds while keeping tests dependent on successful builds.

**Pipeline triggers.**
By experimenting with `rules:` I discovered how to control when pipelines run—e.g., only on merge requests or when merging to `main`. This prevents unnecessary runs while ensuring integration safety. (When I push to the remote main, it will automatically  trigger three tests except backend, and when merged, all tests would be on track.)

**Caching & artifacts.**
Caching is global and speeds up dependency installation, whereas artifacts are job outputs passed to later stages. It helped reduce redundant builds.

**CI failures as feedback.**
Early pipeline failures (such as testing the non-existent task in Gradle) became valuable learning materials. They revealed how runners handle Gradle tasks and environment paths, and how error logs can lead to configuration refinement.

------

#### **Verification**

To verify my understanding, I used the GitLab UI and projects in other courses (my CS544) to observe how different commits trigger pipelines, inspected the job logs line-by-line, and confirmed that artifacts flowed correctly between stages. When the final run on `main` showed all four green checks (install → build → test → deploy), it validated both the configuration and my conceptual model of the process.

------

#### **Sources**

1. GitLab CI/CD Documentation – https://docs.gitlab.com/ee/ci/
2. GitLab YAML Reference (jobs, stages, and needs) – https://docs.gitlab.com/ee/ci/yaml/
3. GitLab Runners and Caching Behavior – https://docs.gitlab.com/runner/
4. Example CI pipelines for multi-project repositories – GitLab examples.
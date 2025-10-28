# Research Report

## Public Job Listings API for Seeding Job Table

### Summary of Work

I evaluated multiple "public" job listing APIs to identify a free‑tier source suitable for seeding our `job` table as defined in `job_board.sql`. I first scanned aggregated public API catalogs, then reviewed Google’s Talent Solution Job Search API, and finally selected the Adzuna API for its generous free tier, public listings, and excellent developer experience. I created credentials (app_id and app_key), validated responses via the interactive docs and Postman, and confirmed the returned fields (`title`, `description`, `company`, `location`) align with our schema and can directly populate our database.

### Motivation

Our plan is to pull job data from a publicly available API, seed our hosted database with the results, and then display that data in the frontend. We need an API that is simple, reliable, and cost‑effective for a small‑scale web app, while exposing fields that map cleanly to our `job` and `employer` tables.

### Time Spent

- ~10 minutes: Browsed public API catalogs to shortlist job data sources [^1].
- ~15 minutes: Reviewed Google Talent Solution Job Search basics and pricing/fit [^2].
- ~25 minutes: Evaluated Adzuna’s docs, created credentials, explored interactive responses [^3].
- ~10 minutes: Tested the Adzuna search endpoint in Postman to verify fields/shape [^4].

Total: ~1 hour.

### Results

#### 1) Options considered and selection
- Public API catalogs [^1]: Many “public” listings are actually paid or require enterprise access.
- Google Talent Solution Job Search [^2]: Powerful ML search/ranking but paid and overkill for our scope.
- Adzuna [^3]: Public listings with a generous free tier; easy signup with university email; excellent interactive docs showing real JSON responses.

Adzuna was chosen because it meets our needs for cost, simplicity, and data coverage.

#### 2) Endpoint verified
I tested `GET https://api.adzuna.com/v1/api/jobs/us/search/1` with my `app_id` and `app_key` in Postman [^4]. The response includes an array of job results containing keys we need:
- `title`
- `description`
- `company.display_name`
- `location.display_name` (and `location.area` for finer granularity)
- `salary_min`, `salary_max` (when available)
- `contract_time` / `contract_type` (can inform employment type)

The interactive docs on Adzuna’s site also allow live requests, which helped confirm the exact field names and nesting before writing any code.

#### 3) Mapping to our schema (`job_board.sql`)
Our existing schema defines:
- `job` table: `title`, `location`, `pay` (DECIMAL), `description`, `employment_type`, `employer_id`
- `employer` table: `name`, `location`, `industry`

Proposed field mapping from Adzuna → our DB:
- `job.title` ← `title`
- `job.location` ← `location.display_name` (or a join of `location.area`)
- `job.description` ← `description`
- `job.pay` ← average of `salary_min` and `salary_max` when both present; else use whichever exists; else `NULL`
- `job.employment_type` ← map from `contract_time`/`contract_type`:
  - `contract_time: full_time` → `Full-time`
  - `contract_time: part_time` → `Part-time`
  - `contract_type: contract` → `Contract`
  - If missing or ambiguous, default to a sensible value or leave `NULL` and backfill later
- `employer.name` ← `company.display_name`
- `employer.location` ← prefer `location.display_name` if we want to propagate employer location from postings; can be `NULL` initially

Note: We will need to de‑duplicate employers by `company.display_name` (case‑insensitive) before inserting `job` rows with the corresponding `employer_id`.

#### 4) Seeding and display flow
1. Backend fetcher calls Adzuna’s search endpoint with pagination (e.g., `results_per_page`, optional filters like `what`, `where`).
2. Transform each result into our normalized schema:
   - Upsert employer by `company.display_name` → get `employer_id`.
   - Insert job with mapped fields and `employer_id`.
   - Optionally compute `pay` from salary range.
3. Store to our hosted DB.
4. Frontend queries our API to display jobs, leveraging existing React pages/components.

#### 5) Quick test notes (Postman)
- Method: `GET`
- URL: `https://api.adzuna.com/v1/api/jobs/us/search/1`
- Required params: `app_id`, `app_key`
- Helpful params during testing: `results_per_page`, `what`
- Status: 200 OK with `results` array containing the fields listed above.

### Sources

- Public APIs catalog [^1]
- Google Talent Solution Job Search basics [^2]
- Adzuna API overview and interactive docs [^3]
- Adzuna US search endpoint (tested in Postman) [^4]

[^1]: https://publicapis.dev/
[^2]: https://docs.cloud.google.com/talent-solution/job-search/v3/docs/basics
[^3]: https://developer.adzuna.com/overview
[^4]: https://api.adzuna.com/v1/api/jobs/us/search/1

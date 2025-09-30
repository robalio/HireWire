# Style Guide & Conventions

This document captures team-wide conventions for documentation and code.

## File Naming
- Docs and assets: lowercase-hyphen (e.g., `project-overview.md`, `logo-dark.png`).
- Python: `snake_case.py` for modules, `CamelCase` for classes, `snake_case` for functions/vars.
- JavaScript/TypeScript: `camelCase` for functions/vars, `PascalCase` for React components, files `kebab-case.tsx`.
- SQL: lowercase with underscores for tables and columns (e.g., `job_postings`, `created_at`).
- No spaces; use descriptive names over abbreviations.

## Markdown Formatting
- One top-level `#` title per document; use `##` and `###` for sections.
- Prefer unordered lists with `-` and fenced code blocks with language tags (```python, ```sql, ```bash).
- Link style: `[text](relative-or-absolute-url)`.
- Keep lines reasonably short (wrap ~100 chars) for diff readability.

## Document Layout
- Begin with a short purpose/overview paragraph.
- Organize content with clear headings; use tables for structured lists (e.g., roles, decisions).
- Place references/links at the bottom when lengthy.

## Capitalization
- Use sentence case for headings except proper nouns and acronyms (e.g., React, API, SQL).
- In code, follow language norms (classes in `CamelCase`, constants in `UPPER_SNAKE_CASE`).


## General Code Style (High-Level)
- Write small, single-purpose functions with descriptive names.
- Handle errors explicitly; fail fast with meaningful messages.
- Add brief docstrings/comments for non-obvious logic (explain “why”, not “what”).
- Keep lines to a reasonable length; format consistently with language tooling.

## Git Workflow
- Branch names: `initials/feature`.
- Write commit messages in present tense, with a short subject (72 characters or fewer) and an optional explanatory body.
- Pull Requests: small, focused, with a short summary, screenshots or snippets when UI/API changes.

If a case is not covered here, be consistent with the surrounding code and document the decision briefly in this file.
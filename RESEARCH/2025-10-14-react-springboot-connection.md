# Research Report

## Connecting React (Vite) to Spring Boot

### Summary of Work

I researched how to connect a React (Vite) frontend to a Spring Boot backend. I compared two development-time options—CORS (we do not need this) vs. a Vite dev proxy—wrote down a simple `/api/...` contract, and outlined how to verify requests in the browser’s Network panel. Based on that, I put together a repeatable, team-friendly workflow where the frontend calls the backend and renders JSON responses without cross-origin headaches.

### Motivation

Our project has a Spring Boot backend that provides REST endpoints and a React (Vite) frontend that will consume them. To make progress on any user-facing features (login, lists, dashboards), the frontend must reliably call the backend during local development and later in production. I needed to learn the cleanest and most convenient approach to: (1) run apps independently on different ports, (2) avoid cross-origin issues, (3) standardize endpoint structure and error responses, (4) define success criteria for the connection.

### Time Spent

~30 minutes surveying Spring Boot configuration and common pitfalls

~10 minutes reviewing Vite dev proxy and environment-variable patterns

~15 minutes generating google docs and sharing in groups (https://docs.google.com/document/d/1s6QQUSsHN1oY93U_7tSTqFyhvZ1S7Y5zuWwSImOBBaY/edit?tab=t.0#heading=h.4r437d74p5ni)

~15 minutes writing and organizing this report

### Results

I started by reviewing the Spring Boot web layer and typical CORS configuration[^2]. For our setup, the backend runs at `http://localhost:8080` and the Vite dev server runs at `http://localhost:5173`. Since those are different origins, solve it with CORS or a proxy. We chose the **Vite dev proxy** so the frontend just calls relative paths and we don’t need to touch CORS in development.

I also reviewed the Vite development server proxy feature[^3], which forwards `/api/...` from the frontend to `http://localhost:8080` behind the scenes. This keeps local calls simple and consistent—as long as we keep all backend routes under a common prefix like `/api`.

To make the connection reproducible for the team, I documented a minimal workflow:

1. **Run services independently**
   - Backend: start Spring Boot and expose endpoints under `/api/...` (e.g., `/api/ping`, `/api/login`).
   - Frontend: start Vite on port 5173.
   - Confirm backend health by requesting an endpoint that returns a simple JSON object (e.g., `{ "ok": true }`).
2. **Choose one connection strategy for development**
   - **Dev proxy on frontend:** forward `/api` to `http://localhost:8080`; keep frontend calls as relative paths (e.g., `/api/test`) so proxying works automatically.
3. **Standardize the API contract**
   - All endpoints are prefixed with `/api/...`.
   - Responses use consistent JSON shapes (e.g., `{ "success": true, "data": ... }` or `{ "success": false, "code": "...", "message": "..." }`).
   - Document method, path, request body, response shape, and error codes for each endpoint so the frontend can implement without guesswork.
4. **Verify the connection**
   - From the frontend, request a simple backend endpoint (e.g., `/api/test` or `/api/ping`).
   - In the browser Network panel, confirm the request URL, method, status (e.g., `200 OK`), and JSON response body.
   - Define a visible success criterion in the UI (e.g., render “API is alive”) so teammates can quickly verify.
5. **Prepare for production**
   - Use environment variables for the API base URL so the same build can target different backends.
   - If deploying separately (frontend host + backend host), ensure HTTPS and correct headers on the backend.
   - If bundling the SPA into Spring Boot, serve built static assets and route non-`/api` paths to the SPA entry file.

These steps give us a simple, practical path to integrate the two apps and reduce onboarding time for teammates.

### Sources

- Spring Boot Reference (Web / MVC / REST basics)[^1]
- Spring Framework CORS documentation[^2]
- Vite Dev Server Proxy Guide[^3]
- Axios HTTP Client (optional frontend request library[^4]

### Footnotes

[^1]:https://docs.spring.io/spring-boot/docs/current/reference/htmlsingle/
[^2]: https://docs.spring.io/spring-framework/reference/web/webmvc-cors.html
[^3]:https://vitejs.dev/config/server-options.html#server-proxy
[^4]:https://axios-http.com/
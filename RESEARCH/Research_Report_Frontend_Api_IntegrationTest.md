# Research Report

## Vitest Mocking & API Testing

### Summary of Work

I learned how to test API calls in JavaScript using **Vitest**, focusing on our `loginUser` and `signupUser` functions. I practiced mocking the `fetch()` function so the tests don’t actually call the real backend. 

I also learned to write a small script to test if the backend is running by making real requests to `/signup` and `/login` on `localhost:8080`.

This helped me understand how to check both **mocked tests** (fake backend) and **real integration tests** (actual backend).

------

### Motivation

Our frontend needs to connect with the backend for user login and signup, so I needed to make sure both work correctly.
 I wanted to:

- Learn how to **mock API calls** in unit tests so I can test the logic even without starting the backend.
- Then run **real integration tests** with the backend and database running to make sure everything works end-to-end.
- Understand how to test both **success** and **error** responses (like HTTP 200, 201, 401, 409).
- Practice using **Vitest**, since our project is built with **Vite**, and Vitest works perfectly with it.
- Create a simple test script that can run in **CI/CD** or locally to check if the backend is up and responding.

------

### Time Spent

- 45 min — Watched a YouTube tutorial on **Vitest mocking** and `vi.spyOn()` basics [^4]
- 10 min — Watched a short **frontend API testing with Vitest** walkthrough (mocking `fetch`, handling status codes)[^7]  
- 25 min — Read **Vitest docs** on mocking utilities (`vi.spyOn`, `mockResolvedValueOnce`, `vi.restoreAllMocks`) [^1]  
- 20 min — Read **MDN Fetch** guide (request/response shape, `.json()` vs `.text()`, status) [^2]
- 15 min — Read **Node.js docs** on `process.exit()` and exit codes for CI usage [^3]  
- 20 min — Skimmed a **Vitest vs Jest** comparison article to confirm mocking patterns carry over (notes on API parity)  [^5]  
- 15 min — Reviewed example test snippets from community repos/blog posts (patterns for asserting JSON shape & regex on IDs)  [^6]  

**Total:** ~ 150 minutes (research-only; excludes coding/execution)

------

### Results

#### What I learned

- How to **mock `fetch()`** using `vi.spyOn(global, "fetch")` so the code thinks it’s calling the backend, but it’s actually using fake data.
- How to test **different status codes** (200 success, 401 unauthorized, 409 duplicate user, etc.).
- Each test should call `vi.restoreAllMocks()` after running, so the next test isn’t affected.
- How to use `expect(...).toMatchObject()` and regex checks like `/^\d{5}$/` to confirm data formats.
- How to build a small Node.js script that uses `fetch()` to call the real API and log whether it’s working.

#### Example Code

```
vi.spyOn(global, "fetch").mockResolvedValueOnce({
  ok: true,
  status: 200,
  json: async () => ({ success: true, user: { username: "alex" } }),
});

const out = await loginUser("alex");
expect(out.success).toBe(true);
expect(out.user.username).toBe("alex");
```

#### What went well

- The mock tests run really fast and don’t need the backend to be running.
- The integration tests worked well with the real backend and database — both signup and login went through fine.
- Now the setup covers both parts: quick mock tests for logic, and real tests for the full system.
- The integration test script is easy to run and helps check if everything is working before pushing.
- I finally get the difference between **mock tests** (fake backend) and **integration tests** (real backend), and how they work together.

#### What I would do next

Next time, I’d like to test more complex cases (like server timeouts or invalid JSON) and maybe try a testing library like **Supertest** for Express APIs.

------

### Sources

[^1]: https://vitest.dev/guide/mocking  
[^2]: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch  
[^3]: https://nodejs.org/api/process.html  
[^4]: https://www.youtube.com/watch?v=FJRuG85tXV0  
[^5]: https://dev.to/thejaredwilcurt/vitest-vs-jest-benchmarks-on-a-5-year-old-real-work-spa-4mf1 
[^6]: https://github.com/vitest-dev/vitest/tree/main/examples
[^7]: https://www.youtube.com/watch?v=7gzn9QUByBU





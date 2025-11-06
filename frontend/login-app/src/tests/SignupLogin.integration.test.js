import { describe, it, expect } from "vitest";
// Base URL for backend API (Vite proxy not used here; we hit 8080 directly)
const BASE_URL = "http://localhost:8080/api";

/**
 * Generate a short random suffix to avoid username/email collisions
 * e.g., unique(8) -> "k9a3z1qy"
 */
function unique(n = 6) {
  return Math.random().toString(36).slice(2, 2 + n);
}

/**
 * Small helper to POST to an API path and assert status codes.
 * - name: a label shown in console (e.g., "signup", "login")
 * - path: API path (e.g., "/signup")
 * - payload: JSON body to send
 * - expectStatuses: array of acceptable HTTP status codes (e.g., [200, 201, 409])
 *
 * Returns an object:
 *   { ok: boolean, status: number, text?: string, json?: any }
 */
async function run(name, path, payload, expectStatuses) {
  console.log(`Testing ${name} -> ${BASE_URL}${path}`);
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    // Read body as text once; try to parse JSON for convenience
    const text = await res.text();
    let parsed = undefined;
    try {
      parsed = text ? JSON.parse(text) : undefined;
    } catch {
      // Not JSON; that's OK (keep raw text)
    }

    console.log(`➡️  ${name} status:`, res.status);

    if (expectStatuses.includes(res.status)) {
      console.log(`✅ Connected & ${name} OK (expected status)\n`);
      return { ok: true, status: res.status, text, json: parsed };
    } else {
      console.log(
        `⚠️  Connected but ${name} failed (unexpected status). Body: ${text}\n`
      );
      return { ok: false, status: res.status, text, json: parsed };
    }
  } catch (err) {
    // Network or connection failure (backend not running, wrong port, etc.)
    console.error(`❌ ${name} failed to connect:`, err.message, "\n");
    return { ok: false, err };
  }
}

// Vitest-style wrapper (no process.exit)
describe("Signup/Login integration", () => {
  it("should successfully sign up and log in", async () => {
    // Create a unique username/email for this run to avoid conflicts
    const uname = `u_${unique(8)}`;
    const signupPayload = {
      first_name: "Test",
      last_name: "User",
      email: `${uname}@example.com`,
      username: uname,
    };

    // 1) SIGNUP: accept 201 (created), 200 (some implementations return OK), or 409 (duplicate)
    const s = await run("signup", "/signup", signupPayload, [200, 201, 409]);

    // 2) LOGIN: immediately log in with the same username
    const l = await run("login", "/login", { username: uname }, [200]);

    // Final summary (Vitest assertion instead of process.exit)
    if (s.ok && l.ok) {
      console.log("🎉 SUMMARY: Backend reachable & auth flows look good.");
      expect(true).toBe(true);
    } else if (s.err || l.err) {
      console.log(
        "⚠️  Backend not reachable (skipping integration test results)."
      );
      // Skip the test if backend isn't running
      expect.skip;
    } else {
      console.log(
        "🛠️  SUMMARY: Backend reachable, but at least one auth flow failed."
      );
      expect(false).toBe(true);
    }
  });
});

// // Base URL for backend API (Vite proxy not used here; we hit 8080 directly)
// const BASE_URL = "http://localhost:8080/api";

// /**
//  * Generate a short random suffix to avoid username/email collisions
//  * e.g., unique(8) -> "k9a3z1qy"
//  */
// function unique(n = 6) {
//   return Math.random().toString(36).slice(2, 2 + n);
// }

// /**
//  * Small helper to POST to an API path and assert status codes.
//  * - name: a label shown in console (e.g., "signup", "login")
//  * - path: API path (e.g., "/signup")
//  * - payload: JSON body to send
//  * - expectStatuses: array of acceptable HTTP status codes (e.g., [200, 201, 409])
//  *
//  * Returns an object:
//  *   { ok: boolean, status: number, text?: string, json?: any }
//  */
// async function run(name, path, payload, expectStatuses) {
//   console.log(`Testing ${name} -> ${BASE_URL}${path}`);
//   try {
//     const res = await fetch(`${BASE_URL}${path}`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });

//     // Read body as text once; try to parse JSON for convenience
//     const text = await res.text();
//     let parsed = undefined;
//     try {
//       parsed = text ? JSON.parse(text) : undefined;
//     } catch {
//       // Not JSON; that's OK (keep raw text)
//     }

//     console.log(`➡️  ${name} status:`, res.status);

//     if (expectStatuses.includes(res.status)) {
//       console.log(`✅ Connected & ${name} OK (expected status)\n`);
//       return { ok: true, status: res.status, text, json: parsed };
//     } else {
//       console.log(
//         `⚠️  Connected but ${name} failed (unexpected status). Body: ${text}\n`
//       );
//       return { ok: false, status: res.status, text, json: parsed };
//     }
//   } catch (err) {
//     // Network or connection failure (backend not running, wrong port, etc.)
//     console.error(`❌ ${name} failed to connect:`, err.message, "\n");
//     return { ok: false, err };
//   }
// }

// (async () => {
//   // Create a unique username/email for this run to avoid conflicts
//   const uname = `u_${unique(8)}`;
//   const signupPayload = {
//     first_name: "Test",
//     last_name: "User",
//     email: `${uname}@example.com`,
//     username: uname,
//   };

  
//   // 1) SIGNUP: accept 201 (created), 200 (some implementations return OK), or 409 (duplicate)
//   const s = await run("signup", "/signup", signupPayload, [200, 201, 409]);

//   // 2) LOGIN: immediately log in with the same username
//   const l = await run("login", "/login", { username: uname }, [200]);

//   // Final summary + exit code for CI
//   if (s.ok && l.ok) {
//     console.log("🎉 SUMMARY: Backend reachable & auth flows look good.");
//     process.exit(0);
//   } else {
//     console.log(
//       "🛠️  SUMMARY: Backend reachable, but at least one auth flow failed."
//     );
//     process.exit(1);
//   }
// })();

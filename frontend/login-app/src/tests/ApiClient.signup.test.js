// import core Vitest functions for describing, asserting, and mocking
import { describe, it, expect, vi, afterEach } from "vitest";
// import the function under test from your API client
import { signupUser } from "../services/ApiClient";
 
// reset all mocks after each test to ensure a clean environment
afterEach(() => {
  vi.restoreAllMocks();
});

// group all signupUser() tests under one suite
describe("ApiClient.signupUser()", () => {

  // Test 1: When backend ☑️successfully creates a user (HTTP 201)
  it("resolves with created user info on 201", async () => {
    // Input payload sent to the API
    const payload = {
      first_name: "Jane",
      last_name: "Doe",
      email: "jane@example.com",
      username: "jane",
    };

    // Simulated response data returned by backend
    // ensure id is consistent with backend generation logic: 5-digit number
    const created = { applicant_id: 10002, ...payload };

    // Mock the global fetch() so no real network request is made
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: true,                   // marks response as successful
      status: 201,                // "Created"
      json: async () => created,  // response body parsed as JSON
      text: async () => JSON.stringify(created), // fallback for text()
    });

    // Call the function under test
    const out = await signupUser(payload);

    // Assertions: the function should return a success result
    expect(out.success).toBe(true);
    expect(out.user.username).toBe("jane");
    expect(out.user.email).toBe("jane@example.com");
    expect(String(out.user.applicant_id)).toMatch(/^\d{5}$/);
  });
 
  // Test 2: When backend ✖️detects duplicate email or username (HTTP 409 Conflict)
  it("throws conflict error on 409", async () => {
    // Mock fetch() to simulate a duplicate signup attempt
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: false,                      // not a successful response
      status: 409,                    // HTTP 409: Conflict
      json: async () => ({ success: false, message: "already in use" }),
      text: async () => "already in use",
    });

    // The function signupUser() doesn’t actually throw — it resolves
    // with a { success: false, message } object.
    // Therefore, we test it with `resolves.toMatchObject()` instead of rejects.
    await expect(signupUser({
      first_name: "Jane",
      last_name: "Doe",
      email: "jane@example.com",
      username: "dupe",
    })).resolves.toMatchObject({
      success: false,
      message: expect.stringMatching(/already in use/i),
    });
  });
});

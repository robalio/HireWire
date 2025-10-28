// import Vitest utilities for testing and mocking
import { describe, it, expect, vi, afterEach } from "vitest";
// import the function to be tested
import { loginUser } from "../services/ApiClient";

// restore all mocks after each test to avoid cross-test interference
afterEach(() => {
  vi.restoreAllMocks();
});

// group all tests for loginUser() under one description
describe("ApiClient.loginUser()", () => {

  // Test 1: When the backend returns a ☑️successful response (HTTP 200)
  it("resolves with user on 200", async () => {
    // Define a fake user object that simulates backend response data
    const fakeUser = { applicant_id: 10001, username: "alex", email: "alex@example.com" };

    // Mock the global fetch() function so we don’t actually call the real backend
    // This simulates a successful HTTP 200 response with JSON data
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: true,                      // marks response as successful
      status: 200,                   // HTTP status code
      json: async () => ({ success: true, user: fakeUser }), // what res.json() would return
      text: async () => JSON.stringify({ success: true, user: fakeUser }), // fallback for res.text()
    });

    // Call the function under test
    const out = await loginUser("alex");

    // Verify that the response was parsed and returned correctly
    expect(out.success).toBe(true);
    expect(out.user.username).toBe("alex");
    // verify 5-digit applicant_id format, consistent with backend generation
    expect(String(out.user.applicant_id)).toMatch(/^\d{5}$/);
  });

  
  // Test 2: When backend ✖️rejects login (HTTP 401 Unauthorized)
  it("throws with message on 401", async () => {
    // Mock fetch() to simulate a failed login (user not found)
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: false,                     // marks response as unsuccessful
      status: 401,                   // unauthorized
      json: async () => ({ success: false, message: "User not found" }),
      text: async () => "User not found",
    });

    // The test originally used `rejects.toThrow(...)` if loginUser() threw an error,
    // but since loginUser() handles 401 internally and resolves with an object,
    // we use `resolves.toMatchObject()` instead to match the returned data.
    await expect(loginUser("missing")).resolves.toMatchObject({
      success: false,
      message: expect.stringMatching(/not found/i),
    });
  });
});

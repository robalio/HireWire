import { pingBackend } from "../services/ApiClient";

//vitest mock fetch overwrites actual fetch
global.fetch = vitest.fn();

test("pingBackend succeeds", async function () {

    //Mocks a successful mock response.
    fetch.mockResolvedValueOnce({
        ok: true,
        json: async function () {
            return { ok: true };
        },
    });

    const result = await pingBackend();
    expect(result).toEqual({ ok: true });
});


test("pingBackend throws error: Ping failed", async function () {

    //Mocks a failed response.
    fetch.mockResolvedValueOnce({
        ok: false,
        text: async function () {
            throw ("Ping failed");
        },
    });

    await expect(pingBackend()).rejects.toThrow("Ping failed");
});
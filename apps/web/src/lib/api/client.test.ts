import { fail, fakeApi, ok, type Routes } from "@/test/fake-api";
import { apiFetch } from "./client";

const expired = fail(401, "UNAUTHORIZED", "Not signed in");

/** A route that says 401 until the session has been refreshed. */
function expiredSession(extra: Routes = {}) {
  let fresh = false;
  const guarded = () => (fresh ? ok({ done: true }) : expired);
  return fakeApi({
    "GET /api/v1/management/tags": guarded,
    "GET /api/v1/management/users": guarded,
    "POST /api/v1/auth/refresh": () => {
      fresh = true;
      return ok({});
    },
    ...extra,
  });
}

describe("apiFetch", () => {
  it("sends JSON and returns the envelope", async () => {
    const api = fakeApi({ "POST /api/v1/management/tags": ok({ id: "t1" }) });

    const result = await apiFetch("/api/v1/management/tags", { method: "POST", json: { name: "Closures" } });

    expect(result.data).toEqual({ id: "t1" });
    expect(api.calls[0]?.body).toEqual({ name: "Closures" });
    const headers = jest.mocked(fetch).mock.calls[0]?.[1]?.headers;
    expect(headers).toMatchObject({ accept: "application/json", "content-type": "application/json" });
  });

  it("sends no content type when there is no body", async () => {
    fakeApi({ "GET /api/v1/management/tags": ok({}) });
    await apiFetch("/api/v1/management/tags");
    expect(jest.mocked(fetch).mock.calls[0]?.[1]?.headers).not.toHaveProperty("content-type");
  });

  it("throws the API's error", async () => {
    fakeApi({ "GET /api/v1/management/tags": fail(403, "FORBIDDEN", "Not allowed") });
    await expect(apiFetch("/api/v1/management/tags")).rejects.toMatchObject({ status: 403, code: "FORBIDDEN", message: "Not allowed" });
  });

  it("reports a network failure in plain words", async () => {
    jest.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("failed to fetch"));
    await expect(apiFetch("/api/v1/management/tags")).rejects.toMatchObject({ status: 0, code: "NETWORK", message: "Cannot reach the server" });
  });

  it("renews an expired session once and repeats the request", async () => {
    const api = expiredSession();

    await expect(apiFetch("/api/v1/management/tags")).resolves.toMatchObject({ data: { done: true } });
    expect(api.calls.map((c) => c.path)).toEqual([
      "/api/v1/management/tags",
      "/api/v1/auth/refresh",
      "/api/v1/management/tags",
    ]);
  });

  it("shares ONE refresh between requests that fail together", async () => {
    // The API treats a reused refresh token as theft, so two refreshes would end the session.
    const api = expiredSession();

    await Promise.all([apiFetch("/api/v1/management/tags"), apiFetch("/api/v1/management/users")]);

    expect(api.callsTo("POST /api/v1/auth/refresh")).toHaveLength(1);
  });

  it("refreshes again the next time the session expires", async () => {
    const api = fakeApi({ "GET /api/v1/management/tags": expired, "POST /api/v1/auth/refresh": ok({}) });

    await expect(apiFetch("/api/v1/management/tags")).rejects.toMatchObject({ status: 401 });
    await expect(apiFetch("/api/v1/management/tags")).rejects.toMatchObject({ status: 401 });

    expect(api.callsTo("POST /api/v1/auth/refresh")).toHaveLength(2);
  });

  it("gives the 401 back when the refresh is refused, without repeating the request", async () => {
    const api = expiredSession({ "POST /api/v1/auth/refresh": expired });

    await expect(apiFetch("/api/v1/management/tags")).rejects.toMatchObject({ status: 401 });
    expect(api.callsTo("GET /api/v1/management/tags")).toHaveLength(1);
  });

  it("gives the 401 back when the refresh cannot reach the server", async () => {
    jest.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      if (String(input).endsWith("/refresh")) throw new TypeError("offline");
      return Response.json({}, { status: 401 });
    });
    await expect(apiFetch("/api/v1/management/tags")).rejects.toMatchObject({ status: 401 });
  });

  it.each(["login", "refresh", "logout", "forgot-password", "reset-password"])(
    "never refreshes after a 401 from /auth/%s",
    async (name) => {
      const api = fakeApi({ [`POST /api/v1/auth/${name}`]: expired });

      await expect(apiFetch(`/api/v1/auth/${name}`, { method: "POST" })).rejects.toMatchObject({ status: 401 });
      expect(api.calls).toHaveLength(1);
    },
  );
});

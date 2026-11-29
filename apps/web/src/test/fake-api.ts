// A fake API. Only `fetch` is replaced, so the real apiFetch, error mapping and React Query all run in the test.

export interface ApiCall {
  method: string;
  path: string;
  query: URLSearchParams;
  /** The parsed JSON body, if one was sent. */
  body: unknown;
}

interface Reply {
  status: number;
  body: unknown;
}

/** A fixed reply, or a function when the answer depends on the request or changes between calls. */
type Route = Reply | ((call: ApiCall) => Reply);
/** Keys look like "GET /api/v1/management/categories" (the query string is not part of the key). */
export type Routes = Record<string, Route>;

/** A success envelope, as the API sends it. */
export const ok = (data: unknown, meta?: unknown, status = 200): Reply => ({
  status,
  body: { success: true, data, ...(meta !== undefined && { meta }) },
});

/** An error envelope. For a 422, `details` is [{ path: "body.name", message: "..." }]. */
export const fail = (status: number, code: string, message: string, details?: unknown): Reply => ({
  status,
  body: { success: false, error: { code, message, details, requestId: "test-request" } },
});

// A component that calls something we did not expect must fail its test, not just show an error on screen.
const unexpected: string[] = [];

afterEach(() => {
  const seen = unexpected.splice(0);
  if (seen.length > 0) throw new Error(`The fake API got requests it has no reply for: ${seen.join(", ")}`);
});

/** Replaces fetch for one test. `calls` records every request, in order. */
export function fakeApi(routes: Routes) {
  const calls: ApiCall[] = [];

  jest.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = new URL(String(input), "http://localhost");
    const call: ApiCall = {
      method: init?.method ?? "GET",
      path: url.pathname,
      query: url.searchParams,
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
    };
    calls.push(call);

    const key = `${call.method} ${call.path}`;
    const route = routes[key];
    if (!route) {
      unexpected.push(key);
      return Response.json({ success: false, error: { code: "NO_FAKE", message: `No fake for ${key}` } }, { status: 501 });
    }
    const reply = typeof route === "function" ? route(call) : route;
    return Response.json(reply.body, { status: reply.status });
  });

  return {
    calls,
    /** The requests made to one route, for assertions such as "it was sent exactly once, with this body". */
    callsTo: (key: string) => calls.filter((c) => `${c.method} ${c.path}` === key),
  };
}

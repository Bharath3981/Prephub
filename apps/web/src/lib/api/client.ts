import { ApiRequestError, errorFromResponse } from "./errors";
import type { ApiSuccess, PaginationMeta } from "./types";

/**
 * Silent token refresh. The access token lives 15 minutes; when a request comes back 401 we ask
 * /auth/refresh for a new pair (the browser attaches the httpOnly refresh cookie by itself) and
 * retry once.
 *
 * ONE refresh at a time: the API rotates refresh tokens and treats a reused one as theft. If five
 * requests failed together and each refreshed, four would be "reuse" and the session would be
 * revoked. So concurrent callers share the same in-flight promise.
 */
let refreshing: Promise<boolean> | null = null;

const refreshSession = (): Promise<boolean> => {
  refreshing ??= fetch("/api/v1/auth/refresh", { method: "POST" })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

/**
 * Endpoints where a 401 means "wrong credentials / bad token", not "your access token expired".
 * Retrying them after a refresh would be pointless (or, for /refresh itself, an endless loop).
 * Every OTHER endpoint, including /auth/me and /auth/sessions, gets the silent refresh.
 */
const NO_REFRESH_RETRY = [
  "/api/v1/auth/login",
  "/api/v1/auth/refresh",
  "/api/v1/auth/logout",
  "/api/v1/auth/forgot-password",
  "/api/v1/auth/reset-password",
];

type Options = Omit<RequestInit, "body"> & { json?: unknown };

/** Calls the API from the browser (through the same-origin proxy). */
export async function apiFetch<T, M = PaginationMeta>(path: string, options: Options = {}): Promise<ApiSuccess<T, M>> {
  const { json, headers, ...rest } = options;
  const send = () =>
    fetch(path, {
      ...rest,
      headers: { accept: "application/json", ...(json !== undefined && { "content-type": "application/json" }), ...headers },
      body: json !== undefined ? JSON.stringify(json) : undefined,
    });

  let res: Response;
  try {
    res = await send();
    if (res.status === 401 && !NO_REFRESH_RETRY.includes(path) && (await refreshSession())) res = await send();
  } catch {
    throw new ApiRequestError(0, "NETWORK", "Cannot reach the server");
  }
  if (!res.ok) throw await errorFromResponse(res);
  return (await res.json()) as ApiSuccess<T, M>;
}

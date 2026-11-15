// Every call to the Express server goes through here, so the pages never deal with fetch details.
import type { FieldError, LoginResponse, MeResponse, MessageResponse, RegisterResponse, UsersResponse } from "./types";

// An error that remembers the HTTP status, so a page can react to 401 (not logged in) differently from other errors,
// and the per-field messages of a 400 "Validation failed" answer, so a form can show each one under its field.
export class ApiError extends Error {
  readonly status: number;
  readonly fields: FieldError[];

  constructor(message: string, status: number, fields: FieldError[] = []) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const isFieldError = (value: unknown): value is FieldError =>
  typeof value === "object" &&
  value !== null &&
  "field" in value &&
  "message" in value &&
  typeof value.field === "string" &&
  typeof value.message === "string";

// The server answers a failed validation as { message, errors: [{ field, message }, ...] }.
const readFieldErrors = (data: unknown): FieldError[] =>
  typeof data === "object" && data !== null && "errors" in data && Array.isArray(data.errors) ? data.errors.filter(isFieldError) : [];

// ---- the CSRF token ----
// The server puts a CSRF token in a cookie that JavaScript may read (the login and the refresh set it). For every call that
// changes something we copy it into the X-CSRF-Token header. A page of ANOTHER website cannot read our cookie, so it cannot
// send the header, and the server refuses its request. (The cookie is called __Host-csrf_token when cookies are Secure.)
const readCsrfToken = (): string | null => {
  const match = /(?:^|;\s*)(?:__Host-)?csrf_token=([^;]*)/.exec(document.cookie);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
};

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

// One HTTP call. T is the shape of the JSON we expect back; the caller says what it is.
const send = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const headers = new Headers(options?.headers);
  headers.set("Content-Type", "application/json");

  const method = (options?.method ?? "GET").toUpperCase();
  const csrfToken = readCsrfToken();
  if (!SAFE_METHODS.includes(method) && csrfToken) headers.set("X-CSRF-Token", csrfToken);

  const response = await fetch(url, { ...options, headers });
  const data: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
        ? data.message
        : `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, readFieldErrors(data));
  }
  return data as T;
};

// ---- the refresh token ----
// The access token lives only 10 minutes. When it ends, the server answers 401. We do not log the user out at once:
// we ask /api/auth/refresh for a new pair of tokens (the browser sends the refresh cookie by itself), and repeat the call.
//
// A refresh token works only ONCE. If three calls fail together and each one refreshed on its own, the second and third
// would present a token that is already used, and the server would take that for theft and end the session.
// So all the calls that fail together share ONE refresh: the first starts it, the others wait for the same answer.
let refreshInFlight: Promise<void> | null = null;

const refreshTokens = (): Promise<void> => {
  refreshInFlight ??= send<MessageResponse>("/api/auth/refresh", { method: "POST" })
    .then(() => undefined)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
};

// These answer 401 for their own reasons (wrong password, no refresh token...), so a refresh would not help.
const NO_REFRESH = ["/api/auth/login", "/api/auth/register", "/api/auth/refresh"];

const request = async <T>(url: string, options?: RequestInit): Promise<T> => {
  try {
    return await send<T>(url, options);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || NO_REFRESH.includes(url)) throw error;

    try {
      await refreshTokens();
    } catch {
      throw error; // refreshing failed too: the user really is logged out. Report the original 401.
    }
    return send<T>(url, options); // new cookies are in place: repeat the call, once
  }
};

export const register = (name: string, email: string, password: string) =>
  request<RegisterResponse>("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });

export const login = (email: string, password: string) =>
  request<LoginResponse>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });

// Who is logged in? 401 when there is no valid cookie. The browser sends the cookies by itself (same origin).
export const me = () => request<MeResponse>("/api/auth/me");

// The server ends the session of the cookie, so there is nothing to send.
export const logout = () => request<MessageResponse>("/api/auth/logout", { method: "POST" });

export const listUsers = () => request<UsersResponse>("/api/users");

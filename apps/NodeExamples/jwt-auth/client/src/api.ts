// Every call to the Express server goes through here, so the pages never deal with fetch details.
import type { LoginResponse, MessageResponse, UsersResponse } from "./types";

// An error that remembers the HTTP status, so a page can react to 401 (not logged in) differently from other errors.
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// T is the shape of the JSON we expect back; the caller says what it is.
const request = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const headers = new Headers(options?.headers);
  headers.set("Content-Type", "application/json");

  const response = await fetch(url, { ...options, headers });
  const data: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
        ? data.message
        : `Request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }
  return data as T;
};

export const login = (email: string, password: string) =>
  request<LoginResponse>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });

export const logout = (sessionId: string) =>
  request<MessageResponse>("/api/auth/logout", { method: "POST", body: JSON.stringify({ sessionId }) });

// The session id travels in a header. With JWT login this becomes an httpOnly cookie the browser sends by itself.
export const listUsers = (sessionId: string) =>
  request<UsersResponse>("/api/users", { headers: { "X-Session-Id": sessionId } });

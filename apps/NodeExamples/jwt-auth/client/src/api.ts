// Every call to the Express server goes through here, so the pages never deal with fetch details.
import type { FieldError, LoginResponse, MessageResponse, RegisterResponse, UsersResponse } from "./types";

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
    throw new ApiError(message, response.status, readFieldErrors(data));
  }
  return data as T;
};

export const register = (name: string, email: string, password: string) =>
  request<RegisterResponse>("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });

export const login = (email: string, password: string) =>
  request<LoginResponse>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });

export const logout = (sessionId: string) =>
  request<MessageResponse>("/api/auth/logout", { method: "POST", body: JSON.stringify({ sessionId }) });

// The session id travels in a header. With JWT login this becomes an httpOnly cookie the browser sends by itself.
export const listUsers = (sessionId: string) =>
  request<UsersResponse>("/api/users", { headers: { "X-Session-Id": sessionId } });

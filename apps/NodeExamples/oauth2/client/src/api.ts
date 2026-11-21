// Every call to the Express server goes through here, so the pages never deal with fetch details.
//
// There is NO token anywhere in this file. The login happened on the server: the browser holds only a session cookie that
// is httpOnly (JavaScript cannot read it) and that the browser attaches by itself, because the page and the API share one
// address (Vite forwards /api to the Express server).
import type { Account, MeResponse, MessageResponse, ProvidersResponse, UsersResponse } from "./types";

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
  const response = await fetch(url, options);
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

// Which ways to log in does the server offer? (public: asked by the login page, before anybody is logged in)
export const getProviders = () => request<ProvidersResponse>("/api/auth/providers");

// Who is logged in? 401 when nobody is.
export const getMe = () => request<MeResponse>("/api/auth/me");

export const logout = () => request<MessageResponse>("/api/auth/logout", { method: "POST" });

export const getAccount = () => request<Account>("/api/account");

export const listUsers = () => request<UsersResponse>("/api/users");

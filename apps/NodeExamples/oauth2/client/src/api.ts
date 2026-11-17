// Every call to the Express server goes through here, so the pages never deal with fetch details.
import type { Account, UsersResponse } from "./types";

// An error that remembers the HTTP status, so a page can react to 401 or 404 differently from other errors.
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// T is the shape of the JSON we expect back; the caller says what it is.
const request = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);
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

export const getAccount = () => request<Account>("/api/account");

export const listUsers = () => request<UsersResponse>("/api/users");

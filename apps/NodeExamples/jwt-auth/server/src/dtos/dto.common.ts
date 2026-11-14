// Shapes shared by every endpoint.
import { z } from "zod";

export interface MessageResponse {
  message: string;
}

// One problem with one field of the request body, for example { field: "email", message: "Email is not valid." }.
export interface FieldError {
  field: string;
  message: string;
}

// What every failed request answers. `errors` is present only when the body had invalid fields (HTTP 400).
export interface ErrorResponse extends MessageResponse {
  errors?: FieldError[];
}

// The email field, the same rule for login and register. It is trimmed and lowercased FIRST (PrepHub stores emails
// in lowercase), then checked.
export const emailField = z
  .string({ required_error: "Email is required.", invalid_type_error: "Email must be text." })
  .trim()
  .toLowerCase()
  .min(1, "Email is required.")
  .max(254, "Email is too long.")
  .email("Email is not valid.");

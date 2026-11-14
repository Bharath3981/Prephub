// What the login and logout endpoints receive and send.
import { z } from "zod";
import { emailField } from "./dto.common.js";
import type { MessageResponse } from "./dto.common.js";

// ---- login request ----
// The password is never trimmed or changed: spaces may be part of it.
// The limit keeps huge values away from bcrypt (which only reads the first 72 bytes anyway).
const password = z
  .string({ required_error: "Password is required.", invalid_type_error: "Password must be text." })
  .min(1, "Password is required.")
  .max(128, "Password is too long.");

// .strict(): a field we do not know is an error, not something silently ignored.
export const loginSchema = z.object({ email: emailField, password }).strict();
export type LoginRequest = z.infer<typeof loginSchema>;

export interface LogoutRequest {
  sessionId?: unknown;
}

// The user as the browser sees it. Never the password hash.
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse extends MessageResponse {
  user: AuthUser;
  sessionId: string;
  expiresAt: string;
}

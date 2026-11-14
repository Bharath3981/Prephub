// What the login and logout endpoints receive and send.
import type { MessageResponse } from "./dto.common.js";

// A request body comes from outside, so every field may be missing: it is `unknown` until checked.
export interface LoginRequest {
  email?: unknown;
  password?: unknown;
}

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

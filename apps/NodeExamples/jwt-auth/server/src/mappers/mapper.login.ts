import type { LoginResponse } from "../dtos/dto.login.js";
import type { LoginResult } from "../services/service.login.js";
import { toAuthUser } from "./mapper.user.js";

export const toLoginResponse = ({ user, session }: LoginResult): LoginResponse => ({
  message: "Logged in",
  sessionId: session.id,
  expiresAt: session.expiresAt.toISOString(),
  user: toAuthUser(user),
});

import type { LoginResponse, MeResponse } from "../dtos/dto.login.js";
import type { ActiveSession } from "../repos/repo.session.js";
import type { LoginResult } from "../services/service.login.js";
import { toAuthUser } from "./mapper.user.js";

export const toLoginResponse = ({ user }: LoginResult): LoginResponse => ({
  message: "Logged in",
  user: toAuthUser(user),
});

export const toMeResponse = (session: ActiveSession): MeResponse => ({
  user: { id: session.userId, name: session.name, email: session.email, role: session.role },
  sessionId: session.sessionId,
});

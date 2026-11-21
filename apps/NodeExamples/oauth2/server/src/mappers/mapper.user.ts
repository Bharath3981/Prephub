// Turns what the repos return into what we send out.
import type { AccountResponse } from "../dtos/dto.account.js";
import type { SessionUser } from "../dtos/dto.auth.js";
import type { UserListItem } from "../dtos/dto.user.js";
import type { ActiveSession } from "../repos/repo.session.js";
import type { UserRecord } from "../repos/repo.user.js";

export const toUserListItem = (user: UserRecord): UserListItem => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  lastLoginAt: user.lastLoginAt.toISOString(),
});

export const toSessionUser = (user: ActiveSession["user"]): SessionUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  picture: user.picture,
  role: user.role,
});

export const toAccountResponse = (user: ActiveSession["user"]): AccountResponse => ({
  id: user.id,
  name: user.name,
  email: user.email,
  picture: user.picture,
  role: user.role,
  createdAt: user.createdAt.toISOString(),
  lastLoginAt: user.lastLoginAt.toISOString(),
});

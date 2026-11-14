// Turns what the repos return into what we send out. This is where the password hash is left behind.
import type { AuthUser } from "../dtos/dto.login.js";
import type { UserListItem } from "../dtos/dto.user.js";
import type { UserListRow, UserRecord } from "../repos/repo.user.js";

export const toAuthUser = (user: UserRecord): AuthUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

export const toUserListItem = (row: UserListRow): UserListItem => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  status: row.status,
});

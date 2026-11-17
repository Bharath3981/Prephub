// Turns what the repo returns into what we send out.
import type { AccountResponse } from "../dtos/dto.account.js";
import type { UserListItem } from "../dtos/dto.user.js";
import type { UserRecord } from "../repos/repo.user.js";

export const toUserListItem = (user: UserRecord): UserListItem => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
});

export const toAccountResponse = (user: UserRecord): AccountResponse => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
});

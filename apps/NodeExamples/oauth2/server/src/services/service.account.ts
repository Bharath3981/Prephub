// The account of "the current user". There is no login yet, so nobody is "current":
// for now the account is the oldest user in the database. When login exists, the logged-in user will be used instead.
import { NotFoundError } from "../errors/error.app.js";
import * as userRepo from "../repos/repo.user.js";
import type { UserRecord } from "../repos/repo.user.js";

export async function getCurrentAccount(): Promise<UserRecord> {
  const user = await userRepo.findOldest();
  if (!user) throw new NotFoundError("There are no users.");
  return user;
}

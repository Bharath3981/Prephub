// The rules of reading users. A service knows nothing about HTTP.
import * as userRepo from "../repos/repo.user.js";
import type { UserRecord } from "../repos/repo.user.js";

export async function list(): Promise<UserRecord[]> {
  return userRepo.list();
}

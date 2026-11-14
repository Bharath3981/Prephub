import * as userRepo from "../repos/repo.user.js";
import type { UserListRow } from "../repos/repo.user.js";

export async function list(): Promise<UserListRow[]> {
  return userRepo.list();
}

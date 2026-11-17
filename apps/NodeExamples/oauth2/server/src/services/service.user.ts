// The rules of reading users. A service knows nothing about HTTP: it takes plain values,
// and says what went wrong by throwing an AppError.
import { NotFoundError } from "../errors/error.app.js";
import * as userRepo from "../repos/repo.user.js";
import type { UserRecord } from "../repos/repo.user.js";

export async function list(): Promise<UserRecord[]> {
  return userRepo.list();
}

export async function getById(id: string): Promise<UserRecord> {
  const user = await userRepo.findById(id);
  if (!user) throw new NotFoundError("User not found.");
  return user;
}

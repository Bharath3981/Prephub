// The rules of registering a new user. A service knows nothing about HTTP: it takes plain values,
// and says what went wrong by throwing an AppError.
import { ConflictError } from "../errors/error.app.js";
import * as userRepo from "../repos/repo.user.js";
import { hashPassword } from "./service.password.js";
import type { CreatedUser } from "../repos/repo.user.js";

// Everybody who registers gets the least powerful role. Nobody can pick a role (it is not even a field of the request).
const DEFAULT_ROLE = "VIEWER";

export async function register(name: string, rawEmail: string, password: string): Promise<CreatedUser> {
  const email = rawEmail.trim().toLowerCase(); // PrepHub stores emails in lowercase

  // 1. never store the password: store its hash (service.password.ts)
  const passwordHash = await hashPassword(password);

  // 2. create the user (repo). null means the email is taken.
  const created = await userRepo.create(email, name.trim(), passwordHash, DEFAULT_ROLE);
  if (!created) {
    throw new ConflictError("An account with this email already exists.");
  }
  return created;
}

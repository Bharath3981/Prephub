// The rules of logging in and out. A service knows nothing about HTTP: it takes plain values,
// and says what went wrong by throwing an AppError. It uses the repos to read and write the database.
import bcrypt from "bcryptjs";
import { BadRequestError, UnauthorizedError } from "../errors/error.app.js";
import * as sessionRepo from "../repos/repo.session.js";
import type { NewSession } from "../repos/repo.session.js";
import * as userRepo from "../repos/repo.user.js";
import type { UserRecord } from "../repos/repo.user.js";

// What we know about the caller's device, stored on the session row.
export interface ClientInfo {
  userAgent: string | null;
  ipAddress: string | null;
}

export interface LoginResult {
  user: UserRecord;
  session: NewSession;
}

// A real bcrypt hash that matches nothing. When the email is unknown we still compare against it,
// so "no such user" takes as long as "wrong password" and cannot be told apart by timing.
const dummyHash = bcrypt.hashSync("not-a-real-password", 10);

export async function login(rawEmail: string, password: string, client: ClientInfo): Promise<LoginResult> {
  const email = rawEmail.trim().toLowerCase(); // PrepHub stores emails in lowercase
  if (!email || !password) {
    throw new BadRequestError("Email and password are required.");
  }

  // 1. find the user (repo)
  const user = await userRepo.findByEmail(email);

  // 2. check the password; with no user, check against the dummy hash anyway
  const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);

  // 3. one answer for every failure (unknown email, wrong password, disabled or locked account),
  //    so a caller cannot find out which emails exist
  if (!user || !passwordOk || user.status !== "ACTIVE" || user.locked) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  // 4. create the session (repo). We do not touch failedLoginCount, lockedUntil or lastLoginAt:
  //    this example only reads users and writes sessions.
  const session = await sessionRepo.create(user.id, client.userAgent, client.ipAddress);
  return { user, session };
}

// The same result even if the session was unknown or already revoked, so logout can be repeated safely.
export async function logout(sessionId: string): Promise<void> {
  if (sessionId) {
    await sessionRepo.revoke(sessionId);
  }
}

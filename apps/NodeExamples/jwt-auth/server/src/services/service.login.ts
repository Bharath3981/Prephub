// The rules of logging in and out. A service knows nothing about HTTP: it takes plain values,
// and says what went wrong by throwing an AppError. It uses the repos to read and write the database.
import { env } from "../config/env.js";
import { BadRequestError, UnauthorizedError } from "../errors/error.app.js";
import * as refreshTokenRepo from "../repos/repo.refresh-token.js";
import * as sessionRepo from "../repos/repo.session.js";
import type { NewSession } from "../repos/repo.session.js";
import * as userRepo from "../repos/repo.user.js";
import type { UserRecord } from "../repos/repo.user.js";
import { verifyPassword } from "./service.password.js";
import { createRefreshToken, hashRefreshToken, signAccessToken } from "./service.token.js";

// What we know about the caller's device, stored on the session row.
export interface ClientInfo {
  userAgent: string | null;
  ipAddress: string | null;
}

export interface LoginResult {
  user: UserRecord;
  session: NewSession;
  accessToken: string; // the signed JWT: short-lived, checked on every request
  refreshToken: string; // the random token, as text. This is the ONLY place it exists: the database gets its hash.
  refreshExpiresAt: Date; // when the refresh token stops working if it is not used
}

export async function login(rawEmail: string, password: string, client: ClientInfo): Promise<LoginResult> {
  const email = rawEmail.trim().toLowerCase(); // PrepHub stores emails in lowercase
  if (!email || !password) {
    throw new BadRequestError("Email and password are required.");
  }

  // 1. find the user (repo)
  const user = await userRepo.findByEmail(email);

  // 2. check the password (service.password.ts compares against a dummy hash when there is no user)
  const passwordOk = await verifyPassword(password, user?.passwordHash ?? null);

  // 3. one answer for every failure (unknown email, wrong password, disabled or locked account),
  //    so a caller cannot find out which emails exist
  if (!user || !passwordOk || user.status !== "ACTIVE" || user.locked) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  // 4. create the session (repo). We do not touch failedLoginCount, lockedUntil or lastLoginAt:
  //    this example only reads users and writes sessions.
  const session = await sessionRepo.create(user.id, client.userAgent, client.ipAddress, env.session.absoluteDays);

  // 5. make the two tokens. The refresh token is stored as a hash; the raw value goes to the browser and nowhere else.
  const refreshToken = createRefreshToken();
  const stored = await refreshTokenRepo.create(session.id, hashRefreshToken(refreshToken), env.session.idleDays);
  const accessToken = await signAccessToken({ userId: user.id, sessionId: session.id });

  return { user, session, accessToken, refreshToken, refreshExpiresAt: stored.expiresAt };
}

// The same result even if the session was unknown or already revoked, so logout can be repeated safely.
export async function logout(sessionId: string): Promise<void> {
  if (sessionId) {
    await sessionRepo.revoke(sessionId);
  }
}

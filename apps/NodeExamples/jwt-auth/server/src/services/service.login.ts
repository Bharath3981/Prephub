// The rules of logging in and out. A service knows nothing about HTTP: it takes plain values,
// and says what went wrong by throwing an AppError.
import bcrypt from "bcryptjs";
import { BadRequestError, UnauthorizedError } from "../errors/error.app.js";
import type { NewSession, SessionRepo } from "../repos/repo.session.js";
import type { UserRecord, UserRepo } from "../repos/repo.user.js";

// What we know about the caller's device, stored on the session row.
export interface ClientInfo {
  userAgent: string | null;
  ipAddress: string | null;
}

export interface LoginResult {
  user: UserRecord;
  session: NewSession;
}

export const createLoginService = ({ userRepo, sessionRepo }: { userRepo: UserRepo; sessionRepo: SessionRepo }) => {
  // A real bcrypt hash that matches nothing. When the email is unknown we still compare against it,
  // so "no such user" takes as long as "wrong password" and cannot be told apart by timing.
  const dummyHash = bcrypt.hashSync("not-a-real-password", 10);

  const login = async (rawEmail: string, password: string, client: ClientInfo): Promise<LoginResult> => {
    const email = rawEmail.trim().toLowerCase(); // PrepHub stores emails in lowercase
    if (!email || !password) throw new BadRequestError("Email and password are required.");

    const user = await userRepo.findByEmail(email);
    const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);

    // One answer for every failure (unknown email, wrong password, disabled or locked account),
    // so a caller cannot find out which emails exist.
    if (!user || !passwordOk || user.status !== "ACTIVE" || user.locked) {
      throw new UnauthorizedError("Invalid email or password.");
    }

    // Note: we do not touch failedLoginCount, lockedUntil or lastLoginAt. This example only reads users and writes sessions.
    const session = await sessionRepo.create(user.id, client.userAgent, client.ipAddress);
    return { user, session };
  };

  // The same result even if the session was unknown or already revoked, so logout can be repeated safely.
  const logout = async (sessionId: string): Promise<void> => {
    if (sessionId) await sessionRepo.revoke(sessionId);
  };

  return { login, logout };
};

export type LoginService = ReturnType<typeof createLoginService>;

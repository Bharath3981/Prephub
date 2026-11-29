import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import jwt from "jsonwebtoken";
import { NotFoundError, TokenExpiredError, TooManyRequestsError, UnauthorizedError } from "../errors/error.app.js";
import * as sessionRepo from "../repos/repo.session.js";
import * as userRepo from "../repos/repo.user.js";
import type { UserWithRole } from "../repos/repo.user.js";
import { expandPermissions } from "../config/permissions.js";
import type { AuthContext } from "../types/type.auth.js";
import { generateRefreshToken, hashToken, signAccessToken, verifyAccessToken } from "../utils/util.tokens.js";
import * as auditService from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const GENERIC_LOGIN_ERROR = "Invalid email or password";

// Compared against when the email does not exist, so that "unknown email" and "wrong
// password" take about the same time and cannot be told apart by timing.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= bcrypt.hash("not-a-real-password", 12));

export interface LoginResult {
  user: UserWithRole;
  accessToken: string;
  refreshToken: string;
}

export const login = async (
  input: { email: string; password: string },
  context: RequestContext,
): Promise<LoginResult> => {
  const user = await userRepo.findByEmailWithRole(input.email);

  const fail = async (reason: string): Promise<never> => {
    await auditService.record({
      action: "auth.login_failed",
      outcome: "FAILURE",
      actor: user ? { id: user.id, email: user.email, role: user.role.name } : undefined,
      after: { email: input.email, reason },
      context,
    });
    throw new UnauthorizedError(GENERIC_LOGIN_ERROR);
  };

  if (!user) {
    await bcrypt.compare(input.password, await getDummyHash());
    return fail("unknown_email");
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    await auditService.record({
      action: "auth.login_blocked",
      outcome: "FAILURE",
      actor: { id: user.id, email: user.email, role: user.role.name },
      after: { reason: "account_locked" },
      context,
    });
    throw new TooManyRequestsError("Too many failed attempts. Try again later.");
  }

  const passwordOk = await bcrypt.compare(input.password, user.passwordHash);

  // A disabled account gets the same generic error (and still pays the bcrypt cost above).
  if (user.status !== "ACTIVE") return fail("account_disabled");

  if (!passwordOk) {
    const failedLoginCount = user.failedLoginCount + 1;
    const lock = failedLoginCount >= MAX_FAILED_ATTEMPTS;
    await userRepo.recordFailedLogin(
      user.id,
      lock ? 0 : failedLoginCount,
      lock ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
    );
    return fail(lock ? "wrong_password_account_locked" : "wrong_password");
  }

  return startSession(user, context, "password");
};

/** The last step of every way of logging in: create the session, audit it, issue our two tokens. */
export const startSession = async (
  user: UserWithRole,
  context: RequestContext,
  method: "password" | "google",
): Promise<LoginResult> => {
  const refreshToken = generateRefreshToken();
  const session = await sessionRepo.createLoginSession({
    userId: user.id,
    userAgent: context.userAgent,
    ipAddress: context.ip,
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
    refreshTokenHash: hashToken(refreshToken),
  });

  await auditService.record({
    action: "auth.login",
    actor: { id: user.id, email: user.email, role: user.role.name },
    entityType: "Session",
    entityId: session.id,
    after: { method },
    context,
  });

  return {
    user,
    accessToken: signAccessToken({ sub: user.id, sid: session.id, role: user.role.name }),
    refreshToken,
  };
};

/**
 * Turns an access token into the current user, or throws 401.
 * 1. Verify the JWT (signature, expiry, issuer, algorithm).
 * 2. Check the session in the database: a JWT cannot be revoked, but a session can, so a
 *    logged-out or revoked session stops working immediately, not 15 minutes later.
 * 3. Check the user is still active and is the token's user.
 */
export const authenticate = async (accessToken: string): Promise<AuthContext> => {
  let payload;
  try {
    payload = verifyAccessToken(accessToken);
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) throw new TokenExpiredError();
    throw new UnauthorizedError("Invalid access token");
  }

  const session = await sessionRepo.findActiveSessionWithUser(payload.sid);
  if (!session || session.userId !== payload.sub || session.user.status !== "ACTIVE") {
    throw new UnauthorizedError("Session is no longer valid");
  }

  const { user } = session;
  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role.name,
    permissions: expandPermissions(user.role.permissions.map((p) => p.key)),
    sessionId: session.id,
  };
};

// Two tabs can refresh at nearly the same moment. A token reused within this window is
// rejected but does NOT revoke the session; later reuse is treated as theft.
const REUSE_GRACE_SECONDS = 10;

/**
 * Exchanges a refresh token for a new access token and a new refresh token (rotation).
 * A refresh token that was already used means a stolen copy exists, so the session is revoked.
 */
export const refresh = async (
  presentedToken: string,
  context: RequestContext,
): Promise<LoginResult> => {
  const stored = await sessionRepo.findRefreshTokenByHash(hashToken(presentedToken));
  if (!stored) throw new UnauthorizedError("Invalid refresh token");

  const { session } = stored;
  const actor = { id: session.user.id, email: session.user.email, role: session.user.role.name };
  const now = new Date();

  if (stored.usedAt) {
    const ageSeconds = (now.getTime() - stored.usedAt.getTime()) / 1000;
    if (ageSeconds <= REUSE_GRACE_SECONDS) {
      throw new UnauthorizedError("Refresh token was just used; use the newest one");
    }
    await sessionRepo.revokeSession(session.id);
    await auditService.record({
      action: "auth.token_reuse_detected",
      outcome: "FAILURE",
      actor,
      entityType: "Session",
      entityId: session.id,
      context,
    });
    throw new UnauthorizedError("Session revoked: refresh token reuse detected");
  }

  if (session.revokedAt || session.expiresAt <= now || stored.expiresAt <= now) {
    throw new UnauthorizedError("Session expired");
  }
  if (session.user.status !== "ACTIVE") throw new UnauthorizedError("Session is no longer valid");

  const newRefreshToken = generateRefreshToken();
  const slidingExpiry = new Date(now.getTime() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
  const rotated = await sessionRepo.rotateRefreshToken({
    tokenId: stored.id,
    sessionId: session.id,
    newTokenHash: hashToken(newRefreshToken),
    // Never later than the session's hard expiry.
    newExpiresAt: slidingExpiry < session.expiresAt ? slidingExpiry : session.expiresAt,
  });
  if (!rotated) throw new UnauthorizedError("Refresh token was just used; use the newest one");

  return {
    user: session.user,
    accessToken: signAccessToken({ sub: session.user.id, sid: session.id, role: session.user.role.name }),
    refreshToken: newRefreshToken,
  };
};

/** Logout: ends the session behind a refresh token. Always succeeds (idempotent). */
export const logout = async (presentedToken: string | undefined, context: RequestContext) => {
  if (!presentedToken) return;
  const stored = await sessionRepo.findRefreshTokenByHash(hashToken(presentedToken));
  if (!stored) return;
  const { session } = stored;
  if (session.revokedAt) return;

  await sessionRepo.revokeSession(session.id);
  await auditService.record({
    action: "auth.logout",
    actor: { id: session.user.id, email: session.user.email, role: session.user.role.name },
    entityType: "Session",
    entityId: session.id,
    context,
  });
};

export const listSessions = (userId: string) => sessionRepo.listActiveSessions(userId);

/** A user ending one of their own sessions (for example, a lost laptop). */
export const revokeOwnSession = async (auth: AuthContext, sessionId: string, context: RequestContext) => {
  const session = await sessionRepo.findUserSession(sessionId, auth.userId);
  if (!session) throw new NotFoundError("Session not found");

  await sessionRepo.revokeSession(session.id);
  await auditService.record({
    action: "auth.session_revoked",
    actor: { id: auth.userId, email: auth.email, role: auth.role },
    entityType: "Session",
    entityId: session.id,
    context,
  });
};

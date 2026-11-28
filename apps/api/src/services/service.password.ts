import bcrypt from "bcryptjs";
import { queue } from "../adapters/adapter.queue.js";
import { env } from "../config/env.js";
import { AppError, UnauthorizedError, ValidationError } from "../errors/error.app.js";
import * as passwordResetRepo from "../repos/repo.password-reset.js";
import * as userRepo from "../repos/repo.user.js";
import type { AuthContext } from "../types/type.auth.js";
import { buildInviteLink } from "../utils/util.invite.js";
import { generateRefreshToken, hashToken } from "../utils/util.tokens.js";
import * as auditService from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

const BCRYPT_COST = 12;

/** "Link is wrong, used or expired" are one error, so nothing leaks about which. */
const invalidResetToken = () =>
  new AppError(400, "INVALID_RESET_TOKEN", "This reset link is invalid or has expired");

/** Issues a fresh one-use token (any older unused one stops working) and returns the link that carries it. */
export const issueLink = async (userId: string, ttlMinutes: number): Promise<string> => {
  const token = generateRefreshToken(); // 32 random bytes; the name is historical, it is generic
  await passwordResetRepo.replaceToken(userId, hashToken(token), new Date(Date.now() + ttlMinutes * 60_000));
  return buildInviteLink(token);
};

/**
 * Normally only queues work and returns nothing, so the response never reveals whether the email exists.
 * With SHOW_RESET_LINK (local development only) the link is issued here and returned, and the queued
 * email carries the same one. An unknown or disabled account still gets no link.
 */
export const requestReset = async (email: string, context: RequestContext): Promise<string | undefined> => {
  let link: string | undefined;
  if (env.SHOW_RESET_LINK) {
    const user = await userRepo.findByEmailWithRole(email);
    if (user?.status === "ACTIVE") link = await issueLink(user.id, env.PASSWORD_RESET_TTL_MINUTES);
  }
  await queue.enqueue("password-reset.requested", { email, context, link });
  return link;
};

export const resetPassword = async (
  token: string,
  newPassword: string,
  context: RequestContext,
): Promise<void> => {
  const stored = await passwordResetRepo.findByHash(hashToken(token));
  if (!stored || stored.usedAt || stored.expiresAt <= new Date() || stored.user.status !== "ACTIVE") {
    throw invalidResetToken();
  }

  const ok = await passwordResetRepo.consumeAndSetPassword({
    tokenId: stored.id,
    userId: stored.userId,
    passwordHash: await bcrypt.hash(newPassword, BCRYPT_COST),
  });
  if (!ok) throw invalidResetToken(); // lost a race with another use of the same token

  await auditService.record({
    action: "auth.password_reset",
    actor: { id: stored.user.id, email: stored.user.email, role: stored.user.role.name },
    entityType: "User",
    entityId: stored.userId,
    context,
  });
};

export const changePassword = async (
  auth: AuthContext,
  input: { currentPassword: string; newPassword: string },
  context: RequestContext,
): Promise<void> => {
  const user = await userRepo.findById(auth.userId);
  if (!user) throw new UnauthorizedError();

  if (!(await bcrypt.compare(input.currentPassword, user.passwordHash))) {
    await auditService.record({
      action: "auth.password_change_failed",
      outcome: "FAILURE",
      actor: { id: auth.userId, email: auth.email, role: auth.role },
      after: { reason: "wrong_current_password" },
      context,
    });
    // 400, not 401: a 401 would make the web app try to refresh the session.
    throw new AppError(400, "INVALID_CURRENT_PASSWORD", "Current password is incorrect");
  }
  if (input.currentPassword === input.newPassword) {
    throw new ValidationError("Validation failed", [
      { path: "body.newPassword", message: "must be different from the current password" },
    ]);
  }

  await userRepo.changePasswordKeepingSession(
    auth.userId,
    await bcrypt.hash(input.newPassword, BCRYPT_COST),
    auth.sessionId,
  );
  await auditService.record({
    action: "auth.password_changed",
    actor: { id: auth.userId, email: auth.email, role: auth.role },
    entityType: "User",
    entityId: auth.userId,
    context,
  });
};

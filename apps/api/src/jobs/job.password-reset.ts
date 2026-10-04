import { env } from "../config/env.js";
import { emailSender } from "../adapters/adapter.email.js";
import type { JobPayloads } from "../adapters/adapter.queue.js";
import * as passwordResetRepo from "../repos/repo.password-reset.js";
import * as userRepo from "../repos/repo.user.js";
import * as auditService from "../services/service.audit.js";
import { generateRefreshToken, hashToken } from "../utils/util.tokens.js";

/**
 * Runs in the background (the worker side of the queue). Because the HTTP request only
 * enqueues this job, the response is identical and instant whether the email exists or not.
 */
export const handlePasswordResetRequested = async ({
  email,
  context,
}: JobPayloads["password-reset.requested"]): Promise<void> => {
  const user = await userRepo.findByEmailWithRole(email);

  if (!user || user.status !== "ACTIVE") {
    await auditService.record({
      action: "auth.password_reset_requested",
      outcome: "FAILURE",
      after: { email, reason: user ? "account_disabled" : "unknown_email" },
      context,
    });
    return; // send nothing; the caller already got the same generic answer
  }

  const token = generateRefreshToken(); // 32 random bytes; the name is historical, it is generic
  const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_TTL_MINUTES * 60_000);
  await passwordResetRepo.replaceToken(user.id, hashToken(token), expiresAt);

  const link = `${env.WEB_URL}/reset-password?token=${encodeURIComponent(token)}`;
  await emailSender.send({
    to: user.email,
    subject: "Reset your PrepHub password",
    text:
      `Hi ${user.name},\n\n` +
      `Use this link to choose a new password (valid for ${env.PASSWORD_RESET_TTL_MINUTES} minutes, one use):\n${link}\n\n` +
      `If you did not ask for this, ignore this email; your password has not changed.`,
  });

  await auditService.record({
    action: "auth.password_reset_requested",
    actor: { id: user.id, email: user.email, role: user.role.name },
    context,
  });
};

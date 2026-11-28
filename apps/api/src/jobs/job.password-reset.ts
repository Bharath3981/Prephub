import { env } from "../config/env.js";
import { emailSender } from "../adapters/adapter.email.js";
import type { JobPayloads } from "../adapters/adapter.queue.js";
import * as passwordResetRepo from "../repos/repo.password-reset.js";
import * as userRepo from "../repos/repo.user.js";
import * as auditService from "../services/service.audit.js";
import { buildInviteLink, INVITE_TTL_MINUTES } from "../utils/util.invite.js";
import { generateRefreshToken, hashToken } from "../utils/util.tokens.js";

/**
 * Runs in the background (the worker side of the queue). Because the HTTP request only
 * enqueues this job, the response is identical and instant whether the email exists or not.
 */
export const handlePasswordResetRequested = async ({
  email,
  context,
  invite = false,
  link: issuedLink,
  byAdmin = false, // invite or admin-started reset; the admin action was audited already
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

  let link = issuedLink;
  if (!link) {
    const token = generateRefreshToken(); // 32 random bytes; the name is historical, it is generic
    const ttlMinutes = invite ? INVITE_TTL_MINUTES : env.PASSWORD_RESET_TTL_MINUTES;
    const expiresAt = new Date(Date.now() + ttlMinutes * 60_000);
    await passwordResetRepo.replaceToken(user.id, hashToken(token), expiresAt);
    link = buildInviteLink(token);
  }
  await emailSender.send(
    invite
      ? {
          to: user.email,
          subject: "You have been invited to PrepHub",
          text:
            `Hi ${user.name},\n\n` +
            `An administrator created a PrepHub account for you. Choose your password here ` +
            `(valid for ${INVITE_TTL_MINUTES / 60} hours, one use):\n${link}`,
        }
      : {
          to: user.email,
          subject: "Reset your PrepHub password",
          text:
            `Hi ${user.name},\n\n` +
            `Use this link to choose a new password (valid for ${env.PASSWORD_RESET_TTL_MINUTES} minutes, one use):\n${link}\n\n` +
            (byAdmin
              ? `An administrator started this reset. Your current password keeps working until you choose a new one.`
              : `If you did not ask for this, ignore this email; your password has not changed.`),
        },
  );

  await auditService.record({
    action: invite ? "user.invite_sent" : byAdmin ? "user.password_reset_sent" : "auth.password_reset_requested",
    actor: byAdmin ? undefined : { id: user.id, email: user.email, role: user.role.name },
    entityType: byAdmin ? "User" : undefined,
    entityId: byAdmin ? user.id : undefined,
    context,
  });
};

import { prisma } from "./repo.client.js";

/** One live reset token per user: older unused ones are removed when a new one is issued. */
export const replaceToken = (userId: string, tokenHash: string, expiresAt: Date) =>
  prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId, usedAt: null } }),
    prisma.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } }),
  ]);

export const findByHash = (tokenHash: string) =>
  prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: { include: { role: { select: { name: true } } } } },
  });

/**
 * Completes a reset in one transaction: burn the token (atomic: only one request can win),
 * set the new password, clear any lockout, and end every session of the user, so anyone
 * who had access to the account is logged out. Returns false if the token was already used.
 */
export const consumeAndSetPassword = (input: {
  tokenId: string;
  userId: string;
  passwordHash: string;
}): Promise<boolean> =>
  prisma.$transaction(async (tx) => {
    const claimed = await tx.passwordResetToken.updateMany({
      where: { id: input.tokenId, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (claimed.count !== 1) return false;

    await tx.user.update({
      where: { id: input.userId },
      data: { passwordHash: input.passwordHash, failedLoginCount: 0, lockedUntil: null },
    });
    await tx.session.updateMany({
      where: { userId: input.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return true;
  });

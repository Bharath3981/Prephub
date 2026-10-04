import { prisma } from "./repo.client.js";

interface NewSession {
  userId: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
  refreshTokenHash: string;
}

/**
 * Successful login, all in one transaction: reset the failure counter, stamp the login
 * time, and create the session with its first refresh token (stored as a hash).
 */
export const createLoginSession = async (input: NewSession) => {
  const [, session] = await prisma.$transaction([
    prisma.user.update({
      where: { id: input.userId },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
    }),
    prisma.session.create({
      data: {
        userId: input.userId,
        userAgent: input.userAgent,
        ipAddress: input.ipAddress,
        expiresAt: input.expiresAt,
        refreshTokens: {
          create: { tokenHash: input.refreshTokenHash, expiresAt: input.expiresAt },
        },
      },
    }),
  ]);
  return session;
};

/**
 * The session, only if it is still usable (not revoked, not past its hard expiry), with its
 * user, role and permission keys. This one query is what makes revocation immediate.
 */
export const findActiveSessionWithUser = (sessionId: string) =>
  prisma.session.findFirst({
    where: { id: sessionId, revokedAt: null, expiresAt: { gt: new Date() } },
    include: {
      user: { include: { role: { include: { permissions: { select: { key: true } } } } } },
    },
  });

/** A refresh token by its hash, with its session, user, role and permissions. */
export const findRefreshTokenByHash = (tokenHash: string) =>
  prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      session: {
        include: {
          user: { include: { role: { include: { permissions: { select: { key: true } } } } } },
        },
      },
    },
  });

/**
 * Rotation: burn the old refresh token and issue the next one, in one transaction.
 * The "burn" is a compare-and-set (`usedAt: null` in the WHERE clause): if two requests
 * race with the same token, exactly one UPDATE matches a row. Returns false for the loser.
 */
export const rotateRefreshToken = (input: {
  tokenId: string;
  sessionId: string;
  newTokenHash: string;
  newExpiresAt: Date;
}): Promise<boolean> =>
  prisma.$transaction(async (tx) => {
    const claimed = await tx.refreshToken.updateMany({
      where: { id: input.tokenId, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count !== 1) return false;

    await tx.refreshToken.create({
      data: { sessionId: input.sessionId, tokenHash: input.newTokenHash, expiresAt: input.newExpiresAt },
    });
    await tx.session.update({ where: { id: input.sessionId }, data: { lastUsedAt: new Date() } });
    return true;
  });

/** Ends a session. Idempotent: revoking an already revoked session changes nothing. */
export const revokeSession = (sessionId: string) =>
  prisma.session.updateMany({ where: { id: sessionId, revokedAt: null }, data: { revokedAt: new Date() } });

export const listActiveSessions = (userId: string) =>
  prisma.session.findMany({
    where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { lastUsedAt: "desc" },
  });

/** A session, but only if it belongs to this user (so users cannot touch each other's). */
export const findUserSession = (sessionId: string, userId: string) =>
  prisma.session.findFirst({ where: { id: sessionId, userId, revokedAt: null } });

import { prisma } from "./repo.client.js";

/** Everything the login flow needs about a user, including role and permission keys. */
export const findByEmailWithRole = (email: string) =>
  prisma.user.findUnique({
    where: { email },
    include: { role: { include: { permissions: { select: { key: true } } } } },
  });

export type UserWithRole = NonNullable<Awaited<ReturnType<typeof findByEmailWithRole>>>;

export const recordFailedLogin = (userId: string, failedLoginCount: number, lockedUntil: Date | null) =>
  prisma.user.update({ where: { id: userId }, data: { failedLoginCount, lockedUntil } });

export const findById = (id: string) =>
  prisma.user.findUnique({
    where: { id },
    include: { role: { include: { permissions: { select: { key: true } } } } },
  });

/** Changes the password and ends every session except the one making the change. */
export const changePasswordKeepingSession = (userId: string, passwordHash: string, keepSessionId: string) =>
  prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
    prisma.session.updateMany({
      where: { userId, revokedAt: null, id: { not: keepSessionId } },
      data: { revokedAt: new Date() },
    }),
  ]);

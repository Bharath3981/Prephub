import { prisma } from "./repo.client.js";

/** Everything the login flow needs about a user, including role and permission keys. */
export const findByEmailWithRole = (email: string) =>
  prisma.user.findUnique({
    where: { email },
    include: { role: { include: { permissions: { select: { key: true } } } } },
  });

export type UserWithRole = NonNullable<Awaited<ReturnType<typeof findByEmailWithRole>>>;

export const findByGoogleSubject = (googleSubject: string) =>
  prisma.user.findUnique({
    where: { googleSubject },
    include: { role: { include: { permissions: { select: { key: true } } } } },
  });

/** A new account for someone who signed up with Google. The role must already exist (migration and seed). */
export const createGoogleUser = (input: {
  email: string;
  name: string;
  googleSubject: string;
  passwordHash: string;
  roleName: string;
}) => {
  const { roleName, ...data } = input;
  return prisma.user.create({
    data: { ...data, role: { connect: { name: roleName } } },
    include: { role: { include: { permissions: { select: { key: true } } } } },
  });
};

/** Links a Google account, only if none is linked yet. False when another one already is. */
export const linkGoogleSubject = async (userId: string, googleSubject: string): Promise<boolean> => {
  const { count } = await prisma.user.updateMany({ where: { id: userId, googleSubject: null }, data: { googleSubject } });
  return count === 1;
};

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

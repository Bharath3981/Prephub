import type { Prisma } from "@prisma/client";
import { ConflictError } from "../errors/error.app.js";
import { prisma } from "./repo.client.js";
import { rethrowUniqueViolation } from "./repo.errors.js";
import type { Db } from "./repo.transaction.js";

/** Role with its permission keys, plus how many logins are still valid. Built per call: "now" moves. */
const include = () =>
  ({
    role: { select: { id: true, name: true, permissions: { select: { key: true } } } },
    _count: { select: { sessions: { where: { revokedAt: null, expiresAt: { gt: new Date() } } } } },
  }) satisfies Prisma.UserInclude;

export type UserAdminEntity = NonNullable<Awaited<ReturnType<typeof findById>>>;

export const findById = (id: string, db: Db = prisma) => db.user.findUnique({ where: { id }, include: include() });

export const list = async (filter: {
  page: number;
  limit: number;
  status?: "ACTIVE" | "DISABLED";
  roleId?: string;
  search?: string;
}) => {
  const where: Prisma.UserWhereInput = {
    ...(filter.status && { status: filter.status }),
    ...(filter.roleId && { roleId: filter.roleId }),
    ...(filter.search && {
      OR: [
        { email: { contains: filter.search, mode: "insensitive" } },
        { name: { contains: filter.search, mode: "insensitive" } },
      ],
    }),
  };
  const [rows, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      include: include(),
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      skip: (filter.page - 1) * filter.limit,
      take: filter.limit,
    }),
    prisma.user.count({ where }),
  ]);
  return { rows, total };
};

export const create = (data: { email: string; name: string; roleId: string; passwordHash: string }, db: Db = prisma) =>
  db.user
    .create({ data, include: include() })
    .catch((err) => rethrowUniqueViolation(err, "A user with this email already exists"));

/**
 * Serialises every change that could remove a user manager. Two managers disabling each other at
 * the same instant would otherwise both pass the check and leave nobody able to manage users.
 * pg_advisory_xact_lock waits for any other transaction holding the same key and is released
 * automatically at commit or rollback.
 */
const MANAGER_LOCK_KEY = 7001;

/** Take this first inside the transaction; it is held until the transaction ends. */
export const lockUserManagers = async (tx: Db) => {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(${MANAGER_LOCK_KEY})`;
};

/** Call after the change, in the same transaction: throwing rolls the change back. */
export const guardLastManager = async (tx: Db) => {
  const remaining = await tx.user.count({
    where: { status: "ACTIVE", role: { permissions: { some: { key: "user.manage" } } } },
  });
  if (remaining === 0) throw new ConflictError("Cannot remove the last active user manager");
};

/**
 * These two take an optional client. Inside the caller's transaction the advisory lock below is held
 * until that whole transaction (including its audit record) commits; without one, they open their own.
 */
export const updateProfile = (id: string, changes: { name?: string; roleId?: string }, db?: Db) => {
  const run = async (tx: Db) => {
    await lockUserManagers(tx);
    await tx.user.update({ where: { id }, data: changes });
    if (changes.roleId) await guardLastManager(tx); // a role change can remove user.manage
    return tx.user.findUniqueOrThrow({ where: { id }, include: include() });
  };
  return db ? run(db) : prisma.$transaction(run);
};

/** Disables the account and ends all of its sessions in one transaction. */
export const disable = (id: string, db?: Db) => {
  const run = async (tx: Db) => {
    await lockUserManagers(tx);
    await tx.user.update({ where: { id }, data: { status: "DISABLED" } });
    await tx.session.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
    await guardLastManager(tx);
    return tx.user.findUniqueOrThrow({ where: { id }, include: include() });
  };
  return db ? run(db) : prisma.$transaction(run);
};

/** Re-enabling also clears any login lockout. */
export const enable = (id: string) =>
  prisma.user.update({
    where: { id },
    data: { status: "ACTIVE", failedLoginCount: 0, lockedUntil: null },
    include: include(),
  });

export const revokeAllSessions = async (id: string): Promise<number> =>
  (await prisma.session.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })).count;

import type { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";
import type { Db } from "./repo.transaction.js";

export const createAuditLog = (data: Prisma.AuditLogCreateInput, db: Db = prisma) =>
  db.auditLog.create({ data });

export type AuditLogEntity = NonNullable<Awaited<ReturnType<typeof findById>>>;

export const findById = (id: string) => prisma.auditLog.findUnique({ where: { id } });

/** Newest first. Fetches one row more than asked, so the caller can tell whether another page exists. */
export const list = (
  filter: {
    action?: string;
    actionPrefix?: string;
    actor?: string;
    entityType?: string;
    entityId?: string;
    outcome?: "SUCCESS" | "FAILURE";
    requestId?: string;
    from?: Date;
    to?: Date;
  },
  after: { createdAt: Date; id: string } | null,
  limit: number,
) => {
  const conditions: Prisma.AuditLogWhereInput[] = [
    ...(filter.action ? [{ action: filter.action }] : []),
    ...(filter.actionPrefix ? [{ action: { startsWith: filter.actionPrefix } }] : []),
    ...(filter.actor ? [{ actorEmail: { contains: filter.actor, mode: "insensitive" as const } }] : []),
    ...(filter.entityType ? [{ entityType: filter.entityType }] : []),
    ...(filter.entityId ? [{ entityId: filter.entityId }] : []),
    ...(filter.outcome ? [{ outcome: filter.outcome }] : []),
    ...(filter.requestId ? [{ requestId: filter.requestId }] : []),
    ...(filter.from ? [{ createdAt: { gte: filter.from } }] : []),
    ...(filter.to ? [{ createdAt: { lt: filter.to } }] : []),
    // Keyset condition: strictly "after" the last row of the previous page, in (createdAt, id) order.
    ...(after
      ? [{ OR: [{ createdAt: { lt: after.createdAt } }, { createdAt: after.createdAt, id: { lt: after.id } }] }]
      : []),
  ];
  return prisma.auditLog.findMany({
    where: { AND: conditions },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
  });
};

/** Every action name that exists, with how often (for a filter dropdown). */
export const listActions = async () =>
  (await prisma.auditLog.groupBy({ by: ["action"], _count: { _all: true }, orderBy: { action: "asc" } })).map((row) => ({
    action: row.action,
    count: row._count._all,
  }));

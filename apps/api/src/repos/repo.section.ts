import type { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";
import type { Db } from "./repo.transaction.js";
import { rethrowUniqueViolation } from "./repo.errors.js";

const withCounts = { _count: { select: { entries: true } } } as const;
const SLUG_TAKEN = "This category already has a section with that slug";

export type SectionEntity = NonNullable<Awaited<ReturnType<typeof findById>>>;

export const findById = (id: string, db: Db = prisma) =>
  db.section.findUnique({ where: { id }, include: withCounts });

/** A category has a handful of sections, so no pagination: the whole list in display order. */
export const listByCategory = (categoryId: string, status?: "DRAFT" | "PUBLISHED") =>
  prisma.section.findMany({
    where: { categoryId, ...(status && { status }) },
    include: withCounts,
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

export const create = (data: Prisma.SectionUncheckedCreateInput, db: Db = prisma) =>
  db.section.create({ data, include: withCounts }).catch((err) => rethrowUniqueViolation(err, SLUG_TAKEN));

export const update = (id: string, data: Prisma.SectionUpdateInput, db: Db = prisma) =>
  db.section.update({ where: { id }, data, include: withCounts }).catch((err) => rethrowUniqueViolation(err, SLUG_TAKEN));

export const nextOrder = async (categoryId: string, db: Db = prisma): Promise<number> => {
  const last = await db.section.aggregate({ where: { categoryId }, _max: { order: true } });
  return (last._max.order ?? -1) + 1;
};

/** How many of these ids are sections of this category (rejects ids from other categories). */
export const countInCategory = (categoryId: string, ids: string[]) =>
  prisma.section.count({ where: { categoryId, id: { in: ids } } });

export const countByCategory = (categoryId: string) => prisma.section.count({ where: { categoryId } });

export const reorder = (ids: string[]) =>
  prisma.$transaction(ids.map((id, index) => prisma.section.update({ where: { id }, data: { order: index } })));

export const remove = (id: string, db: Db = prisma) => db.section.delete({ where: { id } });

import type { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";
import { rethrowUniqueViolation } from "./repo.errors.js";
import type { Db } from "./repo.transaction.js";

const withCounts = { _count: { select: { sections: true } } } as const;

export type CategoryEntity = NonNullable<Awaited<ReturnType<typeof findById>>>;

export const findById = (id: string, db: Db = prisma) =>
  db.category.findUnique({ where: { id }, include: withCounts });

export const list = async (filter: {
  page: number;
  limit: number;
  status?: "DRAFT" | "PUBLISHED";
  search?: string;
}) => {
  const where: Prisma.CategoryWhereInput = {
    ...(filter.status && { status: filter.status }),
    ...(filter.search && {
      OR: [
        { name: { contains: filter.search, mode: "insensitive" } },
        { slug: { contains: filter.search, mode: "insensitive" } },
      ],
    }),
  };
  // One round trip: the page of rows and the total count, in a single transaction.
  const [rows, total] = await prisma.$transaction([
    prisma.category.findMany({
      where,
      include: withCounts,
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      skip: (filter.page - 1) * filter.limit,
      take: filter.limit,
    }),
    prisma.category.count({ where }),
  ]);
  return { rows, total };
};

export const create = (data: Prisma.CategoryCreateInput, db: Db = prisma) =>
  db.category.create({ data, include: withCounts }).catch((err) =>
    rethrowUniqueViolation(err, "A category with this slug already exists"),
  );

export const update = (id: string, data: Prisma.CategoryUpdateInput, db: Db = prisma) =>
  db.category.update({ where: { id }, data, include: withCounts }).catch((err) =>
    rethrowUniqueViolation(err, "A category with this slug already exists"),
  );

/** Next display position: one after the current highest. */
export const nextOrder = async (db: Db = prisma): Promise<number> => {
  const last = await db.category.aggregate({ _max: { order: true } });
  return (last._max.order ?? -1) + 1;
};

export const countByIds = (ids: string[]) => prisma.category.count({ where: { id: { in: ids } } });

export const countAll = () => prisma.category.count();

/** Sets order = position in the list, atomically. */
export const reorder = (ids: string[]) =>
  prisma.$transaction(
    ids.map((id, index) => prisma.category.update({ where: { id }, data: { order: index } })),
  );

/** Deletes the category; sections and entries go with it (onDelete: Cascade in the schema). */
export const remove = (id: string, db: Db = prisma) => db.category.delete({ where: { id } });

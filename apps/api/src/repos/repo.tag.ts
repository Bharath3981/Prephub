import type { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";
import { rethrowUniqueViolation } from "./repo.errors.js";
import type { Db } from "./repo.transaction.js";

const withCounts = { _count: { select: { entries: true } } } as const;
const TAKEN = "A tag with this name or slug already exists";

export type TagEntity = NonNullable<Awaited<ReturnType<typeof findById>>>;

export const findById = (id: string, db: Db = prisma) => db.tag.findUnique({ where: { id }, include: withCounts });

export const list = async (filter: {
  page: number;
  limit: number;
  search?: string;
  unused?: boolean;
  sort: "name" | "usage";
}) => {
  const where: Prisma.TagWhereInput = {
    ...(filter.search && {
      OR: [
        { name: { contains: filter.search, mode: "insensitive" } },
        { slug: { contains: filter.search, mode: "insensitive" } },
      ],
    }),
    // "no entry is related to this tag"
    ...(filter.unused === true && { entries: { none: {} } }),
    ...(filter.unused === false && { entries: { some: {} } }),
  };
  const [rows, total] = await prisma.$transaction([
    prisma.tag.findMany({
      where,
      include: withCounts,
      // Sorting by usage orders by COUNT of the related entries.
      orderBy: filter.sort === "usage" ? [{ entries: { _count: "desc" } }, { name: "asc" }] : { name: "asc" },
      skip: (filter.page - 1) * filter.limit,
      take: filter.limit,
    }),
    prisma.tag.count({ where }),
  ]);
  return { rows, total };
};

export const create = (name: string, slug: string, db: Db = prisma) =>
  db.tag.create({ data: { name, slug }, include: withCounts }).catch((err) => rethrowUniqueViolation(err, TAKEN));

export const rename = (id: string, name: string, slug: string, db: Db = prisma) =>
  db.tag.update({ where: { id }, data: { name, slug }, include: withCounts }).catch((err) => rethrowUniqueViolation(err, TAKEN));

/** Deleting a tag removes its rows in the join table, so entries simply lose the tag. */
export const remove = (id: string, db: Db = prisma) => db.tag.delete({ where: { id } });

/**
 * Merge: every entry that has `sourceId` gets `targetId` instead, then the source is deleted.
 * It all happens in one transaction, so a failure leaves both tags untouched. Entries that
 * already had both tags are fine: connecting an existing link changes nothing.
 */
export const merge = (sourceId: string, targetId: string) =>
  prisma.$transaction(async (tx) => {
    const entries = await tx.entry.findMany({ where: { tags: { some: { id: sourceId } } }, select: { id: true } });
    await tx.tag.update({
      where: { id: targetId },
      data: { entries: { connect: entries.map((e) => ({ id: e.id })) } },
    });
    await tx.tag.delete({ where: { id: sourceId } });
    return entries.length;
  });

/** Deletes every tag that no entry uses. Returns the slugs that were removed. */
export const pruneUnused = async (): Promise<string[]> => {
  const unused = await prisma.tag.findMany({ where: { entries: { none: {} } }, select: { id: true, slug: true } });
  if (unused.length === 0) return [];
  await prisma.tag.deleteMany({ where: { id: { in: unused.map((t) => t.id) } } });
  return unused.map((t) => t.slug);
};

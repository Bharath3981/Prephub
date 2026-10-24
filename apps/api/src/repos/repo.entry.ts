import { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";
import { rethrowUniqueViolation } from "./repo.errors.js";
import type { Db } from "./repo.transaction.js";

const SLUG_TAKEN = "This section already has an entry with that slug";

const tagSelect = { select: { name: true, slug: true }, orderBy: { name: "asc" } } as const;
const include = {
  tags: tagSelect,
  related: { select: { id: true, title: true, slug: true }, orderBy: { title: "asc" } },
} as const;

export type EntryEntity = NonNullable<Awaited<ReturnType<typeof findById>>>;
export type EntrySummaryEntity = Awaited<ReturnType<typeof list>>["rows"][number];

export interface TagInput {
  name: string;
  slug: string;
}

const connectTags = (tags: TagInput[]) =>
  tags.map((tag) => ({ where: { slug: tag.slug }, create: { name: tag.name, slug: tag.slug } }));

export const findById = (id: string, db: Db = prisma) => db.entry.findUnique({ where: { id }, include });

export const list = async (
  sectionId: string,
  filter: {
    page: number;
    limit: number;
    status?: "DRAFT" | "PUBLISHED";
    difficulty?: "EASY" | "MEDIUM" | "HARD";
    tag?: string;
    search?: string;
  },
) => {
  const where: Prisma.EntryWhereInput = {
    sectionId,
    ...(filter.status && { status: filter.status }),
    ...(filter.difficulty && { difficulty: filter.difficulty }),
    ...(filter.tag && { tags: { some: { slug: filter.tag } } }),
    ...(filter.search && { title: { contains: filter.search, mode: "insensitive" } }),
  };
  const [rows, total] = await prisma.$transaction([
    prisma.entry.findMany({
      where,
      omit: { body: true, summary: true, meta: true }, // lists never carry the big Markdown body
      include: { tags: tagSelect },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      skip: (filter.page - 1) * filter.limit,
      take: filter.limit,
    }),
    prisma.entry.count({ where }),
  ]);
  return { rows, total };
};

export interface NewEntry {
  sectionId: string;
  kind: "CONCEPT" | "QUESTION" | "EXAMPLE";
  title: string;
  slug: string;
  summary: string | null;
  body: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | null;
  meta?: Prisma.InputJsonObject;
  order: number;
}

export const create = (data: NewEntry, tags: TagInput[], relatedIds: string[], db: Db = prisma) =>
  db.entry
    .create({
      data: {
        ...data,
        tags: { connectOrCreate: connectTags(tags) },
        related: { connect: relatedIds.map((id) => ({ id })) },
      },
      include,
    })
    .catch((err) => rethrowUniqueViolation(err, SLUG_TAKEN));

export interface EntryChanges {
  title?: string;
  slug?: string;
  summary?: string | null;
  body?: string;
  difficulty?: "EASY" | "MEDIUM" | "HARD" | null;
  meta?: Prisma.InputJsonObject | null;
}

/**
 * Scalar changes plus optional whole-set replacement of tags and related entries.
 * The changes are two statements, so they run in one transaction: inside the caller's when a
 * client is given, otherwise in a new one.
 */
export const update = (id: string, changes: EntryChanges, tags?: TagInput[], relatedIds?: string[], db?: Db) => {
  const run = async (tx: Db) => {
    if (tags) await tx.entry.update({ where: { id }, data: { tags: { set: [] } } }); // clear first
    return tx.entry.update({
      where: { id },
      data: {
        ...changes,
        meta: changes.meta === null ? Prisma.DbNull : changes.meta,
        ...(tags && { tags: { connectOrCreate: connectTags(tags) } }),
        ...(relatedIds && { related: { set: relatedIds.map((rid) => ({ id: rid })) } }),
      },
      include,
    });
  };
  return (db ? run(db) : prisma.$transaction(run)).catch((err) => rethrowUniqueViolation(err, SLUG_TAKEN));
};

/** Publishing keeps the date of the first publication. */
export const setStatus = (id: string, status: "DRAFT" | "PUBLISHED", firstPublishedAt: Date | null) =>
  prisma.entry.update({
    where: { id },
    data: { status, publishedAt: status === "PUBLISHED" ? (firstPublishedAt ?? new Date()) : firstPublishedAt },
    include,
  });

export const nextOrder = async (sectionId: string, db: Db = prisma): Promise<number> => {
  const last = await db.entry.aggregate({ where: { sectionId }, _max: { order: true } });
  return (last._max.order ?? -1) + 1;
};

export const countInSection = (sectionId: string, ids: string[]) =>
  prisma.entry.count({ where: { sectionId, id: { in: ids } } });

export const countBySection = (sectionId: string) => prisma.entry.count({ where: { sectionId } });

/** How many of these ids exist at all (used to validate related entries). */
export const countExisting = (ids: string[], db: Db = prisma) => db.entry.count({ where: { id: { in: ids } } });

export const reorder = (ids: string[]) =>
  prisma.$transaction(ids.map((id, index) => prisma.entry.update({ where: { id }, data: { order: index } })));

export const remove = (id: string, db: Db = prisma) => db.entry.delete({ where: { id } });

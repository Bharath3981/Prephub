import type { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";

/** Who is asking. Guests see PUBLIC categories; logged-in users also see AUTHENTICATED ones. */
export interface Viewer {
  authenticated: boolean;
}

/**
 * THE visibility rule for readers, in one place. A category is visible only if it is published
 * and its visibility allows this viewer. (ROLES is not supported yet, so it stays hidden;
 * DRAFT visibility is never shown.) Every delivery query must start from these three filters.
 */
const categoryVisible = (viewer: Viewer): Prisma.CategoryWhereInput => ({
  status: "PUBLISHED",
  visibility: { in: viewer.authenticated ? ["PUBLIC", "AUTHENTICATED"] : ["PUBLIC"] },
});

const sectionVisible = (viewer: Viewer): Prisma.SectionWhereInput => ({
  status: "PUBLISHED",
  category: categoryVisible(viewer),
});

const entryVisible = (viewer: Viewer): Prisma.EntryWhereInput => ({
  status: "PUBLISHED",
  section: sectionVisible(viewer),
});

const publishedEntries = { entries: { where: { status: "PUBLISHED" } } } as const;

export const listCategories = (viewer: Viewer) =>
  prisma.category.findMany({
    where: categoryVisible(viewer),
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    take: 100, // curated by editors, but never unbounded
    include: { _count: { select: { sections: { where: { status: "PUBLISHED" } } } } },
  });

export const findCategory = (slug: string, viewer: Viewer) =>
  prisma.category.findFirst({
    where: { slug, ...categoryVisible(viewer) },
    include: {
      _count: { select: { sections: { where: { status: "PUBLISHED" } } } },
      sections: {
        where: { status: "PUBLISHED" },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        include: { _count: { select: publishedEntries } },
      },
    },
  });

/** A section by its two slugs; null when the category or the section is hidden. */
export const findSection = (categorySlug: string, sectionSlug: string, viewer: Viewer) =>
  prisma.section.findFirst({
    where: { slug: sectionSlug, ...sectionVisible(viewer), category: { slug: categorySlug, ...categoryVisible(viewer) } },
    select: { id: true },
  });

const summaryInclude = {
  tags: { select: { name: true, slug: true }, orderBy: { name: "asc" } },
  section: { select: { slug: true, category: { select: { slug: true } } } },
} as const;

export type DeliveryEntrySummaryEntity = Awaited<ReturnType<typeof listEntries>>["rows"][number];

export const listEntries = async (
  sectionId: string,
  viewer: Viewer,
  filter: { page: number; limit: number; tag?: string; difficulty?: "EASY" | "MEDIUM" | "HARD"; search?: string },
) => {
  const where: Prisma.EntryWhereInput = {
    sectionId,
    ...entryVisible(viewer),
    ...(filter.difficulty && { difficulty: filter.difficulty }),
    ...(filter.tag && { tags: { some: { slug: filter.tag } } }),
    ...(filter.search && { title: { contains: filter.search, mode: "insensitive" } }),
  };
  const [rows, total] = await prisma.$transaction([
    prisma.entry.findMany({
      where,
      omit: { body: true }, // lists never carry the Markdown body (meta is small and holds the side-panel group)
      include: summaryInclude,
      orderBy: [{ order: "asc" }, { publishedAt: "asc" }],
      skip: (filter.page - 1) * filter.limit,
      take: filter.limit,
    }),
    prisma.entry.count({ where }),
  ]);
  return { rows, total };
};

export type DeliveryEntryEntity = NonNullable<Awaited<ReturnType<typeof findEntry>>>;

export const findEntry = (categorySlug: string, sectionSlug: string, entrySlug: string, viewer: Viewer) =>
  prisma.entry.findFirst({
    where: {
      slug: entrySlug,
      ...entryVisible(viewer),
      section: { slug: sectionSlug, ...sectionVisible(viewer), category: { slug: categorySlug, ...categoryVisible(viewer) } },
    },
    include: {
      tags: { select: { name: true, slug: true }, orderBy: { name: "asc" } },
      section: {
        select: { name: true, slug: true, kind: true, category: { select: { name: true, slug: true } } },
      },
      // Related entries are filtered by the same rule: a draft must not leak through a link.
      related: {
        where: entryVisible(viewer),
        select: { title: true, slug: true, section: { select: { slug: true, category: { select: { slug: true } } } } },
        orderBy: { title: "asc" },
      },
    },
  });

// ---------------------------------------------------------------- questions, tags, search

/** Several independent conditions on the same query, combined with AND so none overwrites another. */
const allOf = (...conditions: Prisma.EntryWhereInput[]): Prisma.EntryWhereInput => ({ AND: conditions });

/** Every published question the reader may see, across all categories. */
export const listQuestions = async (
  viewer: Viewer,
  filter: {
    page: number;
    limit: number;
    tag?: string;
    difficulty?: "EASY" | "MEDIUM" | "HARD";
    category?: string;
    search?: string;
  },
) => {
  const where = allOf(
    entryVisible(viewer),
    { kind: "QUESTION" },
    ...(filter.difficulty ? [{ difficulty: filter.difficulty }] : []),
    ...(filter.tag ? [{ tags: { some: { slug: filter.tag } } }] : []),
    ...(filter.category ? [{ section: { category: { slug: filter.category } } }] : []),
    ...(filter.search ? [{ title: { contains: filter.search, mode: "insensitive" as const } }] : []),
  );
  const [rows, total] = await prisma.$transaction([
    prisma.entry.findMany({
      where,
      omit: { body: true, meta: true },
      include: summaryInclude,
      orderBy: [{ section: { category: { order: "asc" } } }, { section: { order: "asc" } }, { order: "asc" }],
      skip: (filter.page - 1) * filter.limit,
      take: filter.limit,
    }),
    prisma.entry.count({ where }),
  ]);
  return { rows, total };
};

/**
 * Tags that have at least one entry the reader may see, with the count of THOSE entries only.
 * (Sorting by Prisma's built-in count would also count hidden entries, which would leak how
 * many drafts a tag has through the ordering, so the sort happens here on the visible counts.)
 */
export const listVisibleTags = async (viewer: Viewer) => {
  const tags = await prisma.tag.findMany({
    where: { entries: { some: entryVisible(viewer) } },
    include: { _count: { select: { entries: { where: entryVisible(viewer) } } } },
  });
  return tags.sort((a, b) => b._count.entries - a._count.entries || a.name.localeCompare(b.name));
};

/** One tag, only if the reader can see at least one entry with it (else it "does not exist"). */
export const findVisibleTag = (slug: string, viewer: Viewer) =>
  prisma.tag.findFirst({
    where: { slug, entries: { some: entryVisible(viewer) } },
    include: { _count: { select: { entries: { where: entryVisible(viewer) } } } },
  });

export const listEntriesByTag = async (tagId: string, viewer: Viewer, page: number, limit: number) => {
  const where = allOf(entryVisible(viewer), { tags: { some: { id: tagId } } });
  const [rows, total] = await prisma.$transaction([
    prisma.entry.findMany({
      where,
      omit: { body: true, meta: true },
      include: summaryInclude,
      orderBy: [{ section: { category: { order: "asc" } } }, { section: { order: "asc" } }, { order: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.entry.count({ where }),
  ]);
  return { rows, total };
};

/**
 * Step 1 of search: which published entries match the words, best first. websearch_to_tsquery
 * turns what the user typed into a query without ever raising a syntax error, and the text is
 * passed as a bound parameter, so it cannot inject SQL. The GIN index makes the match fast.
 * Visibility is NOT checked here; the caller filters the ids through entryVisible, so the
 * rule still lives in one place.
 */
export const searchCandidates = (q: string, max: number) =>
  prisma.$queryRaw<{ id: string; rank: number }[]>`
    SELECT id, ts_rank_cd("searchVector", websearch_to_tsquery('english', ${q}), 32) AS rank
    FROM "Entry"
    WHERE status = 'PUBLISHED' AND "searchVector" @@ websearch_to_tsquery('english', ${q})
    ORDER BY rank DESC, id
    LIMIT ${max}`;

/** Step 2: of those ids, only the entries this reader may see, with what the list needs. */
export const findVisibleByIds = (ids: string[], viewer: Viewer) =>
  prisma.entry.findMany({
    where: allOf(entryVisible(viewer), { id: { in: ids } }),
    omit: { body: true, meta: true },
    include: summaryInclude,
  });

/** Step 3: a text excerpt with the hits wrapped in [[ ]], only for the page being shown. */
export const searchSnippets = (ids: string[], q: string) =>
  prisma.$queryRaw<{ id: string; snippet: string }[]>`
    SELECT id,
      ts_headline('english', coalesce(summary || ' ', '') || body, websearch_to_tsquery('english', ${q}),
        'StartSel=[[, StopSel=]], MaxWords=30, MinWords=12, MaxFragments=1') AS snippet
    FROM "Entry"
    WHERE id = ANY(${ids}::text[])`;

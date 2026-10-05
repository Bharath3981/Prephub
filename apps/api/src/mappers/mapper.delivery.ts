import type { Prisma } from "@prisma/client";
import type {
  DeliveryTag,
  SearchResult,
  DeliveryCategory,
  DeliveryCategoryDetail,
  DeliveryEntryDetail,
  DeliveryEntrySummary,
} from "../dtos/dto.delivery.js";
import type { DeliveryEntryEntity, DeliveryEntrySummaryEntity } from "../repos/repo.delivery.js";
import type { findCategory, listCategories } from "../repos/repo.delivery.js";
import { renderMarkdown } from "../utils/util.markdown.js";

type CategoryRow = Awaited<ReturnType<typeof listCategories>>[number];
type CategoryDetailRow = NonNullable<Awaited<ReturnType<typeof findCategory>>>;

export const toDeliveryCategory = (c: CategoryRow): DeliveryCategory => ({
  name: c.name,
  slug: c.slug,
  description: c.description,
  sectionCount: c._count.sections,
});

export const toDeliveryCategoryDetail = (c: CategoryDetailRow): DeliveryCategoryDetail => ({
  name: c.name,
  slug: c.slug,
  description: c.description,
  sectionCount: c._count.sections,
  sections: c.sections.map((s) => ({
    name: s.name,
    slug: s.slug,
    description: s.description,
    kind: s.kind,
    entryCount: s._count.entries,
  })),
});

/** The side-panel heading lives in the free-form meta; read it defensively. */
const groupOf = (meta: unknown): string | null => {
  const g = (meta as { group?: unknown } | null)?.group;
  return typeof g === "string" && g.trim() ? g.trim() : null;
};

/** `meta` is only loaded for a section's own list (the side panel); other lists leave it out, so group is null there. */
export const toDeliveryEntrySummary = (e: Omit<DeliveryEntrySummaryEntity, "meta"> & { meta?: unknown }): DeliveryEntrySummary => ({
  slug: e.slug,
  group: groupOf(e.meta),
  title: e.title,
  summary: e.summary,
  kind: e.kind,
  difficulty: e.difficulty,
  tags: e.tags,
  categorySlug: e.section.category.slug,
  sectionSlug: e.section.slug,
  // Delivery rows are always published, so publishedAt is set.
  publishedAt: (e.publishedAt ?? e.createdAt).toISOString(),
  updatedAt: e.updatedAt.toISOString(),
});

export const toDeliveryEntryDetail = (e: DeliveryEntryEntity): DeliveryEntryDetail => ({
  id: e.id,
  group: groupOf(e.meta),
  slug: e.slug,
  title: e.title,
  kind: e.kind,
  difficulty: e.difficulty,
  tags: e.tags,
  categorySlug: e.section.category.slug,
  sectionSlug: e.section.slug,
  publishedAt: (e.publishedAt ?? e.createdAt).toISOString(),
  updatedAt: e.updatedAt.toISOString(),
  summary: e.summary,
  // Markdown is converted and sanitized here, so the web app never renders raw Markdown output.
  bodyHtml: renderMarkdown(e.body),
  meta: (e.meta as Prisma.JsonObject | null) ?? null,
  category: e.section.category,
  section: { name: e.section.name, slug: e.section.slug, kind: e.section.kind },
  related: e.related.map((r) => ({
    title: r.title,
    slug: r.slug,
    categorySlug: r.section.category.slug,
    sectionSlug: r.section.slug,
  })),
});

export const toDeliveryTag = (tag: { name: string; slug: string; _count: { entries: number } }): DeliveryTag => ({
  name: tag.name,
  slug: tag.slug,
  entryCount: tag._count.entries,
});

export const toSearchResult = (entry: Omit<DeliveryEntrySummaryEntity, "meta"> & { meta?: unknown }, snippet: string): SearchResult => ({
  ...toDeliveryEntrySummary(entry),
  snippet,
});

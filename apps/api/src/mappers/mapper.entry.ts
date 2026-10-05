import type { Prisma } from "@prisma/client";
import type { EntryDetailResponse, EntrySummaryResponse } from "../dtos/dto.entry.management.js";
import type { EntryEntity, EntrySummaryEntity } from "../repos/repo.entry.js";

export const toEntrySummary = (entry: EntrySummaryEntity): EntrySummaryResponse => ({
  id: entry.id,
  sectionId: entry.sectionId,
  kind: entry.kind,
  title: entry.title,
  slug: entry.slug,
  difficulty: entry.difficulty,
  status: entry.status,
  order: entry.order,
  publishedAt: entry.publishedAt?.toISOString() ?? null,
  tags: entry.tags,
  createdAt: entry.createdAt.toISOString(),
  updatedAt: entry.updatedAt.toISOString(),
});

export const toEntryDetail = (entry: EntryEntity): EntryDetailResponse => ({
  ...toEntrySummary(entry),
  summary: entry.summary,
  body: entry.body,
  meta: (entry.meta as Prisma.JsonObject | null) ?? null,
  related: entry.related,
});

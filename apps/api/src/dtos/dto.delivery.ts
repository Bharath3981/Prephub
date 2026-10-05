import { z } from "zod";
import { PaginationQuerySchema } from "./dto.pagination.js";

/**
 * Delivery DTOs: what a reader of the public site sees. URLs use slugs, so lists carry no ids; the
 * single-entry response has one so the website can link signed-in staff to the editor. No status or audit fields, and Markdown comes back already converted to safe HTML.
 */
const emptyObject = z.object({}).default({});
const SlugParam = z.string().trim().toLowerCase().min(1).max(80).regex(/^[a-z0-9-]+$/);
const KindSchema = z.enum(["CONCEPT", "QUESTION", "EXAMPLE"]);
const DifficultySchema = z.enum(["EASY", "MEDIUM", "HARD"]);

const TagSchema = z.object({ name: z.string(), slug: z.string() });

export const DeliverySectionSchema = z.object({
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  kind: KindSchema,
  entryCount: z.number().int().describe("Published entries in this section"),
});
export type DeliverySection = z.infer<typeof DeliverySectionSchema>;

export const DeliveryCategorySchema = z.object({
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  sectionCount: z.number().int().describe("Published sections"),
});
export type DeliveryCategory = z.infer<typeof DeliveryCategorySchema>;

export const DeliveryCategoryDetailSchema = DeliveryCategorySchema.extend({
  sections: z.array(DeliverySectionSchema),
});
export type DeliveryCategoryDetail = z.infer<typeof DeliveryCategoryDetailSchema>;

export const DeliveryEntrySummarySchema = z.object({
  slug: z.string(),
  title: z.string(),
  summary: z.string().nullable().describe("One-line description, for cards and lists"),
  kind: KindSchema,
  difficulty: DifficultySchema.nullable(),
  tags: z.array(TagSchema),
  group: z.string().nullable().describe("Heading for the section side panel, from the entry meta"),
  categorySlug: z.string(),
  sectionSlug: z.string(),
  publishedAt: z.string().describe("ISO 8601"),
  updatedAt: z.string().describe("ISO 8601"),
});
export type DeliveryEntrySummary = z.infer<typeof DeliveryEntrySummarySchema>;

export const DeliveryEntryDetailSchema = DeliveryEntrySummarySchema.extend({
  id: z.string().describe("Used by the website to link signed-in staff to the editor"),
  summary: z.string().nullable(),
  bodyHtml: z.string().describe("Sanitized HTML; safe to render"),
  meta: z.record(z.unknown()).nullable(),
  category: z.object({ name: z.string(), slug: z.string() }),
  section: z.object({ name: z.string(), slug: z.string(), kind: KindSchema }),
  related: z.array(
    z.object({ title: z.string(), slug: z.string(), categorySlug: z.string(), sectionSlug: z.string() }),
  ),
});
export type DeliveryEntryDetail = z.infer<typeof DeliveryEntryDetailSchema>;

export const DeliveryCategoryListResponseSchema = z.object({ categories: z.array(DeliveryCategorySchema) });
export type DeliveryCategoryListResponse = z.infer<typeof DeliveryCategoryListResponseSchema>;
export const DeliveryCategoryResponseSchema = z.object({ category: DeliveryCategoryDetailSchema });
export type DeliveryCategoryResponse = z.infer<typeof DeliveryCategoryResponseSchema>;
export const DeliveryEntryListResponseSchema = z.object({ entries: z.array(DeliveryEntrySummarySchema) });
export type DeliveryEntryListResponse = z.infer<typeof DeliveryEntryListResponseSchema>;
export const DeliveryEntryResponseSchema = z.object({ entry: DeliveryEntryDetailSchema });
export type DeliveryEntryResponse = z.infer<typeof DeliveryEntryResponseSchema>;

export const ListDeliveryCategoriesRequestSchema = z.object({ body: emptyObject, params: emptyObject, query: emptyObject });

export const GetDeliveryCategoryRequestSchema = z.object({
  body: emptyObject,
  params: z.object({ category: SlugParam }),
  query: emptyObject,
});

export const ListDeliveryEntriesRequestSchema = z.object({
  body: emptyObject,
  params: z.object({ category: SlugParam, section: SlugParam }),
  query: PaginationQuerySchema.extend({
    tag: SlugParam.optional().describe("Tag slug"),
    difficulty: DifficultySchema.optional(),
    search: z.string().trim().min(1).max(100).optional().describe("Matches the title"),
  }),
});
export type ListDeliveryEntriesRequest = z.infer<typeof ListDeliveryEntriesRequestSchema>;

export const GetDeliveryEntryRequestSchema = z.object({
  body: emptyObject,
  params: z.object({ category: SlugParam, section: SlugParam, entry: SlugParam }),
  query: emptyObject,
});

// ---------------------------------------------------------------- questions, tags, search

export const ListDeliveryQuestionsRequestSchema = z.object({
  body: emptyObject,
  params: emptyObject,
  query: PaginationQuerySchema.extend({
    tag: SlugParam.optional().describe("Tag slug"),
    difficulty: DifficultySchema.optional(),
    category: SlugParam.optional().describe("Only questions from this category"),
    search: z.string().trim().min(1).max(100).optional().describe("Matches the title"),
  }),
});
export type ListDeliveryQuestionsRequest = z.infer<typeof ListDeliveryQuestionsRequestSchema>;

export const DeliveryTagSchema = z.object({
  name: z.string(),
  slug: z.string(),
  entryCount: z.number().int().describe("Entries the reader can see that use this tag"),
});
export type DeliveryTag = z.infer<typeof DeliveryTagSchema>;

export const DeliveryTagListResponseSchema = z.object({ tags: z.array(DeliveryTagSchema) });
export type DeliveryTagListResponse = z.infer<typeof DeliveryTagListResponseSchema>;

export const ListDeliveryTagsRequestSchema = z.object({ body: emptyObject, params: emptyObject, query: PaginationQuerySchema });
export type ListDeliveryTagsRequest = z.infer<typeof ListDeliveryTagsRequestSchema>;

export const DeliveryTagDetailResponseSchema = z.object({
  tag: DeliveryTagSchema,
  entries: z.array(DeliveryEntrySummarySchema),
});
export type DeliveryTagDetailResponse = z.infer<typeof DeliveryTagDetailResponseSchema>;

export const GetDeliveryTagRequestSchema = z.object({
  body: emptyObject,
  params: z.object({ tag: SlugParam }),
  query: PaginationQuerySchema,
});
export type GetDeliveryTagRequest = z.infer<typeof GetDeliveryTagRequestSchema>;

export const SearchResultSchema = DeliveryEntrySummarySchema.extend({
  snippet: z.string().describe("Matching text as HTML. Everything is escaped except <mark> around the hits."),
});
export type SearchResult = z.infer<typeof SearchResultSchema>;

export const SearchResponseSchema = z.object({ results: z.array(SearchResultSchema) });
export type SearchResponse = z.infer<typeof SearchResponseSchema>;

export const SearchRequestSchema = z.object({
  body: emptyObject,
  params: emptyObject,
  query: PaginationQuerySchema.extend({
    q: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .describe('What to look for. Supports "quoted phrases", OR, and -excluded words.'),
  }),
});
export type SearchRequest = z.infer<typeof SearchRequestSchema>;

import { z } from "zod";
import { PaginationQuerySchema } from "./dto.pagination.js";

const emptyObject = z.object({}).default({});

const SlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase letters, numbers and single hyphens");

const StatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
const KindSchema = z.enum(["CONCEPT", "QUESTION", "EXAMPLE"]);
const DifficultySchema = z.enum(["EASY", "MEDIUM", "HARD"]);

const TagNamesSchema = z.array(z.string().trim().min(1).max(40)).max(10);
const RelatedIdsSchema = z.array(z.string().uuid()).max(10);
/** Shape depends on the entry's kind (see config/entry-kinds.ts), so the service validates it. */
const MetaSchema = z.record(z.unknown());

const TagSchema = z.object({ name: z.string(), slug: z.string() });
const RelatedSchema = z.object({ id: z.string().uuid(), title: z.string(), slug: z.string() });

const commonFields = {
  id: z.string().uuid(),
  sectionId: z.string().uuid(),
  kind: KindSchema,
  title: z.string(),
  slug: z.string(),
  difficulty: DifficultySchema.nullable(),
  status: StatusSchema,
  order: z.number().int(),
  publishedAt: z.string().nullable().describe("ISO 8601; set when first published"),
  tags: z.array(TagSchema),
  createdAt: z.string().describe("ISO 8601"),
  updatedAt: z.string().describe("ISO 8601"),
};

/** Lightweight version for lists: no Markdown body. */
export const EntrySummarySchema = z.object(commonFields);
export type EntrySummaryResponse = z.infer<typeof EntrySummarySchema>;

/** Full version for one entry. */
export const EntryDetailSchema = z.object({
  ...commonFields,
  summary: z.string().nullable(),
  body: z.string().describe("Markdown"),
  meta: MetaSchema.nullable(),
  related: z.array(RelatedSchema),
});
export type EntryDetailResponse = z.infer<typeof EntryDetailSchema>;

export const EntryResponseSchema = z.object({ entry: EntryDetailSchema });
export type EntryResponse = z.infer<typeof EntryResponseSchema>;
export const EntryListResponseSchema = z.object({ entries: z.array(EntrySummarySchema) });
export type EntryListResponse = z.infer<typeof EntryListResponseSchema>;

const sectionParams = z.object({ sectionId: z.string().uuid() });
const idParams = z.object({ id: z.string().uuid() });

export const ListEntriesRequestSchema = z.object({
  body: emptyObject,
  params: sectionParams,
  query: PaginationQuerySchema.extend({
    status: StatusSchema.optional(),
    difficulty: DifficultySchema.optional(),
    tag: z.string().trim().toLowerCase().max(40).optional().describe("Tag slug"),
    search: z.string().trim().min(1).max(100).optional().describe("Matches the title"),
  }),
});
export type ListEntriesRequest = z.infer<typeof ListEntriesRequestSchema>;

export const GetEntryRequestSchema = z.object({ body: emptyObject, params: idParams, query: emptyObject });

export const CreateEntryRequestSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(1).max(200),
      slug: SlugSchema,
      summary: z.string().trim().max(300).nullable().optional(),
      body: z.string().min(1).max(50_000).describe("Markdown"),
      difficulty: DifficultySchema.nullable().optional(),
      meta: MetaSchema.optional(),
      tags: TagNamesSchema.default([]),
      relatedIds: RelatedIdsSchema.default([]),
    })
    .strict(),
  params: sectionParams,
  query: emptyObject,
});
export type CreateEntryRequest = z.infer<typeof CreateEntryRequestSchema>;

export const UpdateEntryRequestSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(1).max(200),
      slug: SlugSchema,
      summary: z.string().trim().max(300).nullable(),
      body: z.string().min(1).max(50_000),
      difficulty: DifficultySchema.nullable(),
      meta: MetaSchema.nullable(),
      tags: TagNamesSchema.describe("Replaces the whole tag list"),
      relatedIds: RelatedIdsSchema.describe("Replaces the whole related list"),
    })
    .partial()
    .strict()
    .refine((body) => Object.keys(body).length > 0, "send at least one field to change"),
  params: idParams,
  query: emptyObject,
});
export type UpdateEntryRequest = z.infer<typeof UpdateEntryRequestSchema>;

export const DeleteEntryRequestSchema = GetEntryRequestSchema;

export const DeleteEntryResponseSchema = z.object({ id: z.string().uuid() });
export type DeleteEntryResponse = z.infer<typeof DeleteEntryResponseSchema>;

export const PublishEntryRequestSchema = GetEntryRequestSchema;

export const ReorderEntriesRequestSchema = z.object({
  body: z
    .object({
      ids: z
        .array(z.string().uuid())
        .min(1)
        .refine((ids) => new Set(ids).size === ids.length, "ids must be unique")
        .describe("Every entry id of the section, in the new display order"),
    })
    .strict(),
  params: sectionParams,
  query: emptyObject,
});
export type ReorderEntriesRequest = z.infer<typeof ReorderEntriesRequestSchema>;

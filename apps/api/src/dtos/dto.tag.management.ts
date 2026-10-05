import { z } from "zod";
import { PaginationQuerySchema } from "./dto.pagination.js";

const emptyObject = z.object({}).default({});
const idParams = z.object({ id: z.string().uuid() });
const NameSchema = z.string().trim().min(1).max(40);

export const TagManagementSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string().describe("Derived from the name"),
  entryCount: z.number().int().describe("How many entries use this tag"),
  createdAt: z.string().describe("ISO 8601"),
});
export type TagManagementResponse = z.infer<typeof TagManagementSchema>;

export const TagResponseSchema = z.object({ tag: TagManagementSchema });
export type TagResponse = z.infer<typeof TagResponseSchema>;
export const TagListResponseSchema = z.object({ tags: z.array(TagManagementSchema) });
export type TagListResponse = z.infer<typeof TagListResponseSchema>;

export const ListTagsRequestSchema = z.object({
  body: emptyObject,
  params: emptyObject,
  query: PaginationQuerySchema.extend({
    search: z.string().trim().min(1).max(40).optional().describe("Matches name or slug"),
    unused: z
      .enum(["true", "false"])
      .optional()
      .transform((v) => (v === undefined ? undefined : v === "true"))
      .describe("true = only tags no entry uses"),
    sort: z.enum(["name", "usage"]).default("name").describe("usage = most used first"),
  }),
});
export type ListTagsRequest = z.infer<typeof ListTagsRequestSchema>;

export const GetTagRequestSchema = z.object({ body: emptyObject, params: idParams, query: emptyObject });

export const CreateTagRequestSchema = z.object({
  body: z.object({ name: NameSchema }).strict(),
  params: emptyObject,
  query: emptyObject,
});
export type CreateTagRequest = z.infer<typeof CreateTagRequestSchema>;

export const RenameTagRequestSchema = z.object({
  body: z.object({ name: NameSchema }).strict(),
  params: idParams,
  query: emptyObject,
});
export type RenameTagRequest = z.infer<typeof RenameTagRequestSchema>;

export const DeleteTagRequestSchema = z.object({
  body: emptyObject,
  params: idParams,
  query: z.object({
    force: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true")
      .describe("Delete even if entries use it (the tag is removed from them)"),
  }),
});
export type DeleteTagRequest = z.infer<typeof DeleteTagRequestSchema>;

export const DeleteTagResponseSchema = z.object({
  id: z.string().uuid(),
  detachedFromEntries: z.number().int(),
});
export type DeleteTagResponse = z.infer<typeof DeleteTagResponseSchema>;

export const MergeTagRequestSchema = z.object({
  body: z.object({ intoId: z.string().uuid().describe("The tag that keeps the entries") }).strict(),
  params: idParams,
  query: emptyObject,
});
export type MergeTagRequest = z.infer<typeof MergeTagRequestSchema>;

export const MergeTagResponseSchema = z.object({
  tag: TagManagementSchema.describe("The surviving tag"),
  movedEntries: z.number().int().describe("Entries that had the merged tag"),
});
export type MergeTagResponse = z.infer<typeof MergeTagResponseSchema>;

export const PruneTagsRequestSchema = z.object({ body: emptyObject, params: emptyObject, query: emptyObject });

export const PruneTagsResponseSchema = z.object({ deleted: z.number().int() });
export type PruneTagsResponse = z.infer<typeof PruneTagsResponseSchema>;

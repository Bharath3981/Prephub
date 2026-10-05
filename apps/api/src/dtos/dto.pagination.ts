import { z } from "zod";

/** Reusable `?page=&limit=` query schema. Query strings arrive as text, so we coerce. */
export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export const PaginationMetaSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
});
export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;

/** Meta for cursor (keyset) pagination: no total, just where the next page starts. */
export const CursorMetaSchema = z.object({
  limit: z.number().int(),
  hasMore: z.boolean(),
  nextCursor: z.string().nullable().describe("Pass as ?cursor= to get the next page; null on the last page"),
});
export type CursorMeta = z.infer<typeof CursorMetaSchema>;

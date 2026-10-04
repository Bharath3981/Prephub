import { z } from "zod";
import type { CursorMeta, PaginationMeta } from "./dto.pagination.js";
import { CursorMetaSchema, PaginationMetaSchema } from "./dto.pagination.js";

/** Every successful response uses this envelope. */
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta | CursorMeta;
}

/** Builds the Zod schema of the success envelope around a data schema (used for the docs). */
export const successEnvelope = <T extends z.ZodTypeAny>(data: T) =>
  z.object({
    success: z.literal(true),
    data,
    meta: z.union([PaginationMetaSchema, CursorMetaSchema]).optional(),
  });

/** Every failed response uses this envelope. */
export const ApiErrorSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string().describe("Machine-readable error code, e.g. NOT_FOUND"),
    message: z.string(),
    details: z.unknown().optional().describe("Extra info, e.g. the list of validation problems"),
    requestId: z.string().optional().describe("Same value as the X-Request-Id header"),
  }),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;
export type ApiErrorBody = ApiError["error"];

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

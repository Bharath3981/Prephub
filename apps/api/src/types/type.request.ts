import type { Request } from "express";
import type { z, ZodType, ZodTypeDef } from "zod";

/**
 * A request schema is any Zod schema whose parsed output has { body, params, query }.
 * The third generic is `unknown` for the *input* side, because inputs may omit fields
 * that have defaults (for example `params: z.object({}).default({})`).
 */
export type RequestSchema = ZodType<
  { body: unknown; params: unknown; query: unknown },
  ZodTypeDef,
  unknown
>;

/**
 * Request type derived from a schema, so req.body, req.params and req.query are
 * fully typed inside the handler.
 */
export type ValidatedRequest<S extends RequestSchema, ResBody = unknown> = Request<
  z.infer<S>["params"],
  ResBody,
  z.infer<S>["body"],
  z.infer<S>["query"]
>;

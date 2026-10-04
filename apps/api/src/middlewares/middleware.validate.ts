import type { RequestHandler } from "express";
import type { z, ZodError } from "zod";
import { ValidationError } from "../errors/error.app.js";
import type { RequestSchema } from "../types/type.request.js";

/** Turns Zod's issue list into a flat, readable list: [{ path: "body.name", message }]. */
const formatIssues = (error: ZodError) =>
  error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

/**
 * Validates body, params and query against one schema shaped like
 * { body, params, query }. On failure it forwards a ValidationError (422).
 * On success it replaces req.body/params/query with the parsed values, so the
 * handler receives cleaned data: numbers converted, defaults applied, unknown keys handled.
 */
export const validate =
  <S extends RequestSchema, ResBody = unknown>(
    schema: S,
  ): RequestHandler<z.infer<S>["params"], ResBody, z.infer<S>["body"], z.infer<S>["query"]> =>
  (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      next(new ValidationError("Validation failed", formatIssues(result.error)));
      return;
    }

    req.body = result.data.body;
    req.params = result.data.params;
    req.query = result.data.query;
    next();
  };

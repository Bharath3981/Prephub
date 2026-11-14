import type { RequestHandler } from "express";
import type { ZodError, ZodTypeAny } from "zod";
import type { FieldError } from "../dtos/dto.common.js";
import { ValidationError } from "../errors/error.app.js";

// Turns zod's issues into one short message per field. The VALUES are never copied into a message, so a password
// that fails a rule cannot be echoed back. If a field has several problems, only the first is reported.
export const toFieldErrors = (error: ZodError): FieldError[] => {
  const fields: FieldError[] = [];
  const seen = new Set<string>();
  const add = (field: string, message: string) => {
    if (seen.has(field)) return;
    seen.add(field);
    fields.push({ field, message });
  };

  for (const issue of error.issues) {
    if (issue.code === "unrecognized_keys") {
      for (const key of issue.keys) add(key.slice(0, 64), "Unknown field."); // cut: the key comes from the caller
      continue;
    }
    if (issue.path.length === 0) {
      add("body", "Request body must be a JSON object.");
      continue;
    }
    add(issue.path.join("."), issue.message);
  }
  return fields;
};

// Checks req.body against a schema. On success req.body is REPLACED by the cleaned result (trimmed, lowercased, ...),
// so everything after this works with clean data. On failure it answers 400 with the list of wrong fields.
export const validateBody =
  (schema: ZodTypeAny): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) throw new ValidationError(toFieldErrors(result.error));
    req.body = result.data;
    next();
  };

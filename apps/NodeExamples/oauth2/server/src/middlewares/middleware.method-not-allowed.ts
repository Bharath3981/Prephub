import type { RequestHandler } from "express";
import { MethodNotAllowedError } from "../errors/error.app.js";

// Put it AFTER the real handlers of a path: any other method on that path answers 405 with an Allow header,
// instead of the misleading 404 (the path does exist).
export const methodNotAllowed =
  (allowed: readonly string[]): RequestHandler =>
  () => {
    throw new MethodNotAllowedError(allowed);
  };

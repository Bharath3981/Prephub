import type { Request, RequestHandler } from "express";
import { UnsupportedMediaTypeError } from "../errors/error.app.js";
import { SAFE_METHODS } from "../utils/util.http.js";

// Does the request carry a body? "Content-Length: 0" is an EMPTY body, which is what a client sends when it has nothing to send.
// (req.is() would call that a body, so we decide it ourselves.)
const hasBody = (req: Request): boolean =>
  req.headers["transfer-encoding"] !== undefined || Number(req.headers["content-length"] ?? 0) > 0;

// A request that sends a body must say it is JSON (Content-Type: application/json, a charset after it is fine).
// Anything else answers 415. A request with no body at all passes here: it is then up to the validation to say what is missing.
// Without this check, a body of another type would be ignored without a word and look like an empty request.
export const requireJson: RequestHandler = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method) || !hasBody(req) || req.is("application/json")) {
    next();
    return;
  }
  throw new UnsupportedMediaTypeError();
};

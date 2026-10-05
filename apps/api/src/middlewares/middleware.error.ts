import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiError } from "../dtos/dto.common.js";
import { AppError, NotFoundError } from "../errors/error.app.js";
import { logger } from "../utils/util.logger.js";

/** Runs when no route matched: turns "nothing found" into a normal NotFoundError. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
};

// express.json() throws a SyntaxError (with a `body` property) for malformed JSON.
const isBadJson = (err: unknown): boolean =>
  err instanceof SyntaxError && "body" in err;

// body-parser reports a too-large body with type "entity.too.large".
const isPayloadTooLarge = (err: unknown): boolean =>
  typeof err === "object" && err !== null && (err as { type?: string }).type === "entity.too.large";

/**
 * The single place where every error becomes an HTTP response.
 * Express recognises an error handler by its four parameters.
 */
export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, next) => {
  // If the response already started, we cannot send a new one; let Express close it.
  if (res.headersSent) {
    next(err);
    return;
  }

  let statusCode = 500;
  let code = "INTERNAL_ERROR";
  let message = "Internal server error";
  let details: unknown;

  if (err instanceof AppError) {
    // Operational error: safe to show the client.
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
    details = err.details;
  } else if (isBadJson(err)) {
    statusCode = 400;
    code = "BAD_REQUEST";
    message = "Request body is not valid JSON";
  } else if (isPayloadTooLarge(err)) {
    statusCode = 413;
    code = "PAYLOAD_TOO_LARGE";
    message = "Request body is too large";
  } else {
    // Programmer error: log everything, tell the client nothing.
    logger.error({ err, requestId: req.id }, "Unexpected error");
  }

  const body: ApiError = {
    success: false,
    error: { code, message, details, requestId: String(req.id) },
  };
  res.status(statusCode).json(body);
};

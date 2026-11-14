import type { NextFunction, Request, Response } from "express";
import type { ErrorResponse } from "../dtos/dto.common.js";
import { AppError, ValidationError } from "../errors/error.app.js";

// Any /api route that no router handled.
export const notFoundHandler = (_req: Request, res: Response<ErrorResponse>): void => {
  res.status(404).json({ message: "Route not found" });
};

// What express.json() can fail with, and the right answer for each. It reports them with a `type` property.
const BODY_PARSER_ERRORS: Record<string, { status: number; message: string }> = {
  "entity.parse.failed": { status: 400, message: "Invalid JSON" },
  "entity.too.large": { status: 413, message: "Request body is too large." },
  "charset.unsupported": { status: 415, message: "Unsupported charset." },
  "encoding.unsupported": { status: 415, message: "Unsupported content encoding." },
  "request.aborted": { status: 400, message: "The request was aborted." },
  "request.size.invalid": { status: 400, message: "Invalid request body." },
};

const bodyParserErrorType = (error: unknown): string | undefined =>
  typeof error === "object" && error !== null && "type" in error && typeof error.type === "string" ? error.type : undefined;

// The one place that turns an error into an HTTP answer. Express recognises it by its four parameters.
export const errorHandler = (error: unknown, _req: Request, res: Response<ErrorResponse>, next: NextFunction): void => {
  if (res.headersSent) {
    next(error); // too late to change the status: let Express close the connection
    return;
  }

  // an error that was thrown on purpose: its message is meant for the caller
  if (error instanceof AppError) {
    res.set(error.headers);
    res.status(error.status).json(error instanceof ValidationError ? { message: error.message, errors: error.fields } : { message: error.message });
    return;
  }

  // the body parser could not read the body (invalid JSON, too large, a charset we do not support)
  const known = BODY_PARSER_ERRORS[bodyParserErrorType(error) ?? ""];
  if (known) {
    res.status(known.status).json({ message: known.message });
    return;
  }

  // anything else is unexpected (a database error, a bug): log the details, tell the client nothing
  console.error(error);
  res.status(500).json({ message: "Something went wrong." });
};

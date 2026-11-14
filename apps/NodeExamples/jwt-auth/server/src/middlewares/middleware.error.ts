import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/error.app.js";
import type { MessageResponse } from "../dtos/dto.common.js";

// Any /api route that no router handled.
export const notFoundHandler = (_req: Request, res: Response<MessageResponse>): void => {
  res.status(404).json({ message: "Route not found" });
};

// The one place that turns an error into an HTTP answer. Express recognises it by its four parameters.
export const errorHandler = (error: unknown, _req: Request, res: Response<MessageResponse>, _next: NextFunction): void => {
  // an error a service threw on purpose: its message is meant for the caller
  if (error instanceof AppError) {
    res.status(error.status).json({ message: error.message });
    return;
  }

  // express.json() could not read the body (for example invalid JSON)
  if (typeof error === "object" && error !== null && "type" in error && error.type === "entity.parse.failed") {
    res.status(400).json({ message: "Invalid JSON" });
    return;
  }

  // anything else is unexpected (a database error, a bug): log the details, tell the client nothing
  console.error(error);
  res.status(500).json({ message: "Something went wrong." });
};

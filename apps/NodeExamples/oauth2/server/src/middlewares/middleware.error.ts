import type { NextFunction, Request, Response } from "express";
import type { ErrorResponse } from "../dtos/dto.common.js";
import { AppError, NotFoundError } from "../errors/error.app.js";

// An /api path that no route handled.
export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError("Not found."));
}

// Every error ends up here (it must be registered last). A known AppError keeps its status and message;
// anything else is a bug: log it, and tell the caller nothing about it.
// The four parameters are what tells Express this is an error handler.
export function errorHandler(error: unknown, _req: Request, res: Response<ErrorResponse>, _next: NextFunction): void {
  if (error instanceof AppError) {
    res.set(error.headers).status(error.status).json({ message: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ message: "Something went wrong." });
}

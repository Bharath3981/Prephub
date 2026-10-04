import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

/**
 * Gives every request a unique id and returns it in the X-Request-Id header.
 * The id is included in error responses and logs so a single request can be traced.
 */
export const requestId = (req: Request, res: Response, next: NextFunction) => {
  req.id = randomUUID();
  res.setHeader("X-Request-Id", req.id);
  next();
};

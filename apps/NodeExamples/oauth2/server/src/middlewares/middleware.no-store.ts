import type { NextFunction, Request, Response } from "express";

// Answers of this API are never cached by the browser or a proxy.
export function noStore(_req: Request, res: Response, next: NextFunction): void {
  res.set("Cache-Control", "no-store");
  next();
}

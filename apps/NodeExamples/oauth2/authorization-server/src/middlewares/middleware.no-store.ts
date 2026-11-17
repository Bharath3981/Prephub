import type { NextFunction, Request, Response } from "express";

// Nothing this server sends may be cached: tokens, codes and login pages are all one-time or personal.
export function noStore(_req: Request, res: Response, next: NextFunction): void {
  res.set("Cache-Control", "no-store");
  next();
}

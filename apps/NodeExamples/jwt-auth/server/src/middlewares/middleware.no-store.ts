import type { RequestHandler } from "express";

// Every /api answer may contain private data (or, later, tokens), so no browser or proxy may keep a copy of it.
export const noStore: RequestHandler = (_req, res, next) => {
  res.set({ "Cache-Control": "no-store", Pragma: "no-cache" });
  next();
};

// A controller reads the request, calls the service, and sends the answer. No business rules, no storage.
// (The health check is so small that it needs no service.)
import type { Request, Response } from "express";
import type { HealthResponse } from "../dtos/dto.common.js";

// GET /health
export function check(_req: Request, res: Response<HealthResponse>): void {
  res.json({ status: "ok", service: "oauth2-authorization-server" });
}

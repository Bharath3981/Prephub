import type { Request } from "express";
import type { RequestContext } from "../services/service.audit.js";

/**
 * Collects who and where from the Express request, for the audit log and sessions.
 * It only needs three fields, so it accepts any request regardless of its typed
 * params, query and body.
 */
export const requestContext = (req: Pick<Request, "ip" | "get" | "id">): RequestContext => ({
  ip: req.ip,
  userAgent: req.get("user-agent"),
  requestId: String(req.id),
});

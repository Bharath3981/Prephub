import type { AuditOutcome, Prisma } from "@prisma/client";
import * as auditRepo from "../repos/repo.audit.js";
import { logger } from "../utils/util.logger.js";

/** Who and where a request came from; built by the controller from the Express request. */
export interface RequestContext {
  ip?: string;
  userAgent?: string;
  requestId?: string;
}

interface AuditEvent {
  action: string;
  outcome?: AuditOutcome;
  actor?: { id: string; email: string; role: string };
  entityType?: string;
  entityId?: string;
  before?: Prisma.InputJsonValue;
  after?: Prisma.InputJsonValue;
  context: RequestContext;
}

/**
 * Records an audit event. It never throws: a failure to write the audit row is logged but
 * must not break the user's action. (A later step moves this behind a queue.)
 */
export const record = async (event: AuditEvent): Promise<void> => {
  try {
    await auditRepo.createAuditLog({
      action: event.action,
      outcome: event.outcome ?? "SUCCESS",
      actorId: event.actor?.id,
      actorEmail: event.actor?.email,
      actorRole: event.actor?.role,
      entityType: event.entityType,
      entityId: event.entityId,
      before: event.before,
      after: event.after,
      ip: event.context.ip,
      userAgent: event.context.userAgent,
      requestId: event.context.requestId,
    });
  } catch (err) {
    logger.error({ err, action: event.action }, "Failed to write audit log");
  }
};

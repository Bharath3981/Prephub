import type { Prisma } from "@prisma/client";
import type { AuditLogDetail, AuditLogItem } from "../dtos/dto.audit.management.js";
import type { AuditLogEntity } from "../repos/repo.audit.js";

export const toAuditLogItem = (log: AuditLogEntity): AuditLogItem => ({
  id: log.id,
  createdAt: log.createdAt.toISOString(),
  action: log.action,
  outcome: log.outcome,
  actor: log.actorId ? { id: log.actorId, email: log.actorEmail, role: log.actorRole } : null,
  entityType: log.entityType,
  entityId: log.entityId,
  ip: log.ip,
  userAgent: log.userAgent,
  requestId: log.requestId,
});

export const toAuditLogDetail = (log: AuditLogEntity): AuditLogDetail => ({
  ...toAuditLogItem(log),
  before: (log.before as Prisma.JsonObject | null) ?? null,
  after: (log.after as Prisma.JsonObject | null) ?? null,
});

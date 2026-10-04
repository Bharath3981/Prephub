import type { ListAuditLogsRequest } from "../dtos/dto.audit.management.js";
import { NotFoundError, ValidationError } from "../errors/error.app.js";
import * as auditRepo from "../repos/repo.audit.js";
import type { AuditLogEntity } from "../repos/repo.audit.js";
import { decodeCursor, encodeCursor } from "../utils/util.cursor.js";

/** Reading the audit log (writing it is service.audit.ts). The log itself is append-only. */
export const list = async (
  query: ListAuditLogsRequest["query"],
): Promise<{ rows: AuditLogEntity[]; nextCursor: string | null; hasMore: boolean }> => {
  const { limit, cursor, ...filter } = query;

  const after = cursor ? decodeCursor(cursor) : null;
  if (cursor && !after) {
    throw new ValidationError("Validation failed", [{ path: "query.cursor", message: "is not a valid cursor" }]);
  }

  const fetched = await auditRepo.list(filter, after, limit);
  const hasMore = fetched.length > limit;
  const rows = fetched.slice(0, limit);
  const last = rows[rows.length - 1];
  return { rows, hasMore, nextCursor: hasMore && last ? encodeCursor({ createdAt: last.createdAt, id: last.id }) : null };
};

export const get = async (id: string): Promise<AuditLogEntity> => {
  const log = await auditRepo.findById(id);
  if (!log) throw new NotFoundError("Audit log entry not found");
  return log;
};

export const listActions = () => auditRepo.listActions();

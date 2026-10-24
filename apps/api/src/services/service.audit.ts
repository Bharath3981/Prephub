import type { AuditOutcome, Prisma } from "@prisma/client";
import * as auditRepo from "../repos/repo.audit.js";
import type { Db } from "../repos/repo.transaction.js";
import type { AuthContext } from "../types/type.auth.js";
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

const toRow = (event: AuditEvent) => ({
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

/**
 * Records an audit event. It never throws: a failure to write the audit row is logged but
 * must not break the user's action. (A later step moves this behind a queue.)
 */
export const record = async (event: AuditEvent): Promise<void> => {
  try {
    await auditRepo.createAuditLog(toRow(event));
  } catch (err) {
    logger.error({ err, action: event.action }, "Failed to write audit log");
  }
};

/**
 * Writes the audit row with the GIVEN client, so inside a transaction it commits or rolls back
 * together with the change it describes. Unlike `record`, it DOES throw: swallowing an error
 * inside a transaction would not help (the database has already marked it failed).
 */
export const recordIn = async (db: Db, event: AuditEvent): Promise<void> => {
  await auditRepo.createAuditLog(toRow(event), db);
};

/**
 * What `withAudit` records about one create, update or delete.
 * A = the function's own arguments (without the trailing auth and context), R = its result.
 */
export interface AuditSpec<A extends unknown[], R> {
  action: string;
  entityType: string;
  entityId: (args: A, result: R) => string;
  /** Old values. Only for deletes: read inside the same transaction, before the function runs. */
  before?: (db: Db, args: A) => Promise<Prisma.InputJsonValue | undefined>;
  /** New values: the request payload or the saved row. Never log secrets. */
  after?: (args: A, result: R) => Prisma.InputJsonValue | undefined;
}

/**
 * A decorator: wraps a create / update / delete function and writes its audit record with the
 * same database client, so both succeed or both roll back. The wrapped function must have the
 * shape (db, ...its own arguments, auth, context). Use it inside `withTransaction`, which
 * supplies `db`:
 *
 *   export const remove = withTransaction(withAudit(removeCategory, { action: "category.deleted", ... }));
 */
export const withAudit =
  <A extends unknown[], R>(
    fn: (db: Db, ...args: [...A, AuthContext, RequestContext]) => Promise<R>,
    spec: AuditSpec<A, R>,
  ) =>
  async (db: Db, ...all: [...A, AuthContext, RequestContext]): Promise<R> => {
    const context = all[all.length - 1] as RequestContext;
    const auth = all[all.length - 2] as AuthContext;
    const args = all.slice(0, -2) as unknown as A;

    const before = await spec.before?.(db, args);
    const result = await fn(db, ...all);
    await recordIn(db, {
      action: spec.action,
      actor: { id: auth.userId, email: auth.email, role: auth.role },
      entityType: spec.entityType,
      entityId: spec.entityId(args, result),
      before,
      after: spec.after?.(args, result),
      context,
    });
    return result;
  };

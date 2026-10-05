import { z } from "zod";

const emptyObject = z.object({}).default({});
const idParams = z.object({ id: z.string().uuid() });

export const AuditLogItemSchema = z.object({
  id: z.string().uuid(),
  createdAt: z.string().describe("ISO 8601"),
  action: z.string().describe('"<entity>.<verb>", for example entry.updated'),
  outcome: z.enum(["SUCCESS", "FAILURE"]),
  actor: z.object({ id: z.string(), email: z.string().nullable(), role: z.string().nullable() }).nullable(),
  entityType: z.string().nullable(),
  entityId: z.string().nullable(),
  ip: z.string().nullable(),
  userAgent: z.string().nullable(),
  requestId: z.string().nullable(),
});
export type AuditLogItem = z.infer<typeof AuditLogItemSchema>;

export const AuditLogDetailSchema = AuditLogItemSchema.extend({
  before: z.record(z.unknown()).nullable().describe("Only the fields that changed"),
  after: z.record(z.unknown()).nullable(),
});
export type AuditLogDetail = z.infer<typeof AuditLogDetailSchema>;

export const AuditLogListResponseSchema = z.object({ logs: z.array(AuditLogItemSchema) });
export type AuditLogListResponse = z.infer<typeof AuditLogListResponseSchema>;
export const AuditLogResponseSchema = z.object({ log: AuditLogDetailSchema });
export type AuditLogResponse = z.infer<typeof AuditLogResponseSchema>;

export const ListAuditLogsRequestSchema = z.object({
  body: emptyObject,
  params: emptyObject,
  query: z.object({
    limit: z.coerce.number().int().min(1).max(100).default(50),
    cursor: z.string().min(1).max(200).optional().describe("From the previous page's meta.nextCursor"),
    action: z.string().trim().min(1).max(80).optional().describe("Exact action, for example user.disabled"),
    actionPrefix: z.string().trim().min(1).max(40).optional().describe("For example entry. for every entry action"),
    actor: z.string().trim().min(1).max(100).optional().describe("Part of the actor's email"),
    entityType: z.string().trim().min(1).max(40).optional(),
    entityId: z.string().trim().min(1).max(64).optional(),
    outcome: z.enum(["SUCCESS", "FAILURE"]).optional(),
    requestId: z.string().trim().min(1).max(64).optional(),
    from: z.coerce.date().optional().describe("Newest-first list: only events at or after this time"),
    to: z.coerce.date().optional().describe("Only events before this time"),
  }),
});
export type ListAuditLogsRequest = z.infer<typeof ListAuditLogsRequestSchema>;

export const GetAuditLogRequestSchema = z.object({ body: emptyObject, params: idParams, query: emptyObject });

export const AuditActionsResponseSchema = z.object({
  actions: z.array(z.object({ action: z.string(), count: z.number().int() })),
});
export type AuditActionsResponse = z.infer<typeof AuditActionsResponseSchema>;
export const ListAuditActionsRequestSchema = z.object({ body: emptyObject, params: emptyObject, query: emptyObject });

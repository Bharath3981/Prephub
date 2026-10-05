import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  AuditActionsResponse,
  AuditLogListResponse,
  AuditLogResponse,
  GetAuditLogRequestSchema,
  ListAuditActionsRequestSchema,
  ListAuditLogsRequestSchema,
} from "../dtos/dto.audit.management.js";
import { toAuditLogDetail, toAuditLogItem } from "../mappers/mapper.audit.management.js";
import * as auditLogService from "../services/service.audit-log.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";

type Reply<T> = Response<ApiSuccess<T>>;

export const list = asyncHandler(
  async (
    req: ValidatedRequest<typeof ListAuditLogsRequestSchema, ApiSuccess<AuditLogListResponse>>,
    res: Reply<AuditLogListResponse>,
  ) => {
    const { rows, hasMore, nextCursor } = await auditLogService.list(req.query);
    res.json({
      success: true,
      data: { logs: rows.map(toAuditLogItem) },
      meta: { limit: req.query.limit, hasMore, nextCursor },
    });
  },
);

export const get = asyncHandler(
  async (req: ValidatedRequest<typeof GetAuditLogRequestSchema, ApiSuccess<AuditLogResponse>>, res: Reply<AuditLogResponse>) => {
    res.json({ success: true, data: { log: toAuditLogDetail(await auditLogService.get(req.params.id)) } });
  },
);

export const listActions = asyncHandler(
  async (
    _req: ValidatedRequest<typeof ListAuditActionsRequestSchema, ApiSuccess<AuditActionsResponse>>,
    res: Reply<AuditActionsResponse>,
  ) => {
    res.json({ success: true, data: { actions: await auditLogService.listActions() } });
  },
);

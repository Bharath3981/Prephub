import { Router } from "express";
import * as controller from "../controllers/controller.audit.management.js";
import {
  GetAuditLogRequestSchema,
  ListAuditActionsRequestSchema,
  ListAuditLogsRequestSchema,
} from "../dtos/dto.audit.management.js";
import { authorize, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const auditManagementRouter = Router();

const base = "/api/v1/management/audit-logs";

auditManagementRouter.use(base, protect);

// Read-only: nothing here can change the log. Needs `audit.view` (the log holds IPs and emails).
auditManagementRouter.get(base, authorize("audit.view"), validate(ListAuditLogsRequestSchema), controller.list);
auditManagementRouter.get(`${base}/actions`, authorize("audit.view"), validate(ListAuditActionsRequestSchema), controller.listActions);
auditManagementRouter.get(`${base}/:id`, authorize("audit.view"), validate(GetAuditLogRequestSchema), controller.get);

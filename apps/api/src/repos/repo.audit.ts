import type { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";

export const createAuditLog = (data: Prisma.AuditLogCreateInput) =>
  prisma.auditLog.create({ data });

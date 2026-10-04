import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  CreateRoleRequestSchema,
  DeleteRoleRequestSchema,
  DeleteRoleResponse,
  GetRoleRequestSchema,
  ListPermissionsRequestSchema,
  ListRolesRequestSchema,
  PermissionListResponse,
  RoleListResponse,
  RoleResponse,
  UpdateRoleRequestSchema,
} from "../dtos/dto.role.management.js";
import { toRoleManagement } from "../mappers/mapper.role.js";
import * as roleService from "../services/service.role.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { authOf } from "../utils/util.request-auth.js";
import { requestContext } from "../utils/util.request-context.js";

type Reply<T> = Response<ApiSuccess<T>>;

export const listPermissions = asyncHandler(
  async (
    _req: ValidatedRequest<typeof ListPermissionsRequestSchema, ApiSuccess<PermissionListResponse>>,
    res: Reply<PermissionListResponse>,
  ) => {
    const permissions = await roleService.listPermissions();
    res.json({ success: true, data: { permissions: permissions.map((p) => ({ key: p.key, description: p.description })) } });
  },
);

export const list = asyncHandler(
  async (_req: ValidatedRequest<typeof ListRolesRequestSchema, ApiSuccess<RoleListResponse>>, res: Reply<RoleListResponse>) => {
    res.json({ success: true, data: { roles: (await roleService.list()).map(toRoleManagement) } });
  },
);

export const get = asyncHandler(
  async (req: ValidatedRequest<typeof GetRoleRequestSchema, ApiSuccess<RoleResponse>>, res: Reply<RoleResponse>) => {
    res.json({ success: true, data: { role: toRoleManagement(await roleService.get(req.params.id)) } });
  },
);

export const create = asyncHandler(
  async (req: ValidatedRequest<typeof CreateRoleRequestSchema, ApiSuccess<RoleResponse>>, res: Reply<RoleResponse>) => {
    const role = await roleService.create(req.body, authOf(req), requestContext(req));
    res.status(201).json({ success: true, data: { role: toRoleManagement(role) } });
  },
);

export const update = asyncHandler(
  async (req: ValidatedRequest<typeof UpdateRoleRequestSchema, ApiSuccess<RoleResponse>>, res: Reply<RoleResponse>) => {
    const role = await roleService.update(req.params.id, req.body, authOf(req), requestContext(req));
    res.json({ success: true, data: { role: toRoleManagement(role) } });
  },
);

export const remove = asyncHandler(
  async (req: ValidatedRequest<typeof DeleteRoleRequestSchema, ApiSuccess<DeleteRoleResponse>>, res: Reply<DeleteRoleResponse>) => {
    res.json({ success: true, data: await roleService.remove(req.params.id, authOf(req), requestContext(req)) });
  },
);

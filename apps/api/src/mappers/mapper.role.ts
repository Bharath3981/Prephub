import type { RoleManagementResponse } from "../dtos/dto.role.management.js";
import type { RoleEntity } from "../repos/repo.role.js";

export const toRoleManagement = (role: RoleEntity): RoleManagementResponse => ({
  id: role.id,
  name: role.name,
  description: role.description,
  isSystem: role.isSystem,
  permissions: role.permissions.map((p) => p.key),
  userCount: role._count.users,
  createdAt: role.createdAt.toISOString(),
  updatedAt: role.updatedAt.toISOString(),
});

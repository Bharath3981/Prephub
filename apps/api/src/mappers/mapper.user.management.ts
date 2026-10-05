import type { UserManagementResponse } from "../dtos/dto.user.management.js";
import type { UserAdminEntity } from "../repos/repo.user-admin.js";

export const toUserManagement = (user: UserAdminEntity): UserManagementResponse => ({
  id: user.id,
  email: user.email,
  name: user.name,
  status: user.status,
  role: { id: user.role.id, name: user.role.name },
  lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
  activeSessions: user._count.sessions,
  createdAt: user.createdAt.toISOString(),
});

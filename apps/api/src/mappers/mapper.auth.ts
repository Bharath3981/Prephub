import { expandPermissions } from "../config/permissions.js";
import type { AuthUser } from "../dtos/dto.auth.js";
import type { UserWithRole } from "../repos/repo.user.js";

/** Picks only the fields the client may see. The password hash never leaves the server. */
export const toAuthUser = (user: UserWithRole): AuthUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role.name,
  permissions: expandPermissions(user.role.permissions.map((p) => p.key)),
});

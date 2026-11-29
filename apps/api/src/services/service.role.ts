import { SIGNUP_ROLE } from "../config/permissions.js";
import type { CreateRoleRequest, UpdateRoleRequest } from "../dtos/dto.role.management.js";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as roleRepo from "../repos/repo.role.js";
import type { RoleEntity } from "../repos/repo.role.js";
import type { AuthContext } from "../types/type.auth.js";
import { actorOf } from "../utils/util.actor.js";
import { changedFields } from "../utils/util.diff.js";
import { missingFrom } from "../utils/util.permissions.js";
import * as auditService from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

const keysOf = (role: RoleEntity) => role.permissions.map((p) => p.key);

const snapshot = (role: RoleEntity) => ({
  description: role.description,
  permissions: keysOf(role).join(","),
});

/** Permission keys must exist; the list of valid ones is defined in code and seeded into the table. */
const assertKnownPermissions = async (keys: string[]) => {
  const known = new Set(await roleRepo.existingPermissionKeys(keys));
  const unknown = keys.filter((key) => !known.has(key));
  if (unknown.length > 0) {
    throw new ValidationError("Validation failed", [
      { path: "body.permissionKeys", message: `unknown permission(s): ${unknown.join(", ")}` },
    ]);
  }
};

/** Same escalation rule as for users: you can only hand out permissions you hold yourself. */
const assertCanGrant = (auth: AuthContext, keys: string[]) => {
  const missing = missingFrom(auth.permissions, keys);
  if (missing.length > 0) {
    throw new ForbiddenError(`You cannot grant permissions you do not hold: ${missing.join(", ")}`);
  }
};

export const list = () => roleRepo.list();
export const listPermissions = () => roleRepo.listPermissions();

export const get = async (id: string): Promise<RoleEntity> => {
  const role = await roleRepo.findById(id);
  if (!role) throw new NotFoundError("Role not found");
  return role;
};

export const create = async (
  input: CreateRoleRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<RoleEntity> => {
  await assertKnownPermissions(input.permissionKeys);
  assertCanGrant(auth, input.permissionKeys);

  const role = await roleRepo.create(input.name, input.description ?? null, input.permissionKeys);
  await auditService.record({
    action: "role.created",
    actor: actorOf(auth),
    entityType: "Role",
    entityId: role.id,
    after: { name: role.name, ...snapshot(role) },
    context,
  });
  return role;
};

export const update = async (
  id: string,
  patch: UpdateRoleRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<RoleEntity> => {
  const current = await get(id);

  if (patch.permissionKeys) {
    await assertKnownPermissions(patch.permissionKeys);
    const now = new Set(keysOf(current));
    const added = patch.permissionKeys.filter((key) => !now.has(key));
    const removed = keysOf(current).filter((key) => !patch.permissionKeys?.includes(key));

    if (current.name === SIGNUP_ROLE && added.length > 0) {
      throw new ConflictError(`${SIGNUP_ROLE} is given to anyone who signs up, so it cannot get more permissions`);
    }
    assertCanGrant(auth, added); // adding is handing out; removing is always fine
    if (current.isSystem && removed.length > 0) {
      throw new ConflictError(`Built-in roles cannot lose permissions (would remove: ${removed.join(", ")})`);
    }
  }

  const updated = await roleRepo.update(id, { description: patch.description }, patch.permissionKeys);
  const diff = changedFields(snapshot(current), snapshot(updated));
  if (Object.keys(diff.after).length > 0) {
    await auditService.record({
      action: "role.updated",
      actor: actorOf(auth),
      entityType: "Role",
      entityId: id,
      before: { name: current.name, ...diff.before },
      after: diff.after,
      context,
    });
  }
  return updated;
};

export const remove = async (id: string, auth: AuthContext, context: RequestContext): Promise<{ id: string }> => {
  const role = await get(id);
  if (role.isSystem) throw new ConflictError("Built-in roles cannot be deleted");
  if (role._count.users > 0) {
    throw new ConflictError(`Role is assigned to ${role._count.users} user(s). Move them to another role first.`);
  }

  await roleRepo.remove(id);
  await auditService.record({
    action: "role.deleted",
    actor: actorOf(auth),
    entityType: "Role",
    entityId: id,
    before: { name: role.name, ...snapshot(role) },
    context,
  });
  return { id };
};

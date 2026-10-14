import { randomBytes } from "node:crypto";
import { env } from "../config/env.js";
import bcrypt from "bcryptjs";
import { queue } from "../adapters/adapter.queue.js";
import type { CreateUserRequest, ListUsersRequest, UpdateUserRequest } from "../dtos/dto.user.management.js";
import { ForbiddenError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as passwordResetRepo from "../repos/repo.password-reset.js";
import * as roleRepo from "../repos/repo.role.js";
import * as userAdminRepo from "../repos/repo.user-admin.js";
import type { UserAdminEntity } from "../repos/repo.user-admin.js";
import type { AuthContext } from "../types/type.auth.js";
import { actorOf } from "../utils/util.actor.js";
import { changedFields } from "../utils/util.diff.js";
import { buildInviteLink, INVITE_TTL_MINUTES } from "../utils/util.invite.js";
import { missingFrom } from "../utils/util.permissions.js";
import { generateRefreshToken, hashToken } from "../utils/util.tokens.js";
import * as auditService from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

const BCRYPT_COST = 12;

const permissionsOf = (user: UserAdminEntity) => user.role.permissions.map((p) => p.key);

const snapshot = (u: UserAdminEntity) => ({ name: u.name, role: u.role.name, status: u.status });

/** You can only act on someone whose permissions are all ones you hold (no acting "upwards"). */
const assertOutranks = (auth: AuthContext, target: UserAdminEntity) => {
  if (missingFrom(auth.permissions, permissionsOf(target)).length > 0) {
    throw new ForbiddenError("You cannot manage a user who has more permissions than you");
  }
};

const assertNotSelf = (auth: AuthContext, target: UserAdminEntity, action: string) => {
  if (target.id === auth.userId) throw new ForbiddenError(`You cannot ${action} your own account`);
};

/** The privilege-escalation guard: you cannot hand out a role that has permissions you lack. */
const assertCanAssign = async (auth: AuthContext, roleId: string) => {
  const role = await roleRepo.findById(roleId);
  if (!role) throw new ValidationError("Validation failed", [{ path: "body.roleId", message: "unknown role" }]);
  const missing = missingFrom(auth.permissions, role.permissions.map((p) => p.key));
  if (missing.length > 0) {
    throw new ForbiddenError(`You cannot assign a role with permissions you do not hold: ${missing.join(", ")}`);
  }
  return role;
};

export const list = (query: ListUsersRequest["query"]) => userAdminRepo.list(query);

export const get = async (id: string): Promise<UserAdminEntity> => {
  const user = await userAdminRepo.findById(id);
  if (!user) throw new NotFoundError("User not found");
  return user;
};

/**
 * Creates the account with a random password nobody knows, issues a one-use invite link and queues the
 * invitation email with that same link. The admin never sees or sets a password.
 *
 * While no real email provider exists (EMAIL_PROVIDER=log) the link is also returned, so the admin can copy
 * it from the screen instead of digging it out of the server log. That adds no exposure: in that mode the
 * link is written to the log anyway. With a real provider it is only emailed and `inviteLink` is null.
 */
export const create = async (
  input: CreateUserRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<{ user: UserAdminEntity; inviteLink: string | null }> => {
  const role = await assertCanAssign(auth, input.roleId);
  const user = await userAdminRepo.create({
    email: input.email,
    name: input.name,
    roleId: input.roleId,
    passwordHash: await bcrypt.hash(randomBytes(32).toString("hex"), BCRYPT_COST),
  });

  await auditService.record({
    action: "user.created",
    actor: actorOf(auth),
    entityType: "User",
    entityId: user.id,
    after: { email: user.email, name: user.name, role: role.name, inviteLinkShown: env.EMAIL_PROVIDER === "log" },
    context,
  });

  const token = generateRefreshToken();
  await passwordResetRepo.replaceToken(user.id, hashToken(token), new Date(Date.now() + INVITE_TTL_MINUTES * 60_000));
  const inviteLink = buildInviteLink(token);
  await queue.enqueue("password-reset.requested", { email: user.email, context, invite: true, inviteLink });
  return { user, inviteLink: env.EMAIL_PROVIDER === "log" ? inviteLink : null };
};

export const update = async (
  id: string,
  patch: UpdateUserRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<UserAdminEntity> => {
  const current = await get(id);
  assertOutranks(auth, current);
  if (patch.roleId && patch.roleId !== current.role.id) {
    assertNotSelf(auth, current, "change the role of");
    await assertCanAssign(auth, patch.roleId);
  }

  const updated = await userAdminRepo.updateProfile(id, patch);
  const diff = changedFields(snapshot(current), snapshot(updated));
  if (Object.keys(diff.after).length > 0) {
    await auditService.record({
      action: "user.updated",
      actor: actorOf(auth),
      entityType: "User",
      entityId: id,
      before: diff.before,
      after: diff.after,
      context,
    });
  }
  return updated;
};

export const disable = async (id: string, auth: AuthContext, context: RequestContext): Promise<UserAdminEntity> => {
  const current = await get(id);
  assertNotSelf(auth, current, "disable");
  assertOutranks(auth, current);
  if (current.status === "DISABLED") return current;

  const updated = await userAdminRepo.disable(id); // also ends every session, in one transaction
  await auditService.record({
    action: "user.disabled",
    actor: actorOf(auth),
    entityType: "User",
    entityId: id,
    before: { status: "ACTIVE" },
    after: { status: "DISABLED", sessionsEnded: current._count.sessions },
    context,
  });
  return updated;
};

export const enable = async (id: string, auth: AuthContext, context: RequestContext): Promise<UserAdminEntity> => {
  const current = await get(id);
  assertOutranks(auth, current);
  if (current.status === "ACTIVE") return current;

  const updated = await userAdminRepo.enable(id);
  await auditService.record({
    action: "user.enabled",
    actor: actorOf(auth),
    entityType: "User",
    entityId: id,
    before: { status: "DISABLED" },
    after: { status: "ACTIVE" },
    context,
  });
  return updated;
};

/** "Log this user out everywhere": ends every session at once. Allowed on yourself too. */
export const revokeSessions = async (
  id: string,
  auth: AuthContext,
  context: RequestContext,
): Promise<{ revoked: number }> => {
  const target = await get(id);
  if (target.id !== auth.userId) assertOutranks(auth, target);

  const revoked = await userAdminRepo.revokeAllSessions(id);
  await auditService.record({
    action: "user.sessions_revoked",
    actor: actorOf(auth),
    entityType: "User",
    entityId: id,
    after: { revoked },
    context,
  });
  return { revoked };
};

import { randomBytes } from "node:crypto";
import { env } from "../config/env.js";
import bcrypt from "bcryptjs";
import { queue } from "../adapters/adapter.queue.js";
import type { CreateUserRequest, ListUsersRequest, UpdateUserRequest } from "../dtos/dto.user.management.js";
import { AppError, ForbiddenError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as roleRepo from "../repos/repo.role.js";
import * as userAdminRepo from "../repos/repo.user-admin.js";
import type { UserAdminEntity } from "../repos/repo.user-admin.js";
import { withTransaction } from "../repos/repo.transaction.js";
import type { Db } from "../repos/repo.transaction.js";
import type { AuthContext } from "../types/type.auth.js";
import { actorOf } from "../utils/util.actor.js";
import { INVITE_TTL_MINUTES } from "../utils/util.invite.js";
import { missingFrom } from "../utils/util.permissions.js";
import * as auditService from "./service.audit.js";
import { withAudit } from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";
import { issueLink } from "./service.password.js";

const BCRYPT_COST = 12;

/**
 * Invite and reset links are always returned to the admin who created them (owner's decision), as well as emailed.
 * Trade-off: whoever sees a link can set that user's password, so the admin becomes a second channel for the
 * secret. Mitigations: only `user.manage` holders, never on yourself or someone with more permissions, one use,
 * short expiry, `no-store` responses, and the audit log records who issued it (never the link itself).
 */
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

export const get = async (id: string, db?: Db): Promise<UserAdminEntity> => {
  const user = await userAdminRepo.findById(id, db);
  if (!user) throw new NotFoundError("User not found");
  return user;
};

/**
 * Creates the account with a random password nobody knows, issues a one-use invite link and queues the
 * invitation email with that same link. The admin never sets a password; the link is also
 * returned so the admin can copy it from the screen.
 */
// create, update and disable: the database part is plain business logic that takes a client first.
// `withAudit` adds the audit record, and `withTransaction` makes the change and its audit record
// one transaction (both are saved, or neither). The invite email stays OUTSIDE the transaction:
// it is only sent after the user and the audit record are safely saved.

const createUserRecord = async (
  db: Db,
  input: CreateUserRequest["body"],
  passwordHash: string,
  auth: AuthContext,
  _context: RequestContext,
): Promise<UserAdminEntity> => {
  await assertCanAssign(auth, input.roleId);
  return userAdminRepo.create({ email: input.email, name: input.name, roleId: input.roleId, passwordHash }, db);
};

const createUserAudited = withTransaction(
  withAudit(createUserRecord, {
    action: "user.created",
    entityType: "User",
    entityId: (_args, user) => user.id,
    after: (_args, user) => ({
      email: user.email,
      name: user.name,
      role: user.role.name,
    }),
  }),
);

export const create = async (
  input: CreateUserRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<{ user: UserAdminEntity; inviteLink: string }> => {
  // Hashing is slow on purpose, so it is done before the transaction opens.
  const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), BCRYPT_COST);
  const user = await createUserAudited(input, passwordHash, auth, context);

  const inviteLink = await issueLink(user.id, INVITE_TTL_MINUTES);
  await queue.enqueue("password-reset.requested", { email: user.email, context, invite: true, link: inviteLink, byAdmin: true });
  return { user, inviteLink };
};

/**
 * "Send password reset": the admin starts a reset for someone else (for example they forgot their password
 * and email is not set up). Same safety rules as the other actions: not on yourself (use "change password"),
 * not on someone with more permissions. The current password keeps working until the link is used; using it
 * ends every session of that user (see repo.password-reset consumeAndSetPassword).
 */
export const sendPasswordReset = async (
  id: string,
  auth: AuthContext,
  context: RequestContext,
): Promise<{ resetLink: string; expiresInMinutes: number }> => {
  const target = await get(id);
  assertNotSelf(auth, target, "send a password reset to");
  assertOutranks(auth, target);
  if (target.status !== "ACTIVE") {
    throw new AppError(409, "USER_DISABLED", "Enable the account before sending a password reset");
  }

  const expiresInMinutes = env.PASSWORD_RESET_TTL_MINUTES;
  const link = await issueLink(id, expiresInMinutes);
  await auditService.record({
    action: "user.password_reset_issued",
    actor: actorOf(auth),
    entityType: "User",
    entityId: id,
    after: { expiresInMinutes }, // never the link or token itself
    context,
  });
  await queue.enqueue("password-reset.requested", { email: target.email, context, link, byAdmin: true });
  return { resetLink: link, expiresInMinutes };
};

const updateUser = async (
  db: Db,
  id: string,
  patch: UpdateUserRequest["body"],
  auth: AuthContext,
  _context: RequestContext,
): Promise<UserAdminEntity> => {
  const current = await get(id, db);
  assertOutranks(auth, current);
  if (patch.roleId && patch.roleId !== current.role.id) {
    assertNotSelf(auth, current, "change the role of");
    await assertCanAssign(auth, patch.roleId);
  }
  return userAdminRepo.updateProfile(id, patch, db);
};

export const update = withTransaction(
  withAudit(updateUser, {
    action: "user.updated",
    entityType: "User",
    entityId: ([id]) => id,
    after: ([, patch]) => patch, // what the admin asked to change
  }),
);

const disableUser = async (
  db: Db,
  id: string,
  auth: AuthContext,
  _context: RequestContext,
): Promise<UserAdminEntity> => {
  const current = await get(id, db);
  assertNotSelf(auth, current, "disable");
  assertOutranks(auth, current);
  if (current.status === "DISABLED") return current;
  return userAdminRepo.disable(id, db); // also ends every session, in the same transaction
};

export const disable = withTransaction(
  withAudit(disableUser, {
    action: "user.disabled",
    entityType: "User",
    entityId: ([id]) => id,
    // The row stays (it is only disabled), so this is the "delete" of users: keep what it was.
    before: async (db, [id]) => {
      const user = await userAdminRepo.findById(id, db);
      return user ? { name: user.name, role: user.role.name, status: user.status, activeSessions: user._count.sessions } : undefined;
    },
    after: () => ({ status: "DISABLED" }),
  }),
);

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

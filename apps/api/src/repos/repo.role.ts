import { prisma } from "./repo.client.js";
import { rethrowUniqueViolation } from "./repo.errors.js";
import { guardLastManager, lockUserManagers } from "./repo.user-admin.js";

const include = {
  permissions: { select: { key: true }, orderBy: { key: "asc" } },
  _count: { select: { users: true } },
} as const;

export type RoleEntity = NonNullable<Awaited<ReturnType<typeof findById>>>;

export const findById = (id: string) => prisma.role.findUnique({ where: { id }, include });

export const list = () => prisma.role.findMany({ include, orderBy: [{ isSystem: "desc" }, { name: "asc" }] });

export const listPermissions = () => prisma.permission.findMany({ orderBy: { key: "asc" } });

/** Which of these keys exist as permissions (to reject typos and invented permissions). */
export const existingPermissionKeys = async (keys: string[]): Promise<string[]> =>
  (await prisma.permission.findMany({ where: { key: { in: keys } }, select: { key: true } })).map((p) => p.key);

export const create = (name: string, description: string | null, keys: string[]) =>
  prisma.role
    .create({
      data: { name, description, permissions: { connect: keys.map((key) => ({ key })) } },
      include,
    })
    .catch((err) => rethrowUniqueViolation(err, "A role with this name already exists"));

/**
 * `keys` replaces the whole permission set when given. Taking "user.manage" away from a role can leave nobody able to
 * manage users, so it runs under the same lock and check as changes to users.
 */
export const update = (id: string, changes: { description?: string | null }, keys?: string[]) =>
  prisma.$transaction(async (tx) => {
    if (keys) await lockUserManagers(tx);
    // Read after the lock, so a change made at the same moment is already visible.
    const losesUserManage =
      !!keys && !keys.includes("user.manage") &&
      (await tx.role.count({ where: { id, permissions: { some: { key: "user.manage" } } } })) > 0;

    const role = await tx.role.update({
      where: { id },
      data: { ...changes, ...(keys && { permissions: { set: keys.map((key) => ({ key })) } }) },
      include,
    });
    if (losesUserManage) await guardLastManager(tx);
    return role;
  });

export const remove = (id: string) => prisma.role.delete({ where: { id } });

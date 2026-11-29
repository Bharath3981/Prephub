/**
 * Every permission the code can enforce, with a description. This list is the source of
 * truth: the seed copies it into the Permission table, and route middleware refers to the
 * keys (authorize("entry.edit")). Roles are data in the database; permissions are code.
 */
export const PERMISSIONS = {
  "admin.access": "Open the admin console",
  "category.view": "View categories",
  "category.create": "Create categories",
  "category.edit": "Edit and reorder categories",
  "category.delete": "Delete categories",
  "category.manage": "Everything on categories (view, create, edit, delete)",
  "section.view": "View sections",
  "section.create": "Create sections",
  "section.edit": "Edit and reorder sections",
  "section.delete": "Delete sections",
  "section.manage": "Everything on sections (view, create, edit, delete)",
  "entry.view": "View entries (including drafts)",
  "entry.create": "Create entries",
  "entry.edit": "Edit entries",
  "entry.delete": "Delete entries",
  "entry.publish": "Publish and unpublish entries",
  "entry.manage": "Everything on entries (view, create, edit, delete, publish)",
  "tag.view": "View tags",
  "tag.manage": "Create, rename, merge and delete tags",
  "import.run": "Run content imports",
  "user.view": "View the list of users (read only)",
  "user.manage": "Create, edit and disable users",
  "role.view": "View roles and the permission list",
  "role.manage": "Create roles and change their permissions",
  "settings.view": "View site settings (read only)",
  "settings.manage": "Change site settings",
  "audit.view": "View the audit log",
  "jobs.view": "View queue and worker health",
} as const;

export type PermissionKey = keyof typeof PERMISSIONS;

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as PermissionKey[];

/**
 * What a user effectively holds. Two rules, defined once and used wherever permissions are loaded:
 *  1. "<module>.manage" includes every other "<module>." key (view, create, edit, delete, publish...).
 *  2. Any change permission of a module ("entry.edit", "tag.manage"...) includes "<module>.view",
 *     because you cannot edit what you are not allowed to see.
 * Roles in the database keep only what an admin ticked; the expansion happens when a user is loaded.
 */
export const expandPermissions = (held: readonly string[]): string[] => {
  const result = new Set(held);
  for (const key of held) {
    const [module, action] = key.split(".");
    if (!module || !action) continue;
    if (action === "manage") {
      for (const other of ALL_PERMISSIONS) if (other.startsWith(`${module}.`)) result.add(other);
    }
    const view = `${module}.view`;
    if (action !== "view" && view in PERMISSIONS) result.add(view);
  }
  return [...result].sort();
};

/**
 * The role of an account created by "Log in with Google". Anyone on the internet can get it, so it may only LOOK AT
 * content (drafts included): no people data, no audit log, no changes. The role service refuses to give it more in the
 * console; widen it here only with that in mind. To trust a person, an Admin moves them to another role.
 */
export const SIGNUP_ROLE = "MEMBER";

/** Built-in roles and the permissions they start with. Admin can do everything. */
export const SYSTEM_ROLES: Record<
  "ADMIN" | "EDITOR" | "VIEWER" | typeof SIGNUP_ROLE,
  { description: string; permissions: readonly PermissionKey[] }
> = {
  ADMIN: {
    description: "Full access, including users, roles, settings and the audit log",
    permissions: ALL_PERMISSIONS,
  },
  EDITOR: {
    description: "Creates and edits content; cannot delete it or manage users",
    permissions: [
      "admin.access",
      "category.create",
      "category.edit",
      "section.create",
      "section.edit",
      "entry.create",
      "entry.edit",
      "entry.publish",
      "tag.manage",
      "import.run",
    ],
  },
  VIEWER: {
    description: "Opens the admin console and sees the user list; cannot change anything",
    permissions: ["admin.access", "user.view"],
  },
  [SIGNUP_ROLE]: {
    description: "Signed up with Google; can look at content in the admin console, cannot change anything",
    permissions: ["admin.access", "category.view", "section.view", "entry.view", "tag.view"],
  },
};

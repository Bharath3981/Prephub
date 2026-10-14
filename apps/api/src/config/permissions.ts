/**
 * Every permission the code can enforce, with a description. This list is the source of
 * truth: the seed copies it into the Permission table, and route middleware refers to the
 * keys (authorize("entry.edit")). Roles are data in the database; permissions are code.
 */
export const PERMISSIONS = {
  "admin.access": "Open the admin console",
  "category.create": "Create categories",
  "category.edit": "Edit and reorder categories",
  "category.delete": "Delete categories",
  "section.create": "Create sections",
  "section.edit": "Edit and reorder sections",
  "section.delete": "Delete sections",
  "entry.create": "Create entries",
  "entry.edit": "Edit entries",
  "entry.delete": "Delete entries",
  "entry.publish": "Publish and unpublish entries",
  "tag.manage": "Create, rename and delete tags",
  "import.run": "Run content imports",
  "user.view": "View the list of users (read only)",
  "user.manage": "Create, edit and disable users",
  "role.manage": "Create roles and change their permissions",
  "settings.manage": "Change site settings",
  "audit.view": "View the audit log",
  "jobs.view": "View queue and worker health",
} as const;

export type PermissionKey = keyof typeof PERMISSIONS;

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as PermissionKey[];

/** Built-in roles and the permissions they start with. Admin can do everything. */
export const SYSTEM_ROLES: Record<
  "ADMIN" | "EDITOR" | "VIEWER",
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
};

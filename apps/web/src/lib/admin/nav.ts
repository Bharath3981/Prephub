/**
 * The admin menu as data. Each item says which permission it needs; the sidebar shows only what the
 * signed-in user may use. (Hiding a link is a convenience: the API still refuses the call.)
 */
export interface NavItem {
  label: string;
  href: string;
  /** Needs this permission... */
  permission?: string;
  /** ...or at least one of these. */
  anyOf?: string[];
  description?: string;
}
export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV: NavSection[] = [
  { title: "Overview", items: [{ label: "Dashboard", href: "/admin" }] },
  {
    title: "Content",
    items: [
      { label: "Content", href: "/admin/content", anyOf: ["category.view", "section.view", "entry.view"], description: "Categories, sections and entries" },
      { label: "Tags", href: "/admin/tags", permission: "tag.view", description: "Rename, merge and clean up tags" },
    ],
  },
  {
    title: "People",
    items: [
      { label: "Users", href: "/admin/users", anyOf: ["user.manage", "user.view"], description: "Invite staff, change roles, disable accounts" },
      { label: "Roles", href: "/admin/roles", anyOf: ["role.view", "user.manage"], description: "Roles and their permissions" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Settings", href: "/admin/settings", permission: "settings.view", description: "Site name, banner and more" },
      { label: "Audit log", href: "/admin/audit", permission: "audit.view", description: "Who changed what, and when" },
      { label: "Jobs", href: "/admin/jobs", permission: "jobs.view", description: "Background queue health" },
    ],
  },
];

export const canSee = (item: NavItem, can: (permission: string) => boolean): boolean =>
  item.anyOf ? item.anyOf.some(can) : item.permission ? can(item.permission) : true;

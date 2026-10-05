/**
 * Privilege-escalation guard. You may only hand out, or change something that has, permissions
 * you hold yourself. Without this, a user who can manage users could make themselves an admin
 * by assigning the admin role.
 */
export const holdsAll = (held: readonly string[], needed: readonly string[]): boolean => {
  const mine = new Set(held);
  return needed.every((permission) => mine.has(permission));
};

/** Permissions in `needed` that `held` does not contain (for a helpful error message). */
export const missingFrom = (held: readonly string[], needed: readonly string[]): string[] => {
  const mine = new Set(held);
  return needed.filter((permission) => !mine.has(permission));
};

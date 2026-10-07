/**
 * A study checklist stored in an entry's `meta`, so editors can add one without code:
 *   meta.checklist       = [{ id, label, href? }]                    one list
 *   meta.checklistGroups = [{ title, items: [{ id, label, href? }] }] several lists under headings
 * `meta` is free-form JSON from the database, so everything is checked before it is used.
 */
export interface ChecklistItem {
  id: string;
  label: string;
  /** A path on this site (never an outside address). */
  href?: string;
}
export interface ChecklistGroup {
  title: string | null;
  items: ChecklistItem[];
}

/** Only a path on THIS site: it must start with a single "/" ("//host" and "/\host" are other hosts). */
const isSitePath = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\");

function parseItems(value: unknown): ChecklistItem[] {
  if (!Array.isArray(value)) return [];
  const items: ChecklistItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const { id, label, href } = raw as Record<string, unknown>;
    if (typeof id !== "string" || id === "" || typeof label !== "string" || label === "") continue;
    items.push({ id, label, ...(isSitePath(href) && { href }) });
  }
  return items;
}

/** The checklist groups in an entry's meta, or null when the entry has none. */
export function parseChecklist(meta: Record<string, unknown> | null): ChecklistGroup[] | null {
  if (!meta) return null;
  if (Array.isArray(meta.checklistGroups)) {
    const groups = meta.checklistGroups
      .map((g): ChecklistGroup | null => {
        if (!g || typeof g !== "object") return null;
        const { title, items } = g as Record<string, unknown>;
        const parsed = parseItems(items);
        return parsed.length > 0 ? { title: typeof title === "string" ? title : null, items: parsed } : null;
      })
      .filter((g): g is ChecklistGroup => g !== null);
    if (groups.length > 0) return groups;
  }
  const items = parseItems(meta.checklist);
  return items.length > 0 ? [{ title: null, items }] : null;
}

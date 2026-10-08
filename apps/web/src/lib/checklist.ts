/**
 * A study checklist stored in an entry's `meta`, so editors can add one without code:
 *   meta.checklist       = [{ id, label, href?, note?, badge?, docs? }]                    one list
 *   meta.checklistGroups = [{ title, items: [{ id, label, href?, note?, badge?, docs? }] }] several lists under headings
 * `note` is a short line under the label, `badge` a small status pill, `docs` links to the official Next.js docs.
 * `meta` is free-form JSON from the database, so everything is checked before it is used.
 */
export type BadgeTone = "success" | "warning" | "muted";
export interface ChecklistItem {
  id: string;
  label: string;
  /** A path on this site (never an outside address). */
  href?: string;
  /** A short extra line under the label, for example what to practise. */
  note?: string;
  badge?: { label: string; tone: BadgeTone };
  /** Links to the official docs. Only https://nextjs.org/ addresses are accepted. */
  docs?: { label: string; url: string }[];
}
export interface ChecklistGroup {
  title: string | null;
  items: ChecklistItem[];
}

/** Only a path on THIS site: it must start with a single "/" ("//host" and "/\host" are other hosts). */
const isSitePath = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\");

const TONES: BadgeTone[] = ["success", "warning", "muted"];
const text = (v: unknown, max: number): string | undefined => (typeof v === "string" && v.trim() !== "" ? v.trim().slice(0, max) : undefined);
/** Outside links are limited to the official Next.js documentation. */
const isOfficialDoc = (v: unknown): v is string => typeof v === "string" && v.startsWith("https://nextjs.org/");

function parseItems(value: unknown): ChecklistItem[] {
  if (!Array.isArray(value)) return [];
  const items: ChecklistItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const { id, label, href, note, badge, docs } = raw as Record<string, unknown>;
    if (typeof id !== "string" || id === "" || typeof label !== "string" || label === "") continue;
    const item: ChecklistItem = { id, label };
    if (isSitePath(href)) item.href = href;
    const n = text(note, 240);
    if (n) item.note = n;
    if (badge && typeof badge === "object") {
      const { label: bl, tone } = badge as Record<string, unknown>;
      const b = text(bl, 30);
      if (b && TONES.includes(tone as BadgeTone)) item.badge = { label: b, tone: tone as BadgeTone };
    }
    if (Array.isArray(docs)) {
      const links = docs
        .map((d) => (d && typeof d === "object" ? (d as Record<string, unknown>) : null))
        .filter((d): d is Record<string, unknown> => d !== null && isOfficialDoc(d.url) && text(d.label, 60) !== undefined)
        .slice(0, 4)
        .map((d) => ({ label: text(d.label, 60) as string, url: d.url as string }));
      if (links.length > 0) item.docs = links;
    }
    items.push(item);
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

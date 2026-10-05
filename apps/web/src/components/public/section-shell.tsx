import Link from "next/link";
import type { ReactNode } from "react";
import { serverFetchOrNull } from "@/lib/api/server";
import type { DeliveryEntrySummary } from "@/lib/api/types";
import { cn } from "@/lib/utils";

interface Group {
  heading: string | null;
  items: DeliveryEntrySummary[];
}

/** Entries under their heading, in the order the headings first appear; entries without a heading come first as "General". */
function groupEntries(entries: DeliveryEntrySummary[]): Group[] {
  const named = new Map<string, DeliveryEntrySummary[]>();
  const general: DeliveryEntrySummary[] = [];
  for (const e of entries) {
    if (!e.group) general.push(e);
    else named.set(e.group, [...(named.get(e.group) ?? []), e]);
  }
  const groups: Group[] = [...named].map(([heading, items]) => ({ heading, items }));
  if (general.length > 0) groups.unshift({ heading: named.size > 0 ? "General" : null, items: general });
  return groups;
}

function Nav({ category, section, sectionName, groups, current }: { category: string; section: string; sectionName: string; groups: Group[]; current: string | null }) {
  const link = "block rounded-lg px-3 py-2 text-sm";
  const on = "bg-accent-soft font-semibold text-accent-strong";
  const off = "text-muted hover:bg-surface-2 hover:text-foreground";
  return (
    <nav aria-label={`In ${sectionName}`} className="space-y-6">
      <Link href={`/${category}/${section}`} aria-current={current === null ? "page" : undefined} className={cn(link, "font-medium", current === null ? on : off)}>
        All {sectionName.toLowerCase()}
      </Link>
      {groups.map((g, i) => (
        <div key={g.heading ?? `group-${i}`}>
          {g.heading && <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-wider text-foreground">{g.heading}</p>}
          <ul className="space-y-0.5 pl-2">
            {g.items.map((e) => (
              <li key={e.slug}>
                <Link href={`/${category}/${section}/${e.slug}`} aria-current={current === e.slug ? "page" : undefined} className={cn(link, current === e.slug ? on : off)}>
                  {e.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/**
 * The page frame for a section and its entries: a side panel listing every entry of the section under
 * its group headings, with the current one highlighted, and the page content beside it. It is a Server
 * Component, so the panel arrives as plain HTML. On small screens it folds into an "In this section"
 * disclosure above the content. A section with a single entry has nothing to navigate, so no panel.
 */
const loadEntries = (category: string, section: string) =>
  serverFetchOrNull<{ entries: DeliveryEntrySummary[] }>(`/api/v1/delivery/categories/${category}/sections/${section}/entries`, {
    tags: ["content"],
    query: { limit: 100 },
  })
    .then((r) => r?.data.entries ?? [])
    .catch(() => [] as DeliveryEntrySummary[]); // the panel is a convenience: never let it break the page

/**
 * "Previous / Next" at the end of an entry, following the same order as the side panel (group by
 * group), so a learner can read a section from start to finish.
 */
export async function EntryPager({ category, section, current }: { category: string; section: string; current: string }) {
  const ordered = groupEntries(await loadEntries(category, section)).flatMap((g) => g.items);
  const i = ordered.findIndex((e) => e.slug === current);
  if (i === -1 || ordered.length < 2) return null;
  const prev = ordered[i - 1];
  const next = ordered[i + 1];
  const card = "block rounded-xl border border-border bg-surface p-4 hover:border-accent";
  return (
    <nav aria-label="Previous and next" className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
      {prev ? (
        <Link href={`/${category}/${section}/${prev.slug}`} className={card}>
          <span className="text-xs text-muted">← Previous</span>
          <span className="mt-1 block font-medium">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={`/${category}/${section}/${next.slug}`} className={cn(card, "sm:text-right")}>
          <span className="text-xs text-muted">Next →</span>
          <span className="mt-1 block font-medium">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}

export async function SectionShell({ category, section, sectionName, current, children }: { category: string; section: string; sectionName: string; current: string | null; children: ReactNode }) {
  const entries = await loadEntries(category, section);

  if (entries.length < 2) return <>{children}</>;
  const nav = <Nav category={category} section={section} sectionName={sectionName} groups={groupEntries(entries)} current={current} />;

  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      <aside className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-6 pr-2">{nav}</div>
      </aside>
      <details className="mb-6 rounded-xl border border-border bg-surface lg:hidden">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium">In this section ▾</summary>
        <div className="border-t border-border p-3">{nav}</div>
      </details>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

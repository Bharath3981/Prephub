"use client";

import Link, { useLinkStatus } from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** A small spinner inside a <Link> while its navigation is pending, so a slow click is never silent. Must be rendered INSIDE the Link. */
function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <span aria-hidden className="ml-2 inline-block size-3 animate-spin rounded-full border-2 border-accent border-t-transparent align-[-1px]" /> : null;
}

export interface NavGroup {
  heading: string | null;
  items: { slug: string; title: string }[];
}

interface NavProps {
  category: string;
  section: string;
  sectionName: string;
  groups: NavGroup[];
}

/**
 * The list of a section's entries under their group headings. It lives in the SECTION LAYOUT, which stays
 * mounted while the visitor moves between entries, so the panel is not rebuilt (no flash, and its scroll
 * position is kept). The highlighted entry comes from the URL: useSelectedLayoutSegment() is the segment
 * below this layout, i.e. the entry slug, or null on the section's list page.
 */
function Nav({ category, section, sectionName, groups }: NavProps) {
  const current = useSelectedLayoutSegment();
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
                  <Pending />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** The side panel on wide screens. It scrolls on its own; when the page first opens, the current entry is brought into view. */
export function SectionNavDesktop(props: NavProps) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Only once, when the panel first appears (a visitor who lands on an entry far down the list). After that the panel keeps whatever scroll position the visitor left it at.
    const box = scroller.current;
    const active = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box && active) box.scrollTop = Math.max(0, active.offsetTop - box.clientHeight / 2);
  }, []);
  return (
    <div ref={scroller} className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-6 pr-2">
      <Nav {...props} />
    </div>
  );
}

/** "In this section" on small screens: a disclosure that closes itself after the visitor picks an entry. */
export function SectionNavMobile(props: NavProps) {
  const current = useSelectedLayoutSegment();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [current]);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="mb-6 rounded-xl border border-border bg-surface lg:hidden">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium">In this section ▾</summary>
      <div className="border-t border-border p-3">
        <Nav {...props} />
      </div>
    </details>
  );
}

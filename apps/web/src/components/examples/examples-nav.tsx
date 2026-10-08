"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface NavTechnology {
  slug: string;
  name: string;
  live: boolean;
  demos: { slug: string; title: string }[];
}

/** Technology → demos. The current demo is highlighted from the URL (the segments below the examples layout). */
function Nav({ technologies }: { technologies: NavTechnology[] }) {
  const [techSlug, demoSlug] = useSelectedLayoutSegments();
  const link = "block rounded-lg px-3 py-2 text-sm";
  const on = "bg-accent-soft font-semibold text-accent-strong";
  const off = "text-muted hover:bg-surface-2 hover:text-foreground";
  return (
    <nav aria-label="Examples" className="space-y-6">
      <Link href="/examples" aria-current={techSlug === undefined ? "page" : undefined} className={cn(link, "font-medium", techSlug === undefined ? on : off)}>
        All examples
      </Link>
      {technologies.map((t) => (
        <div key={t.slug}>
          <p className="mb-1.5 flex items-center gap-2 px-3 text-xs font-bold uppercase tracking-wider text-foreground">
            {t.live ? (
              <Link
                href={`/examples/${t.slug}`}
                aria-current={techSlug === t.slug && demoSlug === undefined ? "page" : undefined}
                className={cn("hover:text-accent", techSlug === t.slug && demoSlug === undefined && "text-accent-strong")}
              >
                {t.name}
              </Link>
            ) : (
              <>
                {t.name} <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium normal-case tracking-normal text-muted">soon</span>
              </>
            )}
          </p>
          <ul className="space-y-0.5 pl-2">
            {t.demos.map((d) => {
              const active = techSlug === t.slug && demoSlug === d.slug;
              return (
                <li key={d.slug}>
                  <Link href={`/examples/${t.slug}/${d.slug}`} aria-current={active ? "page" : undefined} className={cn(link, active ? on : off)}>
                    {d.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function ExamplesNavDesktop(props: { technologies: NavTechnology[] }) {
  return (
    <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-6 pr-2">
      <Nav {...props} />
    </div>
  );
}

/** "Examples menu" on small screens: a disclosure that closes itself after a pick. */
export function ExamplesNavMobile(props: { technologies: NavTechnology[] }) {
  const key = useSelectedLayoutSegments().join("/");
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [key]);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="mb-6 rounded-xl border border-border bg-surface lg:hidden">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium">Examples menu ▾</summary>
      <div className="border-t border-border p-3">
        <Nav {...props} />
      </div>
    </details>
  );
}

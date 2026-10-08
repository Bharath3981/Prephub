"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const BASE = "/examples/nextjs/parallel-routes";

/** Two kinds of navigation to the same URL: a soft one (Link) and a hard one (a plain <a> loads the whole page again, like a refresh). */
export function Nav() {
  const path = usePathname();
  const item = "rounded-lg border px-3 py-2 text-sm";
  const off = "border-border bg-surface hover:border-accent";
  return (
    <nav aria-label="Demo navigation" className="flex flex-wrap items-center gap-2">
      <Link href={BASE} className={cn(item, path === BASE ? "border-accent bg-accent-soft text-accent-strong" : off)}>
        Overview (Link, soft)
      </Link>
      <Link href={`${BASE}/settings`} className={cn(item, path === `${BASE}/settings` ? "border-accent bg-accent-soft text-accent-strong" : off)}>
        Settings (Link, soft)
      </Link>
      {/* A plain anchor on purpose: it is a full page load, which is what a browser refresh does. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href={`${BASE}/settings`} className={cn(item, off)}>
        Settings (plain &lt;a&gt;, hard load)
      </a>
    </nav>
  );
}

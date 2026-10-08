"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { cn } from "@/lib/utils";

/** Two tabs. Each tab is a real page (a route), so switching tabs is a navigation. The active tab comes from the URL. */
export function Tabs({ base }: { base: string }) {
  const active = useSelectedLayoutSegment();
  return (
    <nav aria-label="Tabs" className="flex gap-2 border-b border-border">
      {[
        ["a", "Tab A"],
        ["b", "Tab B"],
      ].map(([seg, label]) => (
        <Link
          key={seg}
          href={`${base}/${seg}`}
          aria-current={active === seg ? "page" : undefined}
          className={cn("-mb-px rounded-t-lg border border-b-0 px-4 py-2 text-sm", active === seg ? "border-border bg-surface font-semibold text-accent-strong" : "border-transparent text-muted hover:text-foreground")}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

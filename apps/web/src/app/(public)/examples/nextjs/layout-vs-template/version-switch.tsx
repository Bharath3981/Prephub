"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { cn } from "@/lib/utils";

const BASE = "/examples/nextjs/layout-vs-template";

/** Picks the version: the same counter and tabs, once in a layout and once in a template. */
export function VersionSwitch() {
  const active = useSelectedLayoutSegment();
  const items = [
    ["with-layout", "Version 1: counter in a layout"],
    ["with-template", "Version 2: counter in a template"],
  ] as const;
  return (
    <nav aria-label="Version" className="grid gap-3 sm:grid-cols-2">
      {items.map(([seg, label]) => (
        <Link
          key={seg}
          href={`${BASE}/${seg}/a`}
          aria-current={active === seg ? "page" : undefined}
          className={cn("rounded-xl border p-4 text-center font-medium", active === seg ? "border-accent bg-accent-soft text-accent-strong" : "border-border bg-surface hover:border-accent")}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

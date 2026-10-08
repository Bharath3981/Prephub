"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const TONE = { layout: "bg-success-soft text-success", template: "bg-warning-soft text-warning" } as const;

/** How many instances of each probe have been created in this browser tab (so "instance #2" really means a second copy). */
const created = new Map<string, number>();
const nextInstance = (name: string) => {
  const n = (created.get(name) ?? 0) + 1;
  created.set(name, n);
  return n;
};

/**
 * A counter that also tells you WHICH copy of itself you are looking at:
 *  - count: React state, lost when a new copy is created.
 *  - instance #n and "created at": set once, when this copy is created, and never again (the ref guard keeps them
 *    when Next.js hides and later restores the page). Same number and time = the SAME copy; a new number = a NEW copy.
 */
export function Probe({ title, kind, file }: { title: string; kind: keyof typeof TONE; file: string }) {
  const [count, setCount] = useState(0);
  const [who, setWho] = useState<{ n: number; at: string } | null>(null);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    setWho({ n: nextInstance(title), at: new Date().toISOString().slice(11, 19) });
  }, [title]);
  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h3 className="flex flex-wrap items-center gap-2 font-semibold">
        {title} <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", TONE[kind])}>{kind === "layout" ? "layout" : "template"}</span>
      </h3>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setCount((c) => c + 1)} className="h-10 rounded-lg border border-border bg-background px-4 text-base font-semibold hover:border-accent">
          count: {count}
        </button>
        <span className="font-mono text-sm text-muted">{who ? `instance #${who.n} · created ${who.at} UTC` : "…"}</span>
      </div>
      <p className="mt-2 text-xs text-muted">{file}</p>
    </section>
  );
}

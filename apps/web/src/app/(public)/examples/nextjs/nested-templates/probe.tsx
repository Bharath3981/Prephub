"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const TONE = { layout: "bg-success-soft text-success", template: "bg-warning-soft text-warning" } as const;

/**
 * A Client Component with state and an effect, so we can SEE whether its parent was kept or recreated:
 *  - the count lives in React state (lost when the component is recreated),
 *  - "mounted at" is set by an effect that runs once per mount (it changes when the component is recreated).
 */
export function Probe({ title, kind, file }: { title: string; kind: keyof typeof TONE; file: string }) {
  const [count, setCount] = useState(0);
  const [mountedAt, setMountedAt] = useState("…");
  useEffect(() => setMountedAt(new Date().toISOString().slice(11, 23)), []);
  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h3 className="flex flex-wrap items-center gap-2 font-semibold">
        {title} <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", TONE[kind])}>{kind === "layout" ? "stays mounted" : "recreated on navigation"}</span>
      </h3>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setCount((c) => c + 1)} className="h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium hover:border-accent">
          count: {count}
        </button>
        <span className="font-mono text-sm text-muted">mounted at {mountedAt} UTC</span>
      </div>
      <p className="mt-2 text-xs text-muted">{file}</p>
    </section>
  );
}

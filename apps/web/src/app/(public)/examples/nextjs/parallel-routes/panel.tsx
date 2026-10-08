import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { cn } from "@/lib/utils";

const TONE = {
  page: "bg-success-soft text-success",
  default: "bg-warning-soft text-warning",
} as const;

/** One area of the demo. `file` says WHICH file produced the content, so you can see page.tsx vs default.tsx. */
export function Panel({ title, file, kind, children }: { title: string; file: string; kind: keyof typeof TONE; children?: ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4">co
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">rendered by</span>
        <code className={cn("rounded-md px-2 py-0.5 font-mono text-xs", TONE[kind])}>{file}</code>
      </p>
      {children && <div className="mt-3 text-sm text-muted">{children}</div>}
    </section>
  );
}

async function Delayed({ ms, children }: { ms: number; children: ReactNode }) {
  await connection(); // request time, so the wait really happens for every visitor
  await new Promise((resolve) => setTimeout(resolve, ms));
  return <>{children}</>;
}

/** Shows a skeleton for `ms`, then the children: each slot streams in on its own. */
export function Slow({ ms, label, children }: { ms: number; label: string; children: ReactNode }) {
  return (
    <Suspense fallback={<div className="animate-pulse rounded-xl border border-border bg-surface p-4 text-sm text-muted">Loading {label}…</div>}>
      <Delayed ms={ms}>{children}</Delayed>
    </Suspense>
  );
}

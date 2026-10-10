"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** True on the server and during the first client render of a hydrating page, false afterwards: used only to build the demo. */
const where = () => (typeof window === "undefined" ? "server" : "browser");

function Panel({ title, tone, code, children }: { title: string; tone: "bad" | "good" | "warn"; code: string; children: ReactNode }) {
  const TONE = { bad: "bg-danger-soft text-danger", good: "bg-success-soft text-success", warn: "bg-warning-soft text-warning" } as const;
  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h3 className="flex flex-wrap items-center gap-2 font-semibold">
        {title} <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", TONE[tone])}>{tone === "bad" ? "mismatch" : tone === "good" ? "fixed" : "warning hidden"}</span>
      </h3>
      <p className="mt-3 text-sm text-muted">
        The page shows: <strong data-testid={title} className="rounded bg-background px-2 py-0.5 font-mono text-foreground">{children}</strong>
      </p>
      <code className="mt-3 block rounded-lg bg-background p-2 text-xs text-muted">{code}</code>
    </section>
  );
}

/** A: the render result depends on the environment, so server HTML ("server") and the first client render ("browser") differ. */
function Broken() {
  return (
    <Panel title="A. Broken" tone="bad" code={'{typeof window === "undefined" ? "server" : "browser"}'}>
      {where()}
    </Panel>
  );
}

/** B: start with the same value as the server, then change it after mount in an effect. */
function FixedWithEffect() {
  const [text, setText] = useState("server");
  useEffect(() => setText("browser"), []);
  return (
    <Panel title="B. Fixed with useEffect" tone="good" code={'useState("server"); useEffect(() => setText("browser"), [])'}>
      {text}
    </Panel>
  );
}

/** C: the warning is hidden, but React does NOT patch the text, so the DOM keeps what the server sent. */
function Suppressed() {
  return (
    <Panel title="C. suppressHydrationWarning" tone="warn" code={'<span suppressHydrationWarning>{typeof window ...}</span>'}>
      <span suppressHydrationWarning>{where()}</span>
    </Panel>
  );
}

/**
 * Each panel sits in its own Suspense boundary. When hydration fails, React throws away the server HTML up to the
 * NEAREST Suspense boundary and renders that part again on the client, so the broken panel must not share a boundary
 * with the others or its recovery would overwrite them too.
 */
export function HydrationPanels() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Suspense fallback={null}>
        <Broken />
      </Suspense>
      <Suspense fallback={null}>
        <FixedWithEffect />
      </Suspense>
      <Suspense fallback={null}>
        <Suppressed />
      </Suspense>
    </div>
  );
}

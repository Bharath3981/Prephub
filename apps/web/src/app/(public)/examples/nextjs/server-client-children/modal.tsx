"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/**
 * A Client Component: it owns the open/close state. It does NOT import the Server Component it shows;
 * it only declares a `children` prop (a hole). The parent Server Component fills the hole.
 */
export function Modal({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [toggles, setToggles] = useState(0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={() => { setOpen((o) => !o); setToggles((n) => n + 1); }}>
          {open ? "Close" : "Open"} {title}
        </Button>
        <span className="text-sm text-muted" data-testid="a-toggles">clicked {toggles} times</span>
      </div>
      {open && <div role="dialog" aria-label={title} className="rounded-lg border border-border bg-background p-3">{children}</div>}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ClientCard } from "./client-card"; // an IMPORT: ClientCard now belongs to the client bundle

/** The "import" version: the Client Component imports its content itself, so the content is client code. */
export function ImportedModal({ title }: { title: string }) {
  const [open, setOpen] = useState(false);
  const [toggles, setToggles] = useState(0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={() => { setOpen((o) => !o); setToggles((n) => n + 1); }}>
          {open ? "Close" : "Open"} {title}
        </Button>
        <span className="text-sm text-muted" data-testid="b-toggles">clicked {toggles} times</span>
      </div>
      {open && <div role="dialog" aria-label={title} className="rounded-lg border border-border bg-background p-3"><ClientCard /></div>}
    </div>
  );
}

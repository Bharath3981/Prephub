import { Suspense } from "react";
import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { ImportedModal } from "./imported-modal";
import { Modal } from "./modal";
import { ServerCard } from "./server-card";

/** This page is a Server Component, so it may import both kinds and put one inside the other. */
export default function Page() {
  const tech = findTechnology("nextjs")!;
  const demo = findDemo("nextjs", "server-client-children")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <h3 className="font-semibold">A. Server Component passed as children</h3>
          <p className="text-sm text-muted">The page imports both and writes <code>{"<Modal><ServerCard /></Modal>"}</code>.</p>
          <Modal title="server card">
            <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
              <ServerCard />
            </Suspense>
          </Modal>
        </section>
        <section className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <h3 className="font-semibold">B. Component imported by a Client Component</h3>
          <p className="text-sm text-muted">The Client Component file itself writes <code>import ClientCard</code>.</p>
          <ImportedModal title="imported card" />
        </section>
      </div>
      <SourceViewer files={demo.files} />
    </div>
  );
}

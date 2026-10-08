import type { ReactNode } from "react";
import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { Probe } from "./probe";

/** The LAYOUT of this demo: it stays mounted while you move between the pages below it. */
export default function Layout({ children }: { children: ReactNode }) {
  const tech = findTechnology("nextjs")!;
  const demo = findDemo("nextjs", "nested-templates")!;
  return (
    <div className="space-y-4">
      <DemoHeader tech={tech} demo={demo} />
      <Probe title="LAYOUT" kind="layout" file="nested-templates/layout.tsx" />
      {children}
      <SourceViewer files={demo.files} />
    </div>
  );
}

import type { ReactNode } from "react";
import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { VersionSwitch } from "./version-switch";

/** The frame of the demo: it stays mounted while you pick a version and switch tabs. */
export default function Layout({ children }: { children: ReactNode }) {
  const tech = findTechnology("nextjs")!;
  const demo = findDemo("nextjs", "layout-vs-template")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <VersionSwitch />
      {children}
      <SourceViewer files={demo.files} />
    </div>
  );
}

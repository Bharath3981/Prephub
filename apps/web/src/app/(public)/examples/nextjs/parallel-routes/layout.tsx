import type { ReactNode } from "react";
import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { Nav } from "./nav";

/** The layout receives the main page as `children` and the two slots as props named after the @folders. */
export default function Layout({ children, team, analytics }: { children: ReactNode; team: ReactNode; analytics: ReactNode }) {
  const tech = findTechnology("nextjs")!;
  const demo = findDemo("nextjs", "parallel-routes")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <Nav />
      <div className="space-y-4">
        {children}
        <div className="grid gap-4 md:grid-cols-2">
          {team}
          {analytics}
        </div>
      </div>
      <SourceViewer files={demo.files} />
    </div>
  );
}

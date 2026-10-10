import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { HydrationPanels } from "./panels";

export default function Page() {
  const tech = findTechnology("nextjs")!;
  const demo = findDemo("nextjs", "hydration-mismatch")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <HydrationPanels />
      <SourceViewer files={demo.files} />
    </div>
  );
}

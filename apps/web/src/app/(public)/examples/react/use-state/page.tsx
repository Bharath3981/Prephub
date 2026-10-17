import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { UseStateDemo } from "./use-state-demo";

export default function Page() {
  const tech = findTechnology("react")!;
  const demo = findDemo("react", "use-state")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <UseStateDemo />
      <SourceViewer files={demo.files} />
    </div>
  );
}

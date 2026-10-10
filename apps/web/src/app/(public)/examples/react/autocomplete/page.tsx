import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { Autocomplete } from "./autocomplete";

export default function Page() {
  const tech = findTechnology("react")!;
  const demo = findDemo("react", "autocomplete")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <Autocomplete />
      <SourceViewer files={demo.files} />
    </div>
  );
}

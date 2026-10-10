import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { InfiniteList } from "./infinite-list";

export default function Page() {
  const tech = findTechnology("react")!;
  const demo = findDemo("react", "infinite-scroll")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <InfiniteList />
      <SourceViewer files={demo.files} />
    </div>
  );
}

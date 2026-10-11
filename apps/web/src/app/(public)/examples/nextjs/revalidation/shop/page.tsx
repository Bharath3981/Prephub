import { DemoHeader } from "@/components/examples/demo-header";
import { SourceViewer } from "@/components/examples/source-viewer";
import { findDemo, findTechnology } from "@/lib/examples";
import { Controls } from "../controls";
import { Panels } from "../panels";

export default function Page() {
  const tech = findTechnology("nextjs")!;
  const demo = findDemo("nextjs", "revalidation")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <p className="text-sm text-muted">
        You are on the <strong className="text-foreground">shop</strong> page.{" "}
        {/* A plain anchor on purpose: a full page load, so you always see what the server really returns. */}
        <a href="/examples/nextjs/revalidation/dashboard" className="text-accent underline">
          Open the dashboard page
        </a>{" "}
        (it reads the same cached data).
      </p>
      <Panels page="shop" />
      <Controls />
      <SourceViewer files={demo.files} />
    </div>
  );
}

import { DemoHeader } from "@/components/examples/demo-header";
import { findDemo, findTechnology } from "@/lib/examples";
import { Controls } from "../controls";
import { Panels } from "../panels";

/** A second page that reads the SAME cached data (same tag "menu"). It has the same buttons, so you can press them from here too. */
export default function Page() {
  const tech = findTechnology("nextjs")!;
  const demo = findDemo("nextjs", "revalidation")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <p className="text-sm text-muted">
        You are on the <strong className="text-foreground">dashboard</strong> page.{" "}
        <a href="/examples/nextjs/revalidation/shop" className="text-accent underline">
          Open the shop page
        </a>
      </p>
      <Panels page="dashboard" />
      <Controls />
    </div>
  );
}

import { DemoHeader } from "@/components/examples/demo-header";
import { PlaygroundExampleCard } from "@/components/examples/playground-example";
import { findDemo, findTechnology } from "@/lib/examples";
import { CURRY_EXAMPLES } from "@/lib/js-examples";

export default function Page() {
  const tech = findTechnology("javascript")!;
  const demo = findDemo("javascript", "currying-and-composition")!;
  return (
    <div className="space-y-5">
      <DemoHeader tech={tech} demo={demo} />
      <div className="space-y-5">
        {CURRY_EXAMPLES.map((example, i) => (
          <PlaygroundExampleCard key={example.id} example={example} index={i} />
        ))}
      </div>
    </div>
  );
}

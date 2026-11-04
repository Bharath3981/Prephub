import type { Metadata } from "next";
import { Playground } from "@/components/playground/playground";

export const metadata: Metadata = {
  title: "Playground",
  description: "Write and run JavaScript in the browser, with a console that shows objects, Map, Set and errors.",
};

export default function PlaygroundPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold tracking-tight">Playground</h1>
      <Playground />
    </div>
  );
}

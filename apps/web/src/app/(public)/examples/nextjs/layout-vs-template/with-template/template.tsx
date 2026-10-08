import type { ReactNode } from "react";
import { Probe } from "../probe";
import { Tabs } from "../tabs";

/** VERSION 2: exactly the same code, but in a TEMPLATE. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-4">
      <Probe title="Counter in a template" kind="template" file="with-template/template.tsx" />
      <div>
        <Tabs base="/examples/nextjs/layout-vs-template/with-template" />
        <div className="rounded-b-xl rounded-tr-xl border border-t-0 border-border bg-surface p-4">{children}</div>
      </div>
    </div>
  );
}

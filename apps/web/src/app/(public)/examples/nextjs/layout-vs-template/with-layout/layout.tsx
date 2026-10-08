import type { ReactNode } from "react";
import { Probe } from "../probe";
import { Tabs } from "../tabs";

/** VERSION 1: the counter lives in a LAYOUT. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-4">
      <Probe title="Counter in a layout" kind="layout" file="with-layout/layout.tsx" />
      <div>
        <Tabs base="/examples/nextjs/layout-vs-template/with-layout" />
        <div className="rounded-b-xl rounded-tr-xl border border-t-0 border-border bg-surface p-4">{children}</div>
      </div>
    </div>
  );
}

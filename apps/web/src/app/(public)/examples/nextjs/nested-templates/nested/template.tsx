import type { ReactNode } from "react";
import { Probe } from "../probe";

/** TEMPLATE, level 2: one folder deeper. It is recreated when the page below IT changes (a to b). */
export default function NestedTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <Probe title="TEMPLATE, level 2" kind="template" file="nested-templates/nested/template.tsx" />
      {children}
    </>
  );
}

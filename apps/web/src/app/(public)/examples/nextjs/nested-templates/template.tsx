import type { ReactNode } from "react";
import { Probe } from "./probe";

/** TEMPLATE, level 1: like a layout, but Next.js gives it a new key when the segment below it changes, so it is recreated. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <>
      <Probe title="TEMPLATE, level 1" kind="template" file="nested-templates/template.tsx" />
      {children}
    </>
  );
}

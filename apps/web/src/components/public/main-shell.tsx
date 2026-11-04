"use client";

import type { ReactNode } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { cn } from "@/lib/utils";

/** Pages that use the whole window width instead of the centred column (the first URL segment under the public layout). */
const FULL_WIDTH_SEGMENTS = new Set(["playground"]);

/**
 * The content area of every public page: a centred 6xl column, or the full window width for the pages above.
 * It reads the active route segment, not the page DOM: with Cache Components the previous page stays in the DOM (hidden)
 * after you navigate away, so a rule that looked for an element inside the playground would keep matching.
 */
export function MainShell({ children }: { children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  const wide = segment !== null && FULL_WIDTH_SEGMENTS.has(segment);
  return <main className={cn("mx-auto px-4", wide ? "max-w-none py-5" : "max-w-6xl py-10")}>{children}</main>;
}

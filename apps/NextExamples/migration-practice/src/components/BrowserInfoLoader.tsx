"use client";
import dynamic from "next/dynamic";
import { SkeletonCards } from "@/components/ui";

// ssr: false is only allowed inside a Client Component, so this small file holds it.
// The extra 800 ms is only there so you can see the skeleton.
const BrowserInfo = dynamic(
  () => new Promise((resolve) => setTimeout(resolve, 800)).then(() => import("@/components/BrowserInfo")),
  { ssr: false, loading: () => <SkeletonCards /> },
);

export function BrowserInfoLoader() {
  return <BrowserInfo />;
}

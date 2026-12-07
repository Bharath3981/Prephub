import type { Metadata } from "next";
import { BrowserInfoLoader } from "@/components/BrowserInfoLoader";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Your device" };

export default function BrowserPage() {
  return (
    <>
      <PageHeader title="Your device" badge="Browser only">Loaded with a dynamic import.</PageHeader>
      <BrowserInfoLoader />
    </>
  );
}

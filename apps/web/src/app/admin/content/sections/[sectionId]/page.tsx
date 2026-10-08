import type { Metadata } from "next";
import { EntriesPage } from "@/components/admin/content/entries-page";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "Entries" };

async function SectionEntriesRouteContent({ params }: { params: Promise<{ sectionId: string }> }) {
  const { sectionId } = await params;
  return <EntriesPage sectionId={sectionId} />;
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function SectionEntriesRoute(props: ComponentProps<typeof SectionEntriesRouteContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SectionEntriesRouteContent {...props} />
    </Suspense>
  );
}

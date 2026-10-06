import type { Metadata } from "next";
import { EntriesPage } from "@/components/admin/content/entries-page";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

// Admin pages sit behind a client-side login guard (the admin shell shows a spinner until the user is known),
// so Next.js 16 cannot validate them for "instant navigation" in dev. They are personal pages, never prerendered.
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

import type { Metadata } from "next";
import { EntryEditor } from "@/components/admin/content/entry-editor";
import { first, type SearchParams } from "@/lib/url";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

// Admin pages sit behind a client-side login guard (the admin shell shows a spinner until the user is known),
// so Next.js 16 cannot validate them for "instant navigation" in dev. They are personal pages, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Entry" };

async function EntryRouteContent({ params, searchParams }: { params: Promise<{ entryId: string }>; searchParams: Promise<SearchParams> }) {
  const { entryId } = await params;
  const sectionId = first((await searchParams).sectionId);
  return <EntryEditor entryId={entryId} sectionId={sectionId} />;
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function EntryRoute(props: ComponentProps<typeof EntryRouteContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <EntryRouteContent {...props} />
    </Suspense>
  );
}

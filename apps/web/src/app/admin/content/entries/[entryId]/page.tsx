import type { Metadata } from "next";
import { EntryEditor } from "@/components/admin/content/entry-editor";
import { first, type SearchParams } from "@/lib/url";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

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

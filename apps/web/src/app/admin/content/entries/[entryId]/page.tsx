import type { Metadata } from "next";
import { EntryEditor } from "@/components/admin/content/entry-editor";
import { first, type SearchParams } from "@/lib/url";

export const metadata: Metadata = { title: "Entry" };

export default async function EntryRoute({ params, searchParams }: { params: Promise<{ entryId: string }>; searchParams: Promise<SearchParams> }) {
  const { entryId } = await params;
  const sectionId = first((await searchParams).sectionId);
  return <EntryEditor entryId={entryId} sectionId={sectionId} />;
}

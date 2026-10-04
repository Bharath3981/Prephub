import type { Metadata } from "next";
import { EntriesPage } from "@/components/admin/content/entries-page";

export const metadata: Metadata = { title: "Entries" };

export default async function SectionEntriesRoute({ params }: { params: Promise<{ sectionId: string }> }) {
  const { sectionId } = await params;
  return <EntriesPage sectionId={sectionId} />;
}

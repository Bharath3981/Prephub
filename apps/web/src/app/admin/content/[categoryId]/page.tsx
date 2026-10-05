import type { Metadata } from "next";
import { SectionsPage } from "@/components/admin/content/sections-page";

export const metadata: Metadata = { title: "Sections" };

export default async function CategorySectionsRoute({ params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;
  return <SectionsPage categoryId={categoryId} />;
}

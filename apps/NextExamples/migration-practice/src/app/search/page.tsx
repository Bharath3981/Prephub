import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/SearchResults";
import { PageHeader, SkeletonCards } from "@/components/ui";

export const metadata: Metadata = { title: "Search" };

export default function Search() {
  return (
    <>
      <PageHeader title="Search" badge="Client-side">Results are fetched in your browser as you type.</PageHeader>
      {/* useSearchParams needs a Suspense boundary, otherwise the whole page could not be pre-rendered */}
      <Suspense fallback={<SkeletonCards />}>
        <SearchResults />
      </Suspense>
    </>
  );
}

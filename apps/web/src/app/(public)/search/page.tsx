import type { Metadata } from "next";
import Link from "next/link";
import { KindBadge, DifficultyBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/public/entry-card";
import { LiveSearch } from "@/components/public/live-search";
import { Pagination } from "@/components/public/pagination";
import { serverFetch } from "@/lib/api/server";
import type { SearchResult } from "@/lib/api/types";
import { first, intParam, entryPath, type SearchParams } from "@/lib/url";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

export const metadata: Metadata = { title: "Search", robots: { index: false } }; // result pages should not be indexed

async function SearchPageContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = first(sp.q)?.trim() ?? "";
  const results = q.length >= 2 ? await serverFetch<{ results: SearchResult[] }>("/api/v1/delivery/search", { query: { q, page: intParam(sp.page, 1), limit: 10 } }) : null;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight">Search</h1>
      <div className="mt-6">
        <LiveSearch initialQuery={q} />
        <p className="mt-2 text-sm text-muted">
          Words are matched by meaning (<em>closure</em> finds <em>closures</em>). Use &quot;quotes&quot; for an exact phrase and -word to exclude.
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {!results && <EmptyState title="Type at least two characters" />}
        {results && results.data.results.length === 0 && <EmptyState title={`Nothing found for “${q}”`}>Try a shorter or different word.</EmptyState>}
        {results?.data.results.map((r) => (
          <article key={entryPath(r)} className="rounded-xl border border-border bg-surface p-5">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <KindBadge kind={r.kind} />
              {r.difficulty && <DifficultyBadge difficulty={r.difficulty} />}
              <span className="text-xs text-muted">
                {r.categorySlug} / {r.sectionSlug}
              </span>
            </div>
            <h2 className="text-lg font-semibold">
              <Link href={entryPath(r)} className="hover:text-accent">
                {r.title}
              </Link>
            </h2>
            {/*
              The API HTML-escapes the excerpt and only adds <mark> around the matched words,
              so it is safe to inject.
            */}
            {r.snippet && <p className="mt-1.5 text-muted" dangerouslySetInnerHTML={{ __html: r.snippet }} />}
          </article>
        ))}
      </div>
      <Pagination basePath="/search" searchParams={sp} meta={results?.meta} />
    </div>
  );
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function SearchPage(props: ComponentProps<typeof SearchPageContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SearchPageContent {...props} />
    </Suspense>
  );
}

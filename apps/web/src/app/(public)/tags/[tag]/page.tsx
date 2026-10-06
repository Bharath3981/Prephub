import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { EntryCard } from "@/components/public/entry-card";
import { Pagination } from "@/components/public/pagination";
import { serverFetchOrNull } from "@/lib/api/server";
import type { DeliveryEntrySummary, DeliveryTag } from "@/lib/api/types";
import { intParam, type SearchParams } from "@/lib/url";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

type Props = { params: Promise<{ tag: string }>; searchParams: Promise<SearchParams> };

const load = (slug: string, page: number) =>
  serverFetchOrNull<{ tag: DeliveryTag; entries: DeliveryEntrySummary[] }>(`/api/v1/delivery/tags/${encodeURIComponent(slug)}`, {
    tags: ["content"],
    query: { page, limit: 10 },
  });

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { tag } = await params;
  const res = await load(tag, intParam((await searchParams).page, 1));
  if (!res) return { title: "Not found" };
  return { title: `#${res.data.tag.name}`, description: `Everything tagged ${res.data.tag.name}.`, alternates: { canonical: `/tags/${tag}` } };
}

async function TagPageContent({ params, searchParams }: Props) {
  const { tag: slug } = await params;
  const sp = await searchParams;
  const res = await load(slug, intParam(sp.page, 1));
  if (!res) notFound();
  const { tag, entries } = res.data;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Tags", href: "/tags" }, { label: `#${tag.name}` }]} />
      <h1 className="text-3xl font-bold tracking-tight">#{tag.name}</h1>
      <p className="mt-2 text-muted">
        {tag.entryCount} {tag.entryCount === 1 ? "entry" : "entries"} across all topics
      </p>
      <div className="mt-6 space-y-4">
        {entries.map((e) => (
          <EntryCard key={`${e.categorySlug}/${e.sectionSlug}/${e.slug}`} entry={e} showKind />
        ))}
      </div>
      <Pagination basePath={`/tags/${slug}`} searchParams={sp} meta={res.meta} />
    </div>
  );
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function TagPage(props: ComponentProps<typeof TagPageContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <TagPageContent {...props} />
    </Suspense>
  );
}

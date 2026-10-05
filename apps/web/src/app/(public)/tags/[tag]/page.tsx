import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { EntryCard } from "@/components/public/entry-card";
import { Pagination } from "@/components/public/pagination";
import { serverFetchOrNull } from "@/lib/api/server";
import type { DeliveryEntrySummary, DeliveryTag } from "@/lib/api/types";
import { intParam, type SearchParams } from "@/lib/url";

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

export default async function TagPage({ params, searchParams }: Props) {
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

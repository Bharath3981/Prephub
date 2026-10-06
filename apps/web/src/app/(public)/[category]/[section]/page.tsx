import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { EmptyState, EntryCard } from "@/components/public/entry-card";
import { FilterLinks } from "@/components/public/filters";
import { Pagination } from "@/components/public/pagination";
import { SectionShell } from "@/components/public/section-shell";
import { serverFetchOrNull } from "@/lib/api/server";
import type { DeliveryCategoryDetail, DeliveryEntrySummary } from "@/lib/api/types";
import { first, intParam, type SearchParams } from "@/lib/url";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

type Props = { params: Promise<{ category: string; section: string }>; searchParams: Promise<SearchParams> };

const loadCategory = (slug: string) =>
  serverFetchOrNull<{ category: DeliveryCategoryDetail }>(`/api/v1/delivery/categories/${encodeURIComponent(slug)}`, { tags: ["content"] });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: categorySlug, section: sectionSlug } = await params;
  const res = await loadCategory(categorySlug);
  const section = res?.data.category.sections.find((s) => s.slug === sectionSlug);
  if (!res || !section) return { title: "Not found" };
  return {
    title: `${section.name} · ${res.data.category.name}`,
    description: section.description ?? undefined,
    alternates: { canonical: `/${categorySlug}/${sectionSlug}` },
  };
}

async function SectionPageContent({ params, searchParams }: Props) {
  const { category: categorySlug, section: sectionSlug } = await params;
  const sp = await searchParams;
  const page = intParam(sp.page, 1);
  const difficulty = first(sp.difficulty);
  const q = first(sp.q)?.trim();

  const categoryRes = await loadCategory(categorySlug);
  const section = categoryRes?.data.category.sections.find((s) => s.slug === sectionSlug);
  if (!categoryRes || !section) notFound();
  const category = categoryRes.data.category;

  const list = await serverFetchOrNull<{ entries: DeliveryEntrySummary[] }>(
    `/api/v1/delivery/categories/${categorySlug}/sections/${sectionSlug}/entries`,
    { tags: ["content"], query: { page, limit: 10, difficulty, search: q } },
  );
  if (!list) notFound();
  const basePath = `/${categorySlug}/${sectionSlug}`;

  return (
    <SectionShell category={categorySlug} section={sectionSlug} sectionName={section.name} current={null}>
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: category.name, href: `/${category.slug}` }, { label: section.name }]} />
      <h1 className="text-3xl font-bold tracking-tight">{section.name}</h1>
      {section.description && <p className="mt-2 max-w-2xl text-lg text-muted">{section.description}</p>}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {section.kind === "QUESTION" ? (
          <FilterLinks
            label="Difficulty"
            param="difficulty"
            basePath={basePath}
            searchParams={sp}
            options={[
              { value: "EASY", label: "Easy" },
              { value: "MEDIUM", label: "Medium" },
              { value: "HARD", label: "Hard" },
            ]}
          />
        ) : (
          <span />
        )}
        <form action={basePath} role="search" className="sm:w-64">
          <input
            name="q"
            defaultValue={q}
            placeholder="Filter by title…"
            aria-label="Filter by title"
            className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-sm placeholder:text-muted"
          />
        </form>
      </div>

      <div className="mt-6 space-y-4">
        {list.data.entries.length === 0 && <EmptyState title="No entries match" >Try removing a filter.</EmptyState>}
        {list.data.entries.map((e) => (
          <EntryCard key={e.slug} entry={e} />
        ))}
      </div>
      <Pagination basePath={basePath} searchParams={sp} meta={list.meta} />
    </div>
    </SectionShell>
  );
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function SectionPage(props: ComponentProps<typeof SectionPageContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SectionPageContent {...props} />
    </Suspense>
  );
}

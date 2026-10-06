import type { Metadata } from "next";
import { EmptyState, EntryCard } from "@/components/public/entry-card";
import { FilterLinks } from "@/components/public/filters";
import { Pagination } from "@/components/public/pagination";
import { serverFetch } from "@/lib/api/server";
import type { DeliveryCategory, DeliveryEntrySummary, DeliveryTag } from "@/lib/api/types";
import { first, intParam, type SearchParams } from "@/lib/url";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

export const metadata: Metadata = {
  title: "Interview questions",
  description: "Every interview question across all topics, with filters.",
  alternates: { canonical: "/questions" },
};

async function QuestionsPageContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const [categories, tags, list] = await Promise.all([
    serverFetch<{ categories: DeliveryCategory[] }>("/api/v1/delivery/categories", { tags: ["content"] }),
    serverFetch<{ tags: DeliveryTag[] }>("/api/v1/delivery/tags", { tags: ["content"] }),
    serverFetch<{ entries: DeliveryEntrySummary[] }>("/api/v1/delivery/questions", {
      tags: ["content"],
      query: { page: intParam(sp.page, 1), limit: 10, category: first(sp.category), difficulty: first(sp.difficulty), tag: first(sp.tag), search: first(sp.q) },
    }),
  ]);

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Interview questions</h1>
      <p className="mt-2 text-muted">Every question from every topic. Filter, then work through them out loud.</p>

      <div className="mt-6 space-y-3">
        <FilterLinks
          label="Topic"
          param="category"
          basePath="/questions"
          searchParams={sp}
          options={categories.data.categories.map((c) => ({ value: c.slug, label: c.name }))}
        />
        <FilterLinks
          label="Difficulty"
          param="difficulty"
          basePath="/questions"
          searchParams={sp}
          options={[
            { value: "EASY", label: "Easy" },
            { value: "MEDIUM", label: "Medium" },
            { value: "HARD", label: "Hard" },
          ]}
        />
        <FilterLinks
          label="Tag"
          param="tag"
          basePath="/questions"
          searchParams={sp}
          options={tags.data.tags.map((t) => ({ value: t.slug, label: t.name }))}
        />
      </div>

      <div className="mt-6 space-y-4">
        {list.data.entries.length === 0 && <EmptyState title="No questions match these filters" />}
        {list.data.entries.map((e) => (
          <EntryCard key={`${e.categorySlug}/${e.sectionSlug}/${e.slug}`} entry={e} />
        ))}
      </div>
      <Pagination basePath="/questions" searchParams={sp} meta={list.meta} />
    </div>
  );
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function QuestionsPage(props: ComponentProps<typeof QuestionsPageContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <QuestionsPageContent {...props} />
    </Suspense>
  );
}

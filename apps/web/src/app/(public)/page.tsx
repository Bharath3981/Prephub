import Link from "next/link";
import { EmptyState, EntryCard } from "@/components/public/entry-card";
import { SearchForm } from "@/components/public/search-form";
import { TagChip } from "@/components/public/tag-chip";
import { serverFetch } from "@/lib/api/server";
import type { DeliveryCategory, DeliveryEntrySummary, DeliveryTag } from "@/lib/api/types";
import { getSiteSettings } from "@/lib/site";

// ISR: this page is generated once and refreshed in the background at most every 60 seconds.
export const revalidate = 60;

export default async function HomePage() {
  const [site, categories, questions, tags] = await Promise.all([
    getSiteSettings(),
    serverFetch<{ categories: DeliveryCategory[] }>("/api/v1/delivery/categories", { tags: ["content"] }),
    serverFetch<{ entries: DeliveryEntrySummary[] }>("/api/v1/delivery/questions", { tags: ["content"], query: { limit: 6 } }),
    serverFetch<{ tags: DeliveryTag[] }>("/api/v1/delivery/tags", { tags: ["content"], query: { limit: 16 } }),
  ]);
  const featured = categories.data.categories.slice(0, site["home.featuredCategories"]);

  return (
    <div className="space-y-14">
      <section className="mx-auto max-w-2xl py-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{site["site.name"]}</h1>
        <p className="mt-4 text-lg text-muted">{site["site.tagline"]}</p>
        <div className="mx-auto mt-8 max-w-xl">
          <SearchForm large />
        </div>
      </section>

      <section aria-labelledby="topics">
        <h2 id="topics" className="mb-4 text-xl font-semibold">
          Browse by topic
        </h2>
        {featured.length === 0 ? (
          <EmptyState title="No topics yet">An admin can create the first one in the admin console.</EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}`}
                className="group rounded-xl border border-border bg-surface p-5 transition-shadow hover:shadow-md"
              >
                <h3 className="text-lg font-semibold group-hover:text-accent">{c.name}</h3>
                {c.description && <p className="mt-1.5 line-clamp-3 text-muted">{c.description}</p>}
                <p className="mt-3 text-sm text-muted">
                  {c.sectionCount} {c.sectionCount === 1 ? "section" : "sections"} →
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {questions.data.entries.length > 0 && (
        <section aria-labelledby="questions">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 id="questions" className="text-xl font-semibold">
              Interview questions
            </h2>
            <Link href="/questions" className="text-sm text-accent hover:underline">
              See all →
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {questions.data.entries.map((e) => (
              <EntryCard key={`${e.categorySlug}/${e.sectionSlug}/${e.slug}`} entry={e} />
            ))}
          </div>
        </section>
      )}

      {tags.data.tags.length > 0 && (
        <section aria-labelledby="tags">
          <h2 id="tags" className="mb-4 text-xl font-semibold">
            Popular tags
          </h2>
          <div className="flex flex-wrap gap-2">
            {tags.data.tags.map((t) => (
              <TagChip key={t.slug} tag={t} count={t.entryCount} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

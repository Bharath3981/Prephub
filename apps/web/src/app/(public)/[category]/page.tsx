import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KindBadge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { EmptyState } from "@/components/public/entry-card";
import { serverFetch, serverFetchOrNull } from "@/lib/api/server";
import type { DeliveryCategory, DeliveryCategoryDetail } from "@/lib/api/types";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

type Props = { params: Promise<{ category: string }> };

/**
 * Cache Components needs at least one real URL here so the build can check the page for mistakes
 * (an empty list is an error). We pre-build every topic that exists; a topic created later is rendered
 * on its first visit and cached like the rest. The API must be running during `next build`.
 */
export async function generateStaticParams() {
  const { data } = await serverFetch<{ categories: DeliveryCategory[] }>("/api/v1/delivery/categories", { tags: ["content"] });
  return data.categories.map((c) => ({ category: c.slug }));
}

const load = (slug: string) =>
  serverFetchOrNull<{ category: DeliveryCategoryDetail }>(`/api/v1/delivery/categories/${encodeURIComponent(slug)}`, { tags: ["content"] });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const res = await load(slug);
  if (!res) return { title: "Not found" };
  const { category } = res.data;
  return { title: category.name, description: category.description ?? undefined, alternates: { canonical: `/${category.slug}` } };
}

async function CategoryPageContent({ params }: Props) {
  const { category: slug } = await params;
  const res = await load(slug);
  if (!res) notFound(); // renders the nearest not-found.tsx with a real 404 status
  const { category } = res.data;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: category.name }]} />
      <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
      {category.description && <p className="mt-2 max-w-2xl text-lg text-muted">{category.description}</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {category.sections.length === 0 && <EmptyState title="Nothing published here yet" />}
        {category.sections.map((s) => (
          <Link
            key={s.slug}
            href={`/${category.slug}/${s.slug}`}
            className="group rounded-xl border border-border bg-surface p-5 transition-shadow hover:shadow-md"
          >
            <KindBadge kind={s.kind} />
            <h2 className="mt-3 text-lg font-semibold group-hover:text-accent">{s.name}</h2>
            {s.description && <p className="mt-1 text-muted">{s.description}</p>}
            <p className="mt-3 text-sm text-muted">
              {s.entryCount} {s.entryCount === 1 ? "entry" : "entries"} →
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function CategoryPage(props: ComponentProps<typeof CategoryPageContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <CategoryPageContent {...props} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KindBadge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { EmptyState } from "@/components/public/entry-card";
import { serverFetchOrNull } from "@/lib/api/server";
import type { DeliveryCategoryDetail } from "@/lib/api/types";

export const revalidate = 60;

type Props = { params: Promise<{ category: string }> };

/**
 * Nothing is pre-built, but declaring this makes the route cacheable: the first visitor to each URL
 * triggers the render, the result is stored (ISR), and it is refreshed every `revalidate` seconds
 * or when an admin saves a change.
 */
export async function generateStaticParams() {
  return [];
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

export default async function CategoryPage({ params }: Props) {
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

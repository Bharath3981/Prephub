import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DifficultyBadge, KindBadge } from "@/components/ui/badge";
import { EditEntryLink } from "@/components/public/edit-entry-link";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { CodeBlocks } from "@/components/public/code-blocks";
import { EntryPager } from "@/components/public/section-shell";
import { StudyChecklist } from "@/components/public/study-checklist";
import { TagChip } from "@/components/public/tag-chip";
import { serverFetchOrNull } from "@/lib/api/server";
import type { DeliveryEntryDetail } from "@/lib/api/types";
import { parseChecklist } from "@/lib/checklist";
import { env } from "@/lib/env";
import { usesCodeEditor } from "@/lib/playground-link";
import { formatDate } from "@/lib/utils";
import { Suspense } from "react";

// The layout above blocks on purpose (see [section]/layout.tsx); the page opts out of the instant check the same way.
export const instant = false;

type Props = { params: Promise<{ category: string; section: string; entry: string }> };

/**
 * This page is rendered per request (not cached as HTML) because it can show an "Edit" icon to
 * signed-in editors, which needs the visitor's cookies. The expensive part, the API response, is
 * still cached by Next.js's data cache (60 s, purged on demand by tag), so most requests cost
 * little. Guests get exactly the same page as before, just without the edit icon.
 */

/**
 * Called by generateMetadata AND by the page. Next.js "memoizes" identical fetches during one
 * render, so the API is called once, not twice.
 */
const load = ({ category, section, entry }: { category: string; section: string; entry: string }) =>
  serverFetchOrNull<{ entry: DeliveryEntryDetail }>(
    `/api/v1/delivery/categories/${category}/sections/${section}/entries/${entry}`,
    { tags: ["content"] },
  );

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const res = await load(await params);
  if (!res) return { title: "Not found" };
  const e = res.data.entry;
  const path = `/${e.categorySlug}/${e.sectionSlug}/${e.slug}`;
  return {
    title: e.title,
    description: e.summary ?? undefined,
    alternates: { canonical: path },
    openGraph: { title: e.title, description: e.summary ?? undefined, type: "article", url: path, publishedTime: e.publishedAt, modifiedTime: e.updatedAt },
  };
}

/** Facts that depend on the kind of entry, taken from its `meta`. */
function KindMeta({ entry }: { entry: DeliveryEntryDetail }) {
  const meta = entry.meta ?? {};
  if (entry.kind === "QUESTION" && Array.isArray(meta.followUps) && meta.followUps.length > 0) {
    return (
      <aside className="mt-10 rounded-xl border border-border bg-surface p-5">
        <h2 className="font-semibold">Follow-up questions to expect</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          {(meta.followUps as string[]).map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </aside>
    );
  }
  if (entry.kind === "EXAMPLE" && (meta.scenario || meta.language)) {
    return (
      <aside className="mt-8 rounded-xl border border-border bg-surface p-5 text-sm text-muted">
        {typeof meta.scenario === "string" && <p><strong className="text-foreground">Scenario:</strong> {meta.scenario}</p>}
        {typeof meta.language === "string" && <p className="mt-1"><strong className="text-foreground">Language:</strong> {meta.language}</p>}
      </aside>
    );
  }
  return null;
}

export default async function EntryPage({ params }: Props) {
  const res = await load(await params);
  if (!res) notFound();
  const entry = res.data.entry;
  const meta = entry.meta ?? {};
  const checklist = parseChecklist(entry.meta);
  const url = `${env.SITE_URL}/${entry.categorySlug}/${entry.sectionSlug}/${entry.slug}`;

  // Structured data for search engines. "<" is escaped so the JSON can never close the script tag.
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: entry.title,
    description: entry.summary ?? undefined,
    datePublished: entry.publishedAt,
    dateModified: entry.updatedAt,
    mainEntityOfPage: url,
  }).replace(/</g, "\\u003c");

  return (
    <article className="max-w-3xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: entry.category.name, href: `/${entry.category.slug}` },
          { label: entry.section.name, href: `/${entry.category.slug}/${entry.section.slug}` },
          { label: entry.title },
        ]}
      />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <KindBadge kind={entry.kind} />
        {entry.difficulty && <DifficultyBadge difficulty={entry.difficulty} />}
        {typeof meta.readingMinutes === "number" && <span className="text-sm text-muted">{meta.readingMinutes} min read</span>}
      </div>
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{entry.title}</h1>
        {/* Server-rendered, and only present for a signed-in visitor who may edit entries. */}
        <Suspense fallback={null}>
          <EditEntryLink entryId={entry.id} />
        </Suspense>
      </div>
      {entry.summary && <p className="mt-3 text-lg text-muted">{entry.summary}</p>}
      <p className="mt-3 text-sm text-muted">Updated {formatDate(entry.updatedAt)}</p>

      {/*
        bodyHtml is produced by the API: Markdown converted and then sanitized with an allowlist
        (no scripts, no event handlers, no javascript: links). It is the one place we inject HTML.
      */}
      <div id="entry-body" className="prose-content mt-8" dangerouslySetInnerHTML={{ __html: entry.bodyHtml }} />
      {/* React and coding questions: the code blocks become a code editor view (and "Open in playground" for plain JavaScript). */}
      {usesCodeEditor(entry.category.slug, entry.section.slug) && <CodeBlocks targetId="entry-body" />}

      {/* A study checklist from the entry's meta (the Study Roadmap). Ticks live in the visitor's browser. */}
      {checklist && <StudyChecklist storageKey={`prephub:checklist:${entry.category.slug}/${entry.section.slug}`} groups={checklist} />}

      <KindMeta entry={entry} />

      {entry.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-1.5">
          {entry.tags.map((t) => (
            <TagChip key={t.slug} tag={t} />
          ))}
        </div>
      )}

      {entry.related.length > 0 && (
        <section className="mt-12 border-t border-border pt-6">
          <h2 className="font-semibold">Related</h2>
          <ul className="mt-3 space-y-2">
            {entry.related.map((r) => (
              <li key={`${r.categorySlug}/${r.sectionSlug}/${r.slug}`}>
                <Link href={`/${r.categorySlug}/${r.sectionSlug}/${r.slug}`} className="text-accent hover:underline">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Suspense fallback={null}>
        <EntryPager category={entry.category.slug} section={entry.section.slug} current={entry.slug} />
      </Suspense>
    </article>
  );
}

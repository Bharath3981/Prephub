import type { ReactNode } from "react";
import { SectionNavDesktop, SectionNavMobile } from "@/components/public/section-nav";
import { groupEntries, loadEntries } from "@/components/public/section-shell";
import { serverFetchOrNull } from "@/lib/api/server";
import type { DeliveryCategoryDetail } from "@/lib/api/types";

/**
 * The frame shared by a section's list page and all of its entries: the side panel plus the content beside it.
 *
 * It is a LAYOUT on purpose. A layout stays mounted while the visitor moves between the entries of the same
 * section, so the panel is not rebuilt: no flash of a loading skeleton, and its scroll position survives. (When
 * the panel was part of each page, every click replaced the whole page, panel included, by a fallback and then
 * rebuilt the panel scrolled to the top.) Only the content area changes between entries.
 *
 * No loading skeleton on purpose: moving around PrepHub's reading pages should feel like turning a page. While
 * the next page is prepared (a few ms, its data is cached) the current one simply stays on screen, as it did
 * before Next.js 16; `instant = false` is how Cache Components is told that blocking here is intended.
 */
export const instant = false;

async function SectionFrame({ params, children }: { params: Promise<{ category: string; section: string }>; children: ReactNode }) {
  const { category, section } = await params;
  const [entries, categoryRes] = await Promise.all([
    loadEntries(category, section),
    serverFetchOrNull<{ category: DeliveryCategoryDetail }>(`/api/v1/delivery/categories/${encodeURIComponent(category)}`, { tags: ["content"] }).catch(() => null),
  ]);
  const sectionName = categoryRes?.data.category.sections.find((s) => s.slug === section)?.name;

  // A section with a single entry has nothing to navigate, and an unknown section is a 404 raised by the page itself.
  if (entries.length < 2 || !sectionName) return <>{children}</>;

  const groups = groupEntries(entries).map((g) => ({ heading: g.heading, items: g.items.map((e) => ({ slug: e.slug, title: e.title })) }));
  const nav = { category, section, sectionName, groups };

  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      <aside className="hidden lg:block">
        <SectionNavDesktop {...nav} />
      </aside>
      <SectionNavMobile {...nav} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export default function SectionLayout({ children, params }: { children: ReactNode; params: Promise<{ category: string; section: string }> }) {
  return <SectionFrame params={params}>{children}</SectionFrame>;
}

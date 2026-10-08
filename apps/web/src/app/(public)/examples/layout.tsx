import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ExamplesNavDesktop, ExamplesNavMobile, type NavTechnology } from "@/components/examples/examples-nav";
import { TECHNOLOGIES } from "@/lib/examples";

// Not indexed for now (and not in the sitemap): the demos are being polished.
export const metadata: Metadata = { title: { default: "Examples", template: "%s · Examples" }, robots: { index: false, follow: true } };

const NAV: NavTechnology[] = TECHNOLOGIES.map((t) => ({ slug: t.slug, name: t.name, live: t.status === "live", demos: t.demos.map((d) => ({ slug: d.slug, title: d.title })) }));

/** The frame of every example page: a side navigation (technology → demos) and the demo beside it. It stays mounted between demos. */
export default function ExamplesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      <aside className="hidden lg:block">
        <ExamplesNavDesktop technologies={NAV} />
      </aside>
      <ExamplesNavMobile technologies={NAV} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

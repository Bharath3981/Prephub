import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { findTechnology } from "@/lib/examples";

export const metadata: Metadata = { title: "JavaScript" };

export default function JavaScriptExamples() {
  const tech = findTechnology("javascript")!;
  return (
    <div>
      <Breadcrumbs items={[{ label: "Examples", href: "/examples" }, { label: tech.name }]} />
      <h1 className="text-3xl font-bold tracking-tight">{tech.name} examples</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">{tech.description}</p>
      <div className="mt-8 space-y-4">
        {tech.demos.map((d) => (
          <article key={d.slug} className="rounded-xl border border-border bg-surface p-5">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge>{d.level}</Badge>
              <span className="text-sm text-muted">{d.concept}</span>
            </div>
            <h2 className="text-lg font-semibold">
              <Link href={`/examples/${tech.slug}/${d.slug}`} className="hover:text-accent">
                {d.title}
              </Link>
            </h2>
            <p className="mt-1 text-muted">{d.summary}</p>
            <p className="mt-3 flex flex-wrap gap-4 text-sm">
              <Link href={`/examples/${tech.slug}/${d.slug}`} className="text-accent hover:underline">
                Open the demo →
              </Link>
              {d.lesson && (
                <Link href={d.lesson} className="text-accent hover:underline">
                  Read the lesson →
                </Link>
              )}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

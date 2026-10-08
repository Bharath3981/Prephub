import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import type { ExampleDemo, Technology } from "@/lib/examples";

/** The top of every demo: where you are, what it teaches, and the steps to follow. */
export function DemoHeader({ tech, demo }: { tech: Technology; demo: ExampleDemo }) {
  return (
    <header>
      <Breadcrumbs items={[{ label: "Examples", href: "/examples" }, { label: tech.name, href: `/examples/${tech.slug}` }, { label: demo.title }]} />
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Badge>{demo.level}</Badge>
        <span className="text-sm text-muted">{demo.concept}</span>
        {demo.lesson && (
          <Link href={demo.lesson} className="text-sm text-accent hover:underline">
            Read the lesson →
          </Link>
        )}
      </div>
      <h1 className="text-3xl font-bold tracking-tight">{demo.title}</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">{demo.summary}</p>

      <section aria-label="What to do" className="mt-6 rounded-xl border border-border bg-surface p-5">
        <h2 className="font-semibold">What to do</h2>
        <ol className="mt-3 space-y-3">
          {demo.steps.map((step, i) => (
            <li key={step.action} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-strong">{i + 1}</span>
              <div>
                <p>{step.action}</p>
                <p className="text-sm text-muted">
                  <strong className="font-medium text-foreground">You should see:</strong> {step.expect}
                </p>
              </div>
            </li>
          ))}
        </ol>
        {demo.notes?.map((n) => (
          <p key={n} className="mt-4 border-t border-border pt-3 text-sm text-muted">
            {n}
          </p>
        ))}
      </section>
    </header>
  );
}

import Link from "next/link";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { TECHNOLOGIES } from "@/lib/examples";

export default function ExamplesHub() {
  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Examples" }]} />
      <h1 className="text-3xl font-bold tracking-tight">Examples</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">Runnable demos. Open one, follow the steps, and watch the concept happen in the page itself.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TECHNOLOGIES.map((t) => {
          const card = (
            <>
              <h2 className="text-lg font-semibold group-hover:text-accent">{t.name}</h2>
              <p className="mt-1.5 text-muted">{t.description}</p>
              <p className="mt-3 text-sm text-muted">{t.status === "live" ? `${t.demos.length} ${t.demos.length === 1 ? "demo" : "demos"} →` : "Coming soon"}</p>
            </>
          );
          return t.status === "live" ? (
            <Link key={t.slug} href={`/examples/${t.slug}`} className="group rounded-xl border border-border bg-surface p-5 transition-shadow hover:shadow-md">
              {card}
            </Link>
          ) : (
            <div key={t.slug} className="rounded-xl border border-dashed border-border bg-surface p-5 opacity-70">
              {card}
            </div>
          );
        })}
      </div>
    </div>
  );
}

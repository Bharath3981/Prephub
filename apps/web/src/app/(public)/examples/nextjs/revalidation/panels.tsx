import { Suspense } from "react";
import { connection } from "next/server";
import { getMenu } from "./data";
import { liveState } from "./store";

/** What visitors see: the CACHED copy. */
async function CachedCard({ page }: { page: string }) {
  const menu = await getMenu();
  return (
    <div className="rounded-xl border border-border bg-surface p-4" data-testid={`cache-${page}`}>
      <p className="text-sm text-muted">What visitors see on the {page} page (from the cache)</p>
      <p className="mt-1 text-3xl font-bold">
        <span data-testid={`cache-price-${page}`}>{menu.price}</span> <span className="text-base font-medium text-muted">for {menu.item}</span>
      </p>
      <p className="mt-2 text-sm text-muted">
        version <strong data-testid={`cache-version-${page}`}>{menu.version}</strong> · cached at <strong data-testid={`cache-at-${page}`}>{menu.cachedAt}</strong> UTC · filled in {menu.loadMs} ms
      </p>
    </div>
  );
}

/** What is really in the database right now (read live, never cached). */
async function LiveCard() {
  await connection(); // request time: never part of the prerendered shell
  const s = liveState();
  return (
    <div className="rounded-xl border border-dashed border-border bg-background p-4">
      <p className="text-sm text-muted">What is really in the database now (live)</p>
      <p className="mt-1 text-3xl font-bold">
        <span data-testid="live-price">{s.price}</span> <span className="text-base font-medium text-muted">version {s.version}</span>
      </p>
    </div>
  );
}

export function Panels({ page }: { page: string }) {
  const fallback = <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Suspense fallback={fallback}>
        <LiveCard />
      </Suspense>
      <Suspense fallback={fallback}>
        <CachedCard page={page} />
      </Suspense>
    </div>
  );
}

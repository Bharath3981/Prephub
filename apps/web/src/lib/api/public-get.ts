import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { errorFromResponse } from "./errors";
import { getWithRetry } from "./fetch-retry";

/**
 * cacheComponents = TRUE version: the ONLY place public API data is cached (Next.js 16 "use cache").
 * The cache key is the arguments: same url + revalidate + tags = same cached entry.
 *  - cacheLife: fresh for `revalidate` seconds, then served stale while a refresh runs in the background
 *    (stale-while-revalidate, like ISR did); `expire` is the hard limit for an entry nobody refreshed.
 *  - cacheTag: lets revalidateTag("content") purge it (see app/actions.ts).
 * It returns plain data ({ status, body }) so 404/422 are cached too, but THROWS on 5xx/network errors,
 * and a thrown error is never cached: the next visitor simply retries.
 *
 * next.config.ts swaps this file for public-get.off.ts when CACHE_COMPONENTS=false (the comparison lab).
 */
export async function cachedPublicGet(url: string, revalidate: number, tags: string[]): Promise<{ status: number; body: unknown }> {
  "use cache";
  cacheLife({ stale: Math.min(revalidate, 30), revalidate, expire: Math.max(revalidate * 60, 3600) });
  cacheTag(...tags);
  const res = await getWithRetry(url, { headers: { accept: "application/json" } });
  if (res.status >= 500) throw await errorFromResponse(res);
  return { status: res.status, body: await res.json().catch(() => null) };
}

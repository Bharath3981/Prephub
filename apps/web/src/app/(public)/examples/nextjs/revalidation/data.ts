import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readMenuFromDb } from "./store";

/**
 * The cached read used by BOTH demo pages. One cache entry, labelled with the tag "menu".
 *  - cacheLife is the time-based rule: considered old after 20 s, dropped after 2 minutes.
 *  - cacheTag is the name you use to refresh it on demand.
 * (An expire under 5 minutes keeps it out of the static shell, so it is cached at request time and the demo behaves the same on every visit.)
 */
export async function getMenu() {
  "use cache";
  cacheTag("menu");
  cacheLife({ stale: 30, revalidate: 20, expire: 120 });
  const startedAt = Date.now();
  const row = await readMenuFromDb();
  return { ...row, cachedAt: new Date().toISOString().slice(11, 19), loadMs: Date.now() - startedAt };
}

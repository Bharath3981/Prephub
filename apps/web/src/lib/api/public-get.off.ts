import "server-only";
import { errorFromResponse } from "./errors";
import { getWithRetry } from "./fetch-retry";

/**
 * cacheComponents = FALSE version (the classic Next.js 15 way): caching is decided by the fetch options.
 * `next: { revalidate, tags }` stores the response in the Data Cache; the page that uses it becomes
 * static/ISR unless something else (searchParams, cookies...) makes the route dynamic.
 * Same inputs and outputs as public-get.ts, so serverFetch does not care which one it gets.
 */
export async function cachedPublicGet(url: string, revalidate: number, tags: string[]): Promise<{ status: number; body: unknown }> {
  const res = await getWithRetry(url, { headers: { accept: "application/json" }, next: { revalidate, tags } } as RequestInit);
  if (res.status >= 500) throw await errorFromResponse(res);
  return { status: res.status, body: await res.json().catch(() => null) };
}

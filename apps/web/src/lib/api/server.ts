import "server-only";
import { env } from "@/lib/env";
import { ApiRequestError, errorFromResponse } from "./errors";
import type { ApiSuccess, PaginationMeta } from "./types";

interface ServerFetchOptions {
  /** Seconds the response may be reused (ISR). Default 60. Ignored when `cookie` is given. */
  revalidate?: number | false;
  /** Cache tags, so a content change can purge exactly these pages (revalidateTag). */
  tags?: string[];
  /** Forward the visitor's cookies: the response is personal, so it is never cached. */
  cookie?: string;
  query?: Record<string, string | number | undefined>;
}

/**
 * Calls the API from the server (Server Components, server actions). Public responses are cached
 * with Next.js's data cache and refreshed every `revalidate` seconds or on demand by tag.
 */
export async function serverFetch<T, M = PaginationMeta>(
  path: string,
  options: ServerFetchOptions = {},
): Promise<ApiSuccess<T, M>> {
  const url = new URL(path, env.API_URL);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const init: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } = {
    headers: { accept: "application/json", ...(options.cookie && { cookie: options.cookie }) },
    ...(options.cookie
      ? { cache: "no-store" as const }
      : { next: { revalidate: options.revalidate ?? 60, tags: options.tags } }),
  };

  // One retry after a short pause: the API restarting (dev watch mode, a deploy) or a dropped
  // connection should not turn into an error page for the visitor.
  let res: Response | undefined;
  for (let attempt = 0; attempt < 2 && !res; attempt++) {
    try {
      const r = await fetch(url, init);
      if (r.status >= 500 && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      res = r;
    } catch {
      if (attempt === 1) throw new ApiRequestError(0, "NETWORK", "The API is not reachable");
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }
  if (!res) throw new ApiRequestError(0, "NETWORK", "The API is not reachable");
  if (!res.ok) throw await errorFromResponse(res);
  return (await res.json()) as ApiSuccess<T, M>;
}

/**
 * Fetches, but answers `null` when the thing does not exist, so a page can call notFound() instead
 * of crashing. A 422 counts too: an address like /favicon.ico is not a valid category slug, and to
 * a visitor "invalid" and "missing" are the same page.
 */
export async function serverFetchOrNull<T, M = PaginationMeta>(
  path: string,
  options: ServerFetchOptions = {},
): Promise<ApiSuccess<T, M> | null> {
  try {
    return await serverFetch<T, M>(path, options);
  } catch (err) {
    if (err instanceof ApiRequestError && (err.status === 404 || err.status === 422)) return null;
    throw err;
  }
}

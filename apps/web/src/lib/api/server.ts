import "server-only";
import { getWithRetry } from "@/lib/api/fetch-retry";
import { cachedPublicGet } from "@/lib/api/public-get";
import { env } from "@/lib/env";
import { ApiRequestError, errorFromResponse } from "./errors";
import type { ApiSuccess, PaginationMeta } from "./types";

interface ServerFetchOptions {
  /** Seconds the response stays fresh. Default 60. Ignored when `cookie` is given. */
  revalidate?: number;
  /** Cache tags, so a content change can purge exactly these pages (revalidateTag). */
  tags?: string[];
  /** Forward the visitor's cookies: the response is personal, so it is never cached. */
  cookie?: string;
  query?: Record<string, string | number | undefined>;
}

/**
 * Calls the API from the server (Server Components, server actions). Public responses go through the
 * cache above and are refreshed every `revalidate` seconds or on demand by tag. A call WITH cookies is
 * personal: it is never cached, and reading it makes the surrounding component dynamic.
 */
export async function serverFetch<T, M = PaginationMeta>(
  path: string,
  options: ServerFetchOptions = {},
): Promise<ApiSuccess<T, M>> {
  const url = new URL(path, env.API_URL);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  if (options.cookie) {
    const res = await getWithRetry(url.toString(), { headers: { accept: "application/json", cookie: options.cookie }, cache: "no-store" });
    if (!res.ok) throw await errorFromResponse(res);
    return (await res.json()) as ApiSuccess<T, M>;
  }

  const { status, body } = await cachedPublicGet(url.toString(), options.revalidate || 60, options.tags ?? []);
  if (status < 200 || status >= 300) {
    const e = (body as { error?: { code?: string; message?: string; details?: unknown; requestId?: string } } | null)?.error;
    throw new ApiRequestError(status, e?.code ?? "UNKNOWN", e?.message ?? "Request failed", e?.details, e?.requestId);
  }
  return body as ApiSuccess<T, M>;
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

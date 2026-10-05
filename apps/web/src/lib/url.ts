export type SearchParams = Record<string, string | string[] | undefined>;

/** A query value is a string, or a list when the parameter is repeated; we want the first. */
export const first = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

/** "?page=abc" or "?page=-5" must not break the page: clamp to a sane integer. */
export const intParam = (value: string | string[] | undefined, fallback: number, min = 1, max = 10_000): number => {
  const n = Number.parseInt(first(value) ?? "", 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : fallback;
};

/** Builds "/path?a=1&b=2", leaving out empty values. */
export const buildHref = (path: string, params: Record<string, string | number | null | undefined>): string => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `${path}?${qs}` : path;
};

export const entryPath = (e: { categorySlug: string; sectionSlug: string; slug: string }): string =>
  `/${e.categorySlug}/${e.sectionSlug}/${e.slug}`;

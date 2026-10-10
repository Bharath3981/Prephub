export type Item = { id: number; title: string };
const TOTAL = 87;

/**
 * A fake paginated API using a cursor (the id after which to continue). It takes 400 ms. When `failPage3` is true the request for the third
 * page fails once, to show the error and retry state.
 */
export async function fetchPage(cursor: number, limit: number, failPage3: boolean): Promise<{ items: Item[]; nextCursor: number | null }> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  if (failPage3 && cursor === limit * 2 && !failedOnce.has(cursor)) {
    failedOnce.add(cursor);
    throw new Error("Network error");
  }
  const items = Array.from({ length: Math.max(0, Math.min(limit, TOTAL - cursor)) }, (_, i) => ({ id: cursor + i + 1, title: `Item ${cursor + i + 1}` }));
  const next = cursor + items.length;
  return { items, nextCursor: next < TOTAL ? next : null };
}
const failedOnce = new Set<number>();
export const resetFailures = () => failedOnce.clear();

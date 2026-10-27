import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * useInfiniteScroll: load a paged list from an API, first page when the component opens, and the next page every time an
 * element near the end of the list scrolls into view.
 *
 *   const sentinel = useRef<HTMLDivElement>(null);
 *   const { items, loading, hasMore, error, retry } = useInfiniteScroll<Post>({
 *     url: "https://example.com/posts",
 *     page: 1,                              // the first page to load
 *     limit: 10,                            // items per page
 *     parse: (json) => json as Post[],      // turns ONE page of the response into items; called for the first page and for every next page
 *     ref: sentinel,                        // an empty element under the list
 *   });
 *   ...
 *   <ul>{items.map(...)}</ul>
 *   <div ref={sentinel} />
 *
 * How it works: the page number is state, and an effect fetches whatever page it is. An IntersectionObserver watches `ref`; when the
 * element is on screen it asks for the next page (page + 1), which runs the same effect again.
 */
export interface UseInfiniteScrollOptions<T> {
  /** The address of the list WITHOUT the paging: the hook adds the page and the limit to it. */
  url: string;
  /** The first page to load. Default 1. */
  page?: number;
  /** How many items one page holds. A page with fewer items is the last one. */
  limit: number;
  /** Turns the JSON of one page into its items. It is called once for the first page and once for every page loaded by scrolling. */
  parse: (json: unknown) => T[];
  /** The element to watch (put it under the list). */
  ref: RefObject<Element | null>;
  /** The query-string names the API uses for the page and the limit. Default "page" and "limit". */
  pageParam?: string;
  limitParam?: string;
  /** Start loading when the element is this close to the screen, for example "200px". Default "0px". */
  rootMargin?: string;
}

export function useInfiniteScroll<T>({ url, page: firstPage = 1, limit, parse, ref, pageParam = "page", limitParam = "limit", rootMargin = "0px" }: UseInfiniteScrollOptions<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(firstPage);
  const [loading, setLoading] = useState(true); // true from the start: the first page is being loaded
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0); // "retry" runs the same page again

  // Always call the LATEST parse function, even when the caller passes a new one on every render (that must not restart the loading).
  const latestParse = useRef(parse);
  useEffect(() => {
    latestParse.current = parse;
  });

  // A different address or page size is a different list: start again from the first page.
  useEffect(() => {
    setItems([]);
    setPage(firstPage);
    setHasMore(true);
    setError(null);
    setLoading(true);
  }, [url, limit, firstPage]);

  // Load the current page. Cancelling in the cleanup means a slow old answer can never be added after a newer one.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const address = new URL(url, window.location.href);
    address.searchParams.set(pageParam, String(page));
    address.searchParams.set(limitParam, String(limit));

    fetch(address, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`The server answered ${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then((json) => {
        const pageItems = latestParse.current(json); // <- the parse function: called for the first page and for every page after it
        setItems((current) => [...current, ...pageItems]); // add to the end, never replace
        setHasMore(pageItems.length === limit); // a short page means that was the last one
        setLoading(false);
      })
      .catch((err: Error) => {
        if (err.name === "AbortError") return; // cancelled on purpose
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [url, limit, pageParam, limitParam, page, attempt]);

  // Watch the element. While a page is loading, after the last page, or after an error nobody watches, so it cannot ask twice.
  // A new observer reports at once if the element is already on screen, so a short list keeps loading until the screen is full.
  useEffect(() => {
    const element = ref.current;
    if (!element || loading || !hasMore || error) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setPage((current) => current + 1);
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, loading, hasMore, error, rootMargin]);

  return { items, page, loading, hasMore, error, retry: () => setAttempt((n) => n + 1) };
}

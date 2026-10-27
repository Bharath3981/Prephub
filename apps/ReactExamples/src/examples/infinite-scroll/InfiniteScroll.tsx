import { useRef, useState } from "react";
import { useInfiniteScroll } from "./useInfiniteScroll";

interface RawPost {
  id: number;
  title: string;
  body: string;
}
interface Post {
  id: number;
  title: string;
}

/**
 * Uses the reusable hook from useInfiniteScroll.ts. This file only says WHAT to load and how to draw it:
 *   - the address of a free fake API (100 posts) and the names it uses for the page and the limit
 *   - `parse`: how one page of its answer becomes the items we show
 *   - `ref`: the empty element under the list
 */
export function InfiniteScroll() {
  const sentinel = useRef<HTMLDivElement>(null);
  const [parsedPages, setParsedPages] = useState(0); // only to SHOW that parse runs for the first page and for every scroll

  const { items, loading, hasMore, error, retry } = useInfiniteScroll<Post>({
    url: "https://jsonplaceholder.typicode.com/posts",
    page: 1,
    limit: 10,
    pageParam: "_page",
    limitParam: "_limit",
    ref: sentinel,
    parse: (json) => {
      setParsedPages((count) => count + 1);
      return (json as RawPost[]).map((post) => ({ id: post.id, title: post.title })); // keep only what the screen needs
    },
  });

  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        The first page loads when this page opens; every time the empty box under the list comes into view, the next page is loaded. Each answer goes through the{" "}
        <code>parse</code> function you give the hook.
      </p>
      <p className="text-sm font-medium" aria-live="polite">
        Items: {items.length} · parse called: {parsedPages} time(s)
      </p>

      <ul className="grid gap-2">
        {items.map((post) => (
          <li key={post.id} className="rounded-lg border border-slate-200 p-4 text-sm">
            {post.id}. {post.title}
          </li>
        ))}
      </ul>

      <div ref={sentinel} className="min-h-12 text-center text-sm text-slate-500">
        {loading && "Loading..."}
        {error && (
          <span className="text-red-700">
            Could not load: {error}.{" "}
            <button className="underline" onClick={retry}>
              Try again
            </button>
          </span>
        )}
        {!loading && !hasMore && !error && `That is all ${items.length} items.`}
      </div>
    </div>
  );
}

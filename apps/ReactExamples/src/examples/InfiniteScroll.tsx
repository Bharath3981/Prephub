import { useEffect, useRef, useState } from "react";

const PAGE_SIZE = 10;

interface Post {
  id: number;
  title: string;
}

// ---------------------------------------------------------------------------------------------
// INFINITE SCROLL in two steps:
//   1. Load a page whenever `page` changes, and ADD it to the list.
//   2. Put an empty box (the "sentinel") under the list. An IntersectionObserver tells us when it is on screen: then page + 1.
// ---------------------------------------------------------------------------------------------
function useInfiniteScroll() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true); // true from the start: page 1 is being loaded
  const [hasMore, setHasMore] = useState(true);
  const sentinel = useRef<HTMLDivElement>(null);

  // Step 1: load the current page (a free fake API with 100 posts).
  useEffect(() => {
    let ignore = false; // in development React runs this effect twice; without this flag page 1 would be added twice
    setLoading(true);
    fetch(`https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=${PAGE_SIZE}`)
      .then((response) => response.json() as Promise<Post[]>)
      .then((newPosts) => {
        if (ignore) return;
        setPosts((current) => [...current, ...newPosts]); // add to the end, never replace
        setHasMore(newPosts.length === PAGE_SIZE); // fewer than a full page: that was the last one
        setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [page]);

  // Step 2: watch the sentinel. While a page is loading (or there is no more), nobody watches: so it cannot ask twice.
  useEffect(() => {
    if (loading || !hasMore) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setPage((current) => current + 1);
    });
    observer.observe(sentinel.current!);
    return () => observer.disconnect();
  }, [loading, hasMore]);

  return { posts, loading, hasMore, sentinel };
}

export function InfiniteScroll() {
  const { posts, loading, hasMore, sentinel } = useInfiniteScroll();

  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">Scroll down: when the empty box under the list comes into view, the next 10 posts are loaded.</p>

      <ul className="grid gap-2">
        {posts.map((post) => (
          <li key={post.id} className="rounded-lg border border-slate-200 p-4 text-sm">
            {post.id}. {post.title}
          </li>
        ))}
      </ul>

      <div ref={sentinel} className="min-h-12 text-center text-sm text-slate-500">
        {loading ? "Loading..." : !hasMore && `That is all ${posts.length} posts.`}
      </div>
    </div>
  );
}

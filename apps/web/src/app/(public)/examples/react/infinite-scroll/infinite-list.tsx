"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPage, resetFailures, type Item } from "./api";

const PAGE_SIZE = 20;

export function InfiniteList() {
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [done, setDone] = useState(false);
  const [requests, setRequests] = useState(0);
  const [failPage3, setFailPage3] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLLIElement>(null);

  // Refs hold the latest values so the observer callback never reads stale state, and `loading` blocks duplicate requests.
  const cursor = useRef(0);
  const loading = useRef(false);
  const failRef = useRef(failPage3);
  failRef.current = failPage3;
  const statusRef = useRef(status);
  statusRef.current = status;

  const loadMore = useCallback(async () => {
    if (loading.current || cursor.current === -1) return; // already loading, or no more pages
    loading.current = true;
    setStatus("loading");
    setRequests((n) => n + 1);
    try {
      const page = await fetchPage(cursor.current, PAGE_SIZE, failRef.current);
      setItems((prev) => [...prev, ...page.items]);
      cursor.current = page.nextCursor ?? -1;
      setDone(page.nextCursor === null);
      setStatus("idle");
    } catch {
      setStatus("error"); // stop here: do not retry in a loop, let the user decide
    } finally {
      loading.current = false;
    }
  }, []);

  useEffect(() => {
    const root = containerRef.current;
    const sentinel = sentinelRef.current;
    if (!root || !sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && statusRef.current !== "error") void loadMore();
      },
      { root, rootMargin: "100px" }, // start loading a little before the end is reached
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  function reset() {
    cursor.current = 0;
    loading.current = false;
    resetFailures();
    setItems([]);
    setDone(false);
    setRequests(0);
    setStatus("idle");
    containerRef.current?.scrollTo({ top: 0 });
    void loadMore();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" data-testid="inf-fail" checked={failPage3} onChange={(e) => { setFailPage3(e.target.checked); reset(); }} />
          Make the third page fail once
        </label>
        <button type="button" onClick={reset} className="rounded-lg border border-border bg-surface px-3 py-1.5 hover:border-accent">
          Start over
        </button>
        <span className="text-muted">
          Items: <strong data-testid="inf-items" className="text-foreground">{items.length}</strong> · Requests: <strong data-testid="inf-requests" className="text-foreground">{requests}</strong>
        </span>
      </div>

      <div ref={containerRef} data-testid="inf-container" className="h-80 max-w-md overflow-y-auto rounded-xl border border-border bg-surface" tabIndex={0} aria-label="Items list">
        <ul>
          {items.map((item) => (
            <li key={item.id} className="border-b border-border px-4 py-3 text-sm last:border-b-0">
              {item.title}
            </li>
          ))}
          <li ref={sentinelRef} className="px-4 py-3 text-center text-sm text-muted" aria-live="polite">
            {status === "loading" && "Loading more…"}
            {status === "error" && (
              <span className="text-danger">
                Could not load.{" "}
                <button type="button" data-testid="inf-retry" className="underline" onClick={() => void loadMore()}>
                  Retry
                </button>
              </span>
            )}
            {status === "idle" && done && "You have reached the end."}
            {status === "idle" && !done && (
              <button type="button" className="underline" onClick={() => void loadMore()}>
                Load more
              </button>
            )}
          </li>
        </ul>
      </div>
    </div>
  );
}

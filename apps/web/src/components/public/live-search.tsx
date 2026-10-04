"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

/**
 * Search-as-you-type on the results page. The input is local state (instant, no lag); the URL
 * (?q=) follows 350 ms after the visitor stops typing, and the Server Component re-renders with
 * the new results. The URL stays the single source of truth, so results are shareable.
 */
export function LiveSearch({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [text, setText] = useState(initialQuery);
  const debounced = useDebouncedValue(text.trim(), 350);

  useEffect(() => {
    if (debounced === initialQuery) return;
    router.replace(debounced.length >= 2 ? `/search?q=${encodeURIComponent(debounced)}` : "/search", { scroll: false });
  }, [debounced, initialQuery, router]);

  return (
    <input
      type="search"
      value={text}
      onChange={(e) => setText(e.target.value)}
      autoFocus
      aria-label="Search"
      placeholder='Try: closure, "event loop", async -promise'
      className="h-12 w-full rounded-lg border border-border bg-surface px-4 text-base placeholder:text-muted"
    />
  );
}

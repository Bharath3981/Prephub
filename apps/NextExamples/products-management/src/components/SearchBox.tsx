"use client"; // it keeps the typed text in state and uses the router, so it must run in the browser

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

// The search box of the Products page. A Client Component, because it has state and reacts to every key press.
//
// How the filtering works:
//  1. The text is kept in state, so the box always shows what you type (never delayed).
//  2. When you stop typing for 300 ms, the text is put in the URL: /products?q=mouse. (This wait is called a debounce:
//     without it, every key press would ask the server for a new page.)
//  3. The Products page is a Server Component. It reads ?q=... and renders the filtered table.
// The text lives in the URL, so a reload keeps the search, and the link can be shared.
export function SearchBox({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [text, setText] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();
  const lastSearched = useRef(initialQuery); // the text that is already in the URL, so the same search is not repeated

  useEffect(() => {
    const timer = setTimeout(() => {
      const query = text.trim();
      if (query === lastSearched.current) return;
      lastSearched.current = query;
      // A transition keeps the current table on the screen until the new one is ready (no flash of "Loading...").
      startTransition(() => {
        router.replace(query ? `/products?q=${encodeURIComponent(query)}` : "/products", { scroll: false });
      });
    }, 300);
    return () => clearTimeout(timer); // typing again cancels the waiting search, so only the last text is searched
  }, [text, router]);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "12px 0" }}>
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Search by name or category"
        aria-label="Search products"
        style={{ padding: "6px 10px", border: "1px solid #ccc", borderRadius: 6, width: 280 }}
      />
      {isPending && <small>Searching...</small>}
    </div>
  );
}

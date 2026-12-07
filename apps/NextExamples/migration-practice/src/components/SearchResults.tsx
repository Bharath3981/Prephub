"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation"; // was: router.query
import { useEffect, useState } from "react";
import { SkeletonCards } from "@/components/ui";
import type { Product } from "@/lib/data";

// Client-side rendering: the query lives in the URL, data is fetched in the browser from an API route.
export function SearchResults() {
  const q = useSearchParams().get("q") ?? ""; // no isReady in the App Router: it is available straight away
  const [result, setResult] = useState<{ q: string; products: Product[] } | null>(null);
  const loading = result?.q !== q; // the results on screen belong to another query, or there are none yet

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/products?q=${encodeURIComponent(q)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((products: Product[]) => setResult({ q, products }))
      .catch((err: Error) => {
        if (err.name !== "AbortError") console.error(err);
      });
    return () => controller.abort();
  }, [q]);

  return (
    <>
      <input
        className="input mb-6 max-w-md"
        value={q}
        placeholder="Search products"
        aria-label="Search products"
        onChange={(e) => {
          const value = e.target.value;
          // was: router.replace(..., { shallow: true }). history.replaceState changes the URL with no server request,
          // and useSearchParams sees the change.
          window.history.replaceState(null, "", value ? `/search?q=${encodeURIComponent(value)}` : "/search");
        }}
      />
      {loading ? (
        <SkeletonCards />
      ) : result.products.length === 0 ? (
        <p className="card text-slate-600">No products match “{q}”.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.products.map((p) => (
            <Link key={p.id} href={`/products/${p.id}`} className="card-link">
              <span className="mr-2 text-2xl">{p.icon}</span>
              {p.name} <span className="font-semibold text-indigo-600">${p.price}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

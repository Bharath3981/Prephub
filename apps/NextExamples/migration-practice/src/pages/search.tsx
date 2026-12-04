import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/data";

// Client-side rendering: the query lives in the URL, data is fetched in the browser from an API route.
export default function Search() {
  const router = useRouter();
  const q = typeof router.query.q === "string" ? router.query.q : "";
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!router.isReady) return; // router.query is empty until the router is ready
    const controller = new AbortController();
    fetch(`/api/products?q=${encodeURIComponent(q)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: Product[]) => setProducts(data))
      .catch((err: Error) => {
        if (err.name !== "AbortError") console.error(err);
      });
    return () => controller.abort();
  }, [router.isReady, q]);

  return (
    <>
      <h1>Search (client-side)</h1>
      <input
        value={q}
        placeholder="Search products"
        onChange={(e) => {
          const value = e.target.value;
          // shallow: change the URL without running data fetching methods again
          void router.replace({ pathname: "/search", query: value ? { q: value } : {} }, undefined, { shallow: true });
        }}
      />
      <ul>
        {products.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </>
  );
}

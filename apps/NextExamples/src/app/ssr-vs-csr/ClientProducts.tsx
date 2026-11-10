"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/Label";
import type { Product } from "@/lib/data";

// A CLIENT COMPONENT that fetches its data in the browser (classic client-side rendering).
export function ClientProducts() {
  const [products, setProducts] = useState<Product[] | null>(null); // nothing yet: this is what the server renders into the first HTML
  const [fetchedAt, setFetchedAt] = useState("");

  // Effects only run in the browser, after the page has loaded.
  useEffect(() => {
    console.log("[browser] ClientProducts: asking /api/products");
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: Product[]) => {
        setProducts(data);
        setFetchedAt(new Date().toLocaleTimeString());
      });
  }, []);

  return (
    <section className="card card-client stack">
      <h2>
        Rendered in the browser <Label kind="client" />
      </h2>
      {products === null ? (
        <p>Loading products...</p>
      ) : (
        <ul>
          {products.map((p) => (
            <li key={p.id}>
              {p.name} <small>({p.price})</small>
            </li>
          ))}
        </ul>
      )}
      <p className="note">{products === null ? "The server sent only this text. The browser still has to load JavaScript and fetch the data." : <>Fetched and rendered in the browser at <b>{fetchedAt}</b>.</>}</p>
    </section>
  );
}

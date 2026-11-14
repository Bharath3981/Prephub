import { Suspense } from "react";
import { CartPanel } from "@/components/CartPanel";
import { ProductResults } from "@/components/ProductResults";

// The page for /products. It is built from two parts:
//  - <ProductResults />: the search box and the table. The product list comes from the cache (shared, 1 hour), and the search text
//    comes from the URL (?q=...), so it sits inside <Suspense>.
//  - <CartPanel />: read from Postgres on every request, inside <Suspense>, so the rest of the page does not wait for it
export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
      <div style={{ flex: 1 }}>
        <h1 style={{ marginTop: 0 }}>Products</h1>
        <Suspense fallback={<p>Loading the products...</p>}>
          <ProductResults searchParams={searchParams} />
        </Suspense>
      </div>
      <Suspense fallback={<aside style={{ width: 340 }}>Loading the cart...</aside>}>
        <CartPanel />
      </Suspense>
    </div>
  );
}

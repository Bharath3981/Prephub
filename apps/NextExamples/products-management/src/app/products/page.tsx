import { Suspense } from "react";
import { CachedProducts } from "@/components/CachedProducts";
import { CartPanel } from "@/components/CartPanel";

// The page for /products. It is built from two parts:
//  - <CachedProducts />: stored in the cache (shared by every visitor, 1 hour), so it is part of the page that is ready before the visit
//  - <CartPanel />: read from Postgres on every request, inside <Suspense>, so the rest of the page does not wait for it
export default function ProductsPage() {
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
      <div style={{ flex: 1 }}>
        <h1 style={{ marginTop: 0 }}>Products</h1>
        <CachedProducts />
      </div>
      <Suspense fallback={<aside style={{ width: 340 }}>Loading the cart...</aside>}>
        <CartPanel />
      </Suspense>
    </div>
  );
}

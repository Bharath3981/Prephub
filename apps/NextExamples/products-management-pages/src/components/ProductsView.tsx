import { useCallback, useEffect, useState } from "react";
import { callApi } from "@/lib/api";
import type { CartItem } from "@/lib/cart";
import type { Product } from "@/lib/products";
import { CartPanel } from "./CartPanel";
import { ProductsTable } from "./ProductsTable";

// The /products page body: the table (data built ahead of time on the server) and the cart (loaded in the browser).
// In the Pages Router there is no way to stream a server-rendered cart into the page, so the cart is fetched after the page loads.
// The cart state lives here, so the Add to cart buttons and the cart panel stay in step.
export function ProductsView({ products }: { products: Product[] }) {
  const [items, setItems] = useState<CartItem[] | null>(null); // null = not loaded yet

  const loadCart = useCallback(async () => {
    const { data } = await callApi<{ items: CartItem[] }>("GET", "/api/cart");
    setItems(data.items);
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  return (
    <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
      <div style={{ flex: 1 }}>
        <h1 style={{ marginTop: 0 }}>Products</h1>
        <p>{products.length} products</p>
        <ProductsTable products={products} onAdded={loadCart} />
      </div>
      {items === null ? <aside style={{ width: 340 }}>Loading the cart...</aside> : <CartPanel items={items} onChanged={loadCart} />}
    </div>
  );
}

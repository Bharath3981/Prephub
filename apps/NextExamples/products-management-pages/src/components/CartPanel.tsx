import { useState } from "react";
import { callApi } from "@/lib/api";
import type { CartItem } from "@/lib/cart";

// The cart. It does not read the database itself: the parent loads the items from GET /api/cart and passes them in.
// Every click calls an API route that changes Postgres, then asks the parent to load the cart again.
export function CartPanel({ items, onChanged }: { items: CartItem[]; onChanged: () => Promise<void> }) {
  const [pending, setPending] = useState(false);

  const run = async (method: "PATCH" | "DELETE", productId: number, body?: unknown) => {
    setPending(true);
    await callApi(method, `/api/cart/${productId}`, body);
    await onChanged();
    setPending(false);
  };

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <aside style={{ width: 340, border: "1px solid #ccc", borderRadius: 8, padding: 16, opacity: pending ? 0.6 : 1 }}>
      <h2 style={{ margin: "0 0 12px" }}>Your cart</h2>
      {items.length === 0 && <p>The cart is empty.</p>}
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
        {items.map((item) => (
          <li key={item.productId} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ flex: 1 }}>
              {item.name} <small>({item.price} each)</small>
            </span>
            <button onClick={() => run("PATCH", item.productId, { delta: -1 })} disabled={pending || item.quantity <= 1} aria-label={`Decrease ${item.name}`}>
              -
            </button>
            <b>{item.quantity}</b>
            <button onClick={() => run("PATCH", item.productId, { delta: 1 })} disabled={pending} aria-label={`Increase ${item.name}`}>
              +
            </button>
            <button onClick={() => run("DELETE", item.productId)} disabled={pending}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p style={{ marginTop: 12 }}>
        Total: <b>{total.toFixed(2)}</b>
      </p>
    </aside>
  );
}

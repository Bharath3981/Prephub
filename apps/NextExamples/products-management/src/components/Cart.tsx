"use client"; // the cart has buttons, so it is a Client Component

import { useTransition } from "react";
import { changeQuantityAction, removeFromCartAction } from "@/app/actions";
import type { CartItem } from "@/lib/cart";

// The cart does not keep its own copy of the items. The server page reads them from Postgres and passes them in as `items`.
// Every click calls a Server Action: it changes the database and asks Next.js to render the page again,
// and then this component receives the new `items` as props.
export function Cart({ items }: { items: CartItem[] }) {
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<unknown>) =>
    startTransition(async () => {
      await action();
    });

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
            <button onClick={() => run(() => changeQuantityAction(item.productId, -1))} disabled={pending || item.quantity <= 1} aria-label={`Decrease ${item.name}`}>
              -
            </button>
            <b>{item.quantity}</b>
            <button onClick={() => run(() => changeQuantityAction(item.productId, 1))} disabled={pending} aria-label={`Increase ${item.name}`}>
              +
            </button>
            <button onClick={() => run(() => removeFromCartAction(item.productId))} disabled={pending}>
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

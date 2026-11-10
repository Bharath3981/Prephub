"use client"; // everything in this file (and what it imports) is also sent to the browser as JavaScript

import { useEffect, useState, useTransition } from "react";
import { Label } from "@/components/Label";
import type { CartLine } from "@/lib/data";
import { saveCart } from "../../actions";

export function CartPanel({ initialLines }: { initialLines: CartLine[] }) {
  // A Client Component runs in TWO places: first on the server (to build the first HTML), then in the browser.
  // This line is printed in both: in the terminal the first time, in the browser console the second time.
  const where = typeof window === "undefined" ? "on the SERVER (building the first HTML)" : "in the BROWSER";
  console.log(`[CartPanel] function ran ${where}`);

  const [lines, setLines] = useState(initialLines); // state lives in the browser. The server only gave the first value
  const [hydratedAt, setHydratedAt] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [saving, startSaving] = useTransition();

  // Effects never run on the server. This runs once in the browser, after hydration.
  useEffect(() => {
    setHydratedAt(new Date().toLocaleTimeString());
  }, []);

  const change = (productId: string, amount: number) => setLines((list) => list.map((l) => (l.productId === productId ? { ...l, qty: l.qty + amount } : l)));
  const remove = (productId: string) => setLines((list) => list.filter((l) => l.productId !== productId));
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);

  const save = () =>
    startSaving(async () => {
      setMessage("");
      // The browser calls a function that runs on the server.
      const result = await saveCart(lines.map((l) => ({ productId: l.productId, qty: l.qty })));
      setMessage(`Saved at ${result.savedAt}. The server worked out the total itself: ${result.total}`);
    });

  return (
    <section className="card card-client stack">
      <h2>
        Your cart <Label kind="client" />
      </h2>

      {lines.length === 0 && <p>The cart is empty.</p>}
      <ul className="lines">
        {lines.map((l) => (
          <li key={l.productId}>
            <span className="grow">
              {l.name} <small>({l.price} each)</small>
            </span>
            <button onClick={() => change(l.productId, -1)} disabled={l.qty <= 1} aria-label={`Decrease ${l.name}`}>
              -
            </button>
            <b>{l.qty}</b>
            <button onClick={() => change(l.productId, 1)} aria-label={`Increase ${l.name}`}>
              +
            </button>
            <button onClick={() => remove(l.productId)} className="danger">
              Remove
            </button>
          </li>
        ))}
      </ul>

      <p>
        Total shown here: <b>{total}</b> <small>(calculated in the browser, for speed)</small>
      </p>
      <button onClick={save} disabled={saving || lines.length === 0} className="primary">
        {saving ? "Saving..." : "Save cart"}
      </button>
      {message && <p className="note">{message}</p>}

      <p className="note">
        {hydratedAt ? (
          <>
            Hydrated in the <b>browser</b> at <b>{hydratedAt}</b>. The buttons work now.
          </>
        ) : (
          <>Plain HTML from the server, waiting for JavaScript. The buttons do nothing yet.</>
        )}
      </p>
    </section>
  );
}

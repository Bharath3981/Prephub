"use client"; // inputs and a Save button with state, so this row is a Client Component

import { useState, useTransition } from "react";
import { updateProductAction } from "@/app/actions";
import type { Product } from "@/lib/products";

const cell = { padding: "8px 12px", borderTop: "1px solid #e4e4e7" };
const input = { padding: "4px 6px", border: "1px solid #ccc", borderRadius: 4 };

// One product as a row of inputs. The values start from the product that the server read from Postgres.
export function EditableProductRow({ product }: { product: Product }) {
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState(String(product.stock));
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  const changed = name !== product.name || Number(price) !== product.price || Number(stock) !== product.stock;

  const save = () =>
    startTransition(async () => {
      const result = await updateProductAction(product.id, name, Number(price), Number(stock)); // runs on the server and updates Postgres
      setMessage("error" in result ? { text: result.error, ok: false } : { text: "Saved", ok: true });
    });

  return (
    <tr>
      <td style={cell}>{product.id}</td>
      <td style={cell}>
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label={`Name of product ${product.id}`} style={{ ...input, width: 210 }} />
      </td>
      <td style={cell}>{product.category}</td>
      <td style={cell}>
        <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0" step="0.01" aria-label={`Price of product ${product.id}`} style={{ ...input, width: 90 }} />
      </td>
      <td style={cell}>
        <input value={stock} onChange={(e) => setStock(e.target.value)} type="number" min="0" step="1" aria-label={`Stock of product ${product.id}`} style={{ ...input, width: 70 }} />
      </td>
      <td style={cell}>
        <button onClick={save} disabled={!changed || pending}>
          {pending ? "Saving..." : "Save"}
        </button>{" "}
        {message && <small style={{ color: message.ok ? "#15803d" : "#b91c1c" }}>{message.text}</small>}
      </td>
    </tr>
  );
}

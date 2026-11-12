import { useState } from "react";
import { callApi } from "@/lib/api";
import type { Product } from "@/lib/products";

const cell = { padding: "8px 12px", borderTop: "1px solid #e4e4e7" };
const input = { padding: "4px 6px", border: "1px solid #ccc", borderRadius: 4 };

// One product as a row of inputs. The values start from the product that getServerSideProps read from Postgres.
function EditableProductRow({ product }: { product: Product }) {
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState(String(product.stock));
  const [saved, setSaved] = useState(product); // the values Postgres has now, to know if anything changed
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [pending, setPending] = useState(false);

  const changed = name !== saved.name || Number(price) !== saved.price || Number(stock) !== saved.stock;

  const save = async () => {
    setPending(true);
    const { ok, data } = await callApi<{ ok?: boolean; error?: string }>("PUT", `/api/products/${product.id}`, { name, price: Number(price), stock: Number(stock) });
    setPending(false);
    if (ok) {
      setSaved({ ...product, name, price: Number(price), stock: Number(stock) });
      setMessage({ text: "Saved", ok: true });
    } else {
      setMessage({ text: data.error ?? "Could not save", ok: false });
    }
  };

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

export function ManageProductsTable({ products }: { products: Product[] }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr style={{ textAlign: "left", background: "#f4f4f5" }}>
          <th style={cell}>ID</th>
          <th style={cell}>Name</th>
          <th style={cell}>Category</th>
          <th style={cell}>Price</th>
          <th style={cell}>Stock</th>
          <th style={cell}></th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <EditableProductRow key={p.id} product={p} />
        ))}
      </tbody>
    </table>
  );
}

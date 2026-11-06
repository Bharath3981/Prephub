import { useEffect, useState } from "react";

// A product table: search, a category filter and an inline "add" row.
// The API is plain Node (apps/NodeExamples/products-api). Start it first:   yarn products-api:dev
//   GET  /products?q=&category=   the list     POST /products   add one
// Edit and delete are the next step: their icons are here, switched off.
const API = "/products-api/products"; // forwarded to http://localhost:3200 (see vite.config.ts)
const CATEGORIES = ["Electronics", "Clothing", "Home", "Books", "Sports"];

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
}

const input = "rounded-md border px-2 py-1 text-sm";

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [draft, setDraft] = useState<{ name: string; price: string; category: string } | null>(null); // the row being added
  const [error, setError] = useState("");

  // Load the list when the page opens and whenever the search or the category changes.
  useEffect(() => {
    fetch(`${API}?q=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`)
      .then((response) => response.json())
      .then((body) => setProducts(body.data))
      .catch(() => setError("Could not load the products. Is the API running? yarn products-api:dev"));
  }, [search, category]);

  const save = async () => {
    if (!draft) return;
    const response = await fetch(API, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...draft, price: Number(draft.price) }),
    });
    const body = await response.json();
    if (!response.ok) return setError(body.error.message); // keep the row open so it can be fixed
    setProducts([...products, body.data]); // show the new row (the server gave it the id)
    setDraft(null);
    setError("");
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <input className={input} placeholder="Search by name..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <select className={input} value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <button className="rounded-md border px-3 py-1 text-sm" disabled={!!draft} onClick={() => setDraft({ name: "", price: "", category: CATEGORIES[0] })}>
          + Add
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b text-xs text-slate-500">
            <th>ID</th>
            <th>Name</th>
            <th>Price</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {draft && (
            <tr className="border-b">
              <td>new</td>
              <td>
                <input className={input} placeholder="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
              </td>
              <td>
                <input className={`${input} w-24`} type="number" placeholder="Price" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} />
              </td>
              <td>
                <select className={input} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
                  {CATEGORIES.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </td>
              <td>
                <button onClick={() => void save()} title="Save">✅</button>
                <button onClick={() => setDraft(null)} title="Cancel">❌</button>
              </td>
            </tr>
          )}
          {products.map((product) => (
            <tr key={product.id} className="border-b">
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>₹{product.price}</td>
              <td>{product.category}</td>
              <td>
                <button disabled title="Edit (next step)" className="opacity-40">✏️</button>
                <button disabled title="Delete (next step)" className="opacity-40">🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// PRODUCTS example (you build it step by step).
// The API is in apps/NodeExamples/products-api (yarn products-api:dev, port 3200); vite.config.ts forwards /products-api to it.
//
// Steps:
//   8  fetch the list with useState + useEffect and show it in a table
//   9  search box and category dropdown
//   10 inline add row
//   11 POST from Save, show the API's error messages
//   12 edit and delete icons (switched off for now)

import { useEffect, useState } from "react";

const baseURL = "http://localhost:3200"

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;

}

//   13 plain CSS
export function Products() {

  const [productsData, setProductsData] = useState<Product[]>([]);

  // EDIT: which row is being edited (null = none) and what is typed in its inputs. The price is text while typing.
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState({ name: "", price: "", category: "" });
  const [error, setError] = useState("");

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setDraft({ name: product.name, price: String(product.price), category: product.category });
    setError("");
  };

  const saveEdit = async (id: number) => {
    try {
      const response = await fetch(`${baseURL}/api/products/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: draft.name, price: Number(draft.price), category: draft.category }),
      });
      const body = await response.json();
      if (!response.ok) return setError(body.error.message);
      // Replace only the edited product with the one the API returned. map makes a NEW array; React needs that to re-render.
      setProductsData(productsData.map((product) => (product.id === id ? body.data : product)));
      setEditingId(null);
    } catch {
      setError("Could not save. Is the API running?");
    }
  };

  const getProducts = async() => {
    const response = await fetch(`${baseURL}/api/products`);
    const products = await response.json();
    console.log(products);
    setProductsData(products.data);
    return products;
  }

  useEffect(() => {
    getProducts();
  }, [])
  return <>
    <p>Products page: start building here.</p>
    <h3>Products</h3>
    {error && <p style={{ color: "red" }}>{error}</p>}
    <table>
      <thead>
        <tr>
          <th>Id</th>
          <th>Name</th>
          <th>Price</th>
          <th>Category</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {productsData.map((product: Product) => {
          // The row being edited shows inputs; every other row shows plain text.
          if (product.id === editingId) {
            return <tr key={product.id}>
              <td>{product.id}</td>
              <td><input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></td>
              <td><input type="number" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} /></td>
              <td><input value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} /></td>
              <td>
                <button onClick={() => saveEdit(product.id)} title="Save">✅</button>
                <button onClick={() => setEditingId(null)} title="Cancel">❌</button>
              </td>
            </tr>
          }
          return <tr key={product.id}>
            <td>{product.id}</td>
            <td>{product.name}</td>
            <td>{product.price}</td>
            <td>{product.category}</td>
            <td><button onClick={() => startEdit(product)} title="Edit">✏️</button></td>
          </tr>
        })}
      </tbody>
    </table>
  </>;
}

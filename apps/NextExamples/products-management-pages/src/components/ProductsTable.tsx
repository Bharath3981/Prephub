import Link from "next/link";
import type { Product } from "@/lib/products";
import { AddToCartButton } from "./AddToCartButton";

const cell = { padding: "8px 12px", borderTop: "1px solid #e4e4e7" };

// The products list. It only turns the products it receives into a table.
export function ProductsTable({ products, onAdded }: { products: Product[]; onAdded?: () => void }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr style={{ textAlign: "left", background: "#f4f4f5" }}>
          <th style={cell}>ID</th>
          <th style={cell}>Name</th>
          <th style={cell}>Category</th>
          <th style={{ ...cell, textAlign: "right" }}>Price</th>
          <th style={{ ...cell, textAlign: "right" }}>Stock</th>
          <th style={cell}></th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <tr key={p.id}>
            <td style={cell}>{p.id}</td>
            <td style={cell}>
              <Link href={`/products/${p.id}`}>{p.name}</Link>
            </td>
            <td style={cell}>{p.category}</td>
            <td style={{ ...cell, textAlign: "right" }}>{p.price.toFixed(2)}</td>
            <td style={{ ...cell, textAlign: "right" }}>{p.stock === 0 ? <b style={{ color: "#b91c1c" }}>Out of stock</b> : p.stock}</td>
            <td style={cell}>
              <AddToCartButton productId={p.id} outOfStock={p.stock === 0} onAdded={onAdded} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

import type { Product } from "@/lib/products";
import Link from "next/link";
import { AddToCartButton } from "./AddToCartButton";

// The products list. It has no state and no event handlers itself, so it is a Server Component (the default):
// it turns the data it receives into HTML. Only the small AddToCartButton inside each row is sent to the browser as JavaScript.
export function Products({ products }: { products: Product[] }) {
  const isItBrowser = typeof window !== "undefined";
  console.log("Products component rendered on the server: ", !isItBrowser);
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
              <Link href={`/products/${p.id}`} prefetch={false}>
                {p.name}
              </Link>
            </td>
            <td style={cell}>{p.category}</td>
            <td style={{ ...cell, textAlign: "right" }}>{p.price.toFixed(2)}</td>
            <td style={{ ...cell, textAlign: "right" }}>
              {p.stock === 0 ? <b style={{ color: "#b91c1c" }}>Out of stock</b> : p.stock}
            </td>
            <td style={cell}>
              {/* The table is a Server Component. This button is a small Client Component inside it. */}
              <AddToCartButton productId={p.id} outOfStock={p.stock === 0} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const cell = { padding: "8px 12px", borderTop: "1px solid #e4e4e7" };

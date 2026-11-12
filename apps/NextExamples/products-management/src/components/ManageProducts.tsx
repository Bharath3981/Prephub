import type { Product } from "@/lib/products";
import { EditableProductRow } from "./EditableProductRow";

// The table for the "Manage products" page. It is a Server Component: it only lays out the rows.
// Each row is a Client Component (EditableProductRow), because it has inputs and a Save button.
export function ManageProducts({ products }: { products: Product[] }) {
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

const cell = { padding: "8px 12px", borderTop: "1px solid #e4e4e7" };

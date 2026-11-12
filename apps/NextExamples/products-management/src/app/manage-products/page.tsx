import { Suspense } from "react";
import { connection } from "next/server";
import { ManageProducts } from "@/components/ManageProducts";
import { getProducts } from "@/lib/products";

// The page for /manage-products. The heading is ready at once. The table is read from Postgres on every request
// (it is for editing, so it must always show the real values), inside <Suspense>.
export default function ManageProductsPage() {
  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Manage products</h1>
      <p>Change the name, the price or the stock, then press Save. The new values also show on the Products page.</p>
      <Suspense fallback={<p>Loading the products...</p>}>
        <ManageProductsTable />
      </Suspense>
    </div>
  );
}

async function ManageProductsTable() {
  await connection(); // read the database on every request
  const products = await getProducts();
  return <ManageProducts products={products} />;
}

import type { GetServerSideProps } from "next";
import { ManageProductsTable } from "@/components/ManageProductsTable";
import { getProducts, type Product } from "@/lib/products";

// src/pages/manage-products.tsx  ->  /manage-products
// getServerSideProps runs on the server for EVERY request (SSR): this page is for editing, so it must always show the real values.
export const getServerSideProps: GetServerSideProps<{ products: Product[] }> = async () => {
  return { props: { products: await getProducts() } };
};

export default function ManageProductsPage({ products }: { products: Product[] }) {
  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Manage products</h1>
      <p>Change the name, the price or the stock, then press Save. The new values also show on the Products page.</p>
      <ManageProductsTable products={products} />
    </div>
  );
}

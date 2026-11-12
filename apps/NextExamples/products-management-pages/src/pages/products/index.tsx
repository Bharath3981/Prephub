import type { GetStaticProps } from "next";
import { ProductsView } from "@/components/ProductsView";
import { getProducts, type Product } from "@/lib/products";

// src/pages/products/index.tsx  ->  /products
// getStaticProps runs on the SERVER: it reads Postgres and passes the products to the page as props.
// revalidate: 3600 = ISR. The page is built ahead of time and stored; after 1 hour the next visit still gets the stored page
// and a fresh one is built in the background. (Editing a product rebuilds it at once: see pages/api/products/[id].ts.)
// The cart is NOT here: it belongs to one user, so ProductsView loads it in the browser from /api/cart.
export const getStaticProps: GetStaticProps<{ products: Product[] }> = async () => {
  console.log("[server] /products is being built: reading Postgres");
  return { props: { products: await getProducts() }, revalidate: 3600 };
};

export default function ProductsPage({ products }: { products: Product[] }) {
  return (
    <div style={{ padding: 24 }}>
      <ProductsView products={products} />
    </div>
  );
}

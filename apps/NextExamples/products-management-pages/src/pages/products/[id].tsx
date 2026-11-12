import type { GetStaticPaths, GetStaticProps } from "next";
import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";
import { getProduct, getProductIds, type Product } from "@/lib/products";

// src/pages/products/[id].tsx  ->  /products/1, /products/2 ...   ([id] is a dynamic segment)
//
// getStaticPaths lists the ids whose pages are built at build time: the first 3 products.
// fallback: "blocking" = any other id (4..8, or a made-up one) is built on its first visit, and then stored.
// (With fallback: false, unlisted ids would be a 404.)
export const getStaticPaths: GetStaticPaths = async () => {
  const ids = await getProductIds(3);
  return { paths: ids.map((id) => ({ params: { id: String(id) } })), fallback: "blocking" };
};

// Runs on the server when the page is built. revalidate: 3600 = ISR, like the products list.
export const getStaticProps: GetStaticProps<{ product: Product }, { id: string }> = async ({ params }) => {
  const id = Number(params?.id);
  const product = Number.isInteger(id) ? await getProduct(id) : null;
  if (!product) return { notFound: true, revalidate: 60 }; // a real 404 status
  console.log(`[server] /products/${id} is being built: reading Postgres`);
  return { props: { product }, revalidate: 3600 };
};

export default function ProductPage({ product }: { product: Product }) {
  return (
    <div style={{ padding: 24 }}>
      <Link href="/products">&larr; Back to products</Link>
      <article>
        <h1>{product.name}</h1>
        <p>Category: {product.category}</p>
        <p>Price: {product.price.toFixed(2)}</p>
        <p>{product.stock === 0 ? <b style={{ color: "#b91c1c" }}>Out of stock</b> : `${product.stock} in stock`}</p>
        <AddToCartButton productId={product.id} outOfStock={product.stock === 0} />
      </article>
    </div>
  );
}

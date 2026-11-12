import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { getProduct, getProductIds } from "@/lib/products";
import { AddToCartButton } from "@/components/AddToCartButton";

// The page for /products/1, /products/2 ... The [id] in the folder name is a dynamic segment: one file, many URLs.
//
// generateStaticParams lists the ids whose pages are BUILT AHEAD OF TIME (at `next build`):
//   /products/1, /products/2, /products/3 are ready before anyone visits.
// Any other id (4..8, or a made-up one) is built on its FIRST visit and then stored, like the cached footer.
// (With Cache Components it must return at least one id, and the route option dynamicParams does not exist.)
export async function generateStaticParams() {
  const ids = await getProductIds(3);
  return ids.map((id) => ({ id: String(id) })); // params are always strings
}

// The product data. "use cache" stores it per id (the id is part of the cache key), so Postgres is asked once per product.
// Two tags: "product-<id>" refreshes one product, "products" is the tag updateProductAction already clears after an edit.
async function getCachedProduct(id: number) {
  "use cache";
  cacheTag(`product-${id}`, "products");
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  console.log(`[server] getCachedProduct(${id}) is reading Postgres (not served from the cache).`);
  return getProduct(id);
}

async function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // reading params is done INSIDE <Suspense>, so the page shell does not wait for it
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const product = await getCachedProduct(productId);
  if (!product) notFound();

  return (
    <article>
      <h1 style={{ marginTop: 0 }}>{product.name}</h1>
      <p>Category: {product.category}</p>
      <p>Price: {product.price.toFixed(2)}</p>
      <p>{product.stock === 0 ? <b style={{ color: "#b91c1c" }}>Out of stock</b> : `${product.stock} in stock`}</p>
      <AddToCartButton productId={product.id} outOfStock={product.stock === 0} />
    </article>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  return (
    <div>
      <Link href="/products">&larr; Back to products</Link>
      <Suspense fallback={<p>Loading product...</p>}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}

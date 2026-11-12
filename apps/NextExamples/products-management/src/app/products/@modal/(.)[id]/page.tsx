import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { getProduct } from "@/lib/products";
import { AddToCartButton } from "@/components/AddToCartButton";
import { Modal } from "@/components/Modal";

// An INTERCEPTING route. The folder name (.)[id] means: "intercept the route [id] at the same level as me".
// The slot @modal is not a URL segment, so "the same level" is /products, and this page intercepts /products/[id].
//
//  - Click a <Link href="/products/5"> on the products list: THIS page is shown in the @modal slot, over the list (a modal).
//    The URL becomes /products/5, and the list stays under the dialog.
//  - Reload on /products/5, or open that URL directly: the interception is skipped and the full page app/products/[id]/page.tsx is shown.

// The same cached read as the full page (same tags), so an edit in Manage products refreshes both.
async function getCachedProduct(id: number) {
  "use cache";
  cacheTag(`product-${id}`, "products");
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  return getProduct(id);
}

async function ModalProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  const product = Number.isInteger(productId) ? await getCachedProduct(productId) : null;
  if (!product) return <p>Product not found.</p>;

  return (
    <article>
      <h2 style={{ marginTop: 0 }}>{product.name}</h2>
      <p>Category: {product.category}</p>
      <p>Price: {product.price.toFixed(2)}</p>
      <p>{product.stock === 0 ? <b style={{ color: "#b91c1c" }}>Out of stock</b> : `${product.stock} in stock`}</p>
      <AddToCartButton productId={product.id} outOfStock={product.stock === 0} />
      <p>
        {/* A plain <a> makes a full page load, so the interception is skipped and the full page opens. A <Link> would open this modal again. */}
        <a href={`/products/${product.id}`}>Open the full page</a>
      </p>
    </article>
  );
}

export default function ProductModal({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Modal>
      <Suspense fallback={<p>Loading product...</p>}>
        <ModalProduct params={params} />
      </Suspense>
    </Modal>
  );
}

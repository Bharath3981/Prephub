import { cacheLife, cacheTag } from "next/cache";
import { getProducts } from "@/lib/products";
import { Products } from "./Products";

// The cacheable part of the /products page: the products and their table.
//
// "use cache" stores what this component renders. The next visitors get the stored copy and Postgres is NOT asked again,
// until the cache is invalidated (updateTag("products") in updateProductAction) or its life is over.
//
// It must not read anything that belongs to one user (cookies, the cart...): the stored copy is shared by everybody.
export async function CachedProducts() {
  "use cache";
  cacheTag("products"); // the label used to invalidate it: updateTag("products")
  cacheLife({
    stale: 300, // the browser may show its own copy for 5 minutes before asking the server again (a Server Action clears it sooner)
    revalidate: 3600, // after 1 hour, the next visitor gets the stored copy and a fresh one is built in the background
    expire: 86400, // after 1 day without visitors, the next visitor waits for a fresh copy (expire must be longer than revalidate)
  });

  console.log("[server] CachedProducts is rendering. This line appears only when it is NOT served from the cache.");
  const products = await getProducts();

  return (
    <>
      <p>{products.length} products</p>
      <Products products={products} />
    </>
  );
}

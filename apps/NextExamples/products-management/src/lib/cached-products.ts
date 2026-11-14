import { cacheLife, cacheTag } from "next/cache";
import { getProducts } from "./products";

// The WHOLE product list, stored in the cache and shared by every visitor.
//
// "use cache" stores what this function returns. The next calls get the stored copy and Postgres is NOT asked again,
// until the cache is invalidated (updateTag("products") in updateProductAction) or its life is over.
//
// It has no arguments on purpose: the search text is NOT part of the cache. The search filters this stored list in memory,
// so typing does not create a new cache entry (and does not ask Postgres) for every different text.
export async function getCachedProducts() {
  "use cache";
  cacheTag("products"); // the label used to invalidate it: updateTag("products")
  cacheLife({
    stale: 300, // the browser may show its own copy for 5 minutes before asking the server again (a Server Action clears it sooner)
    revalidate: 3600, // after 1 hour, the next visitor gets the stored copy and a fresh one is built in the background
    expire: 86400, // after 1 day without visitors, the next visitor waits for a fresh copy (expire must be longer than revalidate)
  });

  console.log("[server] getCachedProducts is reading Postgres. This line appears only when it is NOT served from the cache.");
  return getProducts();
}

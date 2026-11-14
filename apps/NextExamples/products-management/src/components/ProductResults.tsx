import { getCachedProducts } from "@/lib/cached-products";
import type { Product } from "@/lib/products";
import { Products } from "./Products";
import { SearchBox } from "./SearchBox";

// The search box and the table of the /products page.
//
// It reads the search text from the URL (?q=...). The URL is information that exists only when someone visits,
// so this component is rendered per visit, inside <Suspense> in the page. But the product list itself comes from the cache,
// so filtering costs no database query: the stored list is filtered in memory.
export async function ProductResults({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) ?? ""; // the URL is user input: cut it to a sane size

  const all = await getCachedProducts();
  const shown = query ? all.filter((product) => matches(product, query)) : all;

  return (
    <>
      <SearchBox initialQuery={query} />
      <p>{query ? `${shown.length} of ${all.length} products match "${query}"` : `${all.length} products`}</p>
      {shown.length > 0 ? <Products products={shown} /> : <p>No product matches your search.</p>}
    </>
  );
}

// A product matches when the text is part of its name or its category (upper or lower case does not matter).
function matches(product: Product, query: string) {
  const text = query.toLowerCase();
  return product.name.toLowerCase().includes(text) || product.category.toLowerCase().includes(text);
}

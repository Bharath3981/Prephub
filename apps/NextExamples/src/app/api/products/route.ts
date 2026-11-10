import { getProducts } from "@/lib/data";

// An API route: a URL that returns data instead of a page. The browser calls it with fetch().
export async function GET() {
  console.log("[server] /api/products was called by the browser");
  return Response.json(await getProducts());
}

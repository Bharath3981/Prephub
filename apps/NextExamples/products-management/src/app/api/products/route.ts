import { getProducts } from "@/lib/products";

// A Route Handler: a REST endpoint. The file is named route.ts, and the folder gives the URL: GET /api/products
// You export one function per HTTP method (GET, POST, PUT, PATCH, DELETE). It receives a Request and returns a Response.
// (A folder can have route.ts or page.tsx, not both: they would both answer the same URL.)
export async function GET() {
  const products = await getProducts(); // the same lib function the pages use: it reads Postgres
  return Response.json(products);
}

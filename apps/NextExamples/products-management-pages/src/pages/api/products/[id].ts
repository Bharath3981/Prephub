import type { NextApiRequest, NextApiResponse } from "next";
import { updateProduct } from "@/lib/products";

// PUT /api/products/5  { name, price, stock }: used by the "Manage products" page.
// It is a public endpoint, so it checks every value itself. (A real app would also check that the user may edit products.)
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "PUT") {
    res.setHeader("Allow", ["PUT"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const id = Number(req.query.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });

  const name = String(req.body?.name ?? "").trim();
  const price = Number(req.body?.price);
  const stock = Number(req.body?.stock);
  if (name.length < 1 || name.length > 100) return res.status(422).json({ error: "The name must be 1 to 100 characters." });
  if (!Number.isFinite(price) || price < 0 || price > 100000) return res.status(422).json({ error: "The price must be between 0 and 100000." });
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) return res.status(422).json({ error: "The stock must be a whole number, 0 or more." });

  const found = await updateProduct(id, { name, price: Math.round(price * 100) / 100, stock });
  if (!found) return res.status(404).json({ error: "Product not found." });

  // /products and /products/<id> are built ahead of time (ISR: they would keep the old price for up to 1 hour).
  // res.revalidate() rebuilds them now. This is the Pages Router version of updateTag("products").
  // The database is already updated at this point, so a page that cannot be rebuilt must not turn the save into an error:
  // it is reported in the response (and it is rebuilt anyway when its 1 hour is over).
  // (In "yarn dev" the page of a product that was never opened cannot be rebuilt: use yarn build and yarn start to see ISR.)
  const notRevalidated: string[] = [];
  for (const path of ["/products", `/products/${id}`]) {
    try {
      await res.revalidate(path);
    } catch (error) {
      console.error(`[server] could not revalidate ${path}:`, error);
      notRevalidated.push(path);
    }
  }
  return res.status(200).json({ ok: true, notRevalidated });
}

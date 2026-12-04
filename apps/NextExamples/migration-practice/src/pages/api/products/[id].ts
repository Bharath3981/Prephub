import type { NextApiRequest, NextApiResponse } from "next";
import { getProduct, updatePrice } from "@/lib/data";
import { SESSION_COOKIE } from "@/lib/session";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = String(req.query.id);

  if (req.method === "GET") {
    const product = await getProduct(id);
    return product ? res.status(200).json(product) : res.status(404).json({ error: "Not found" });
  }

  if (req.method === "PUT") {
    if (!req.cookies[SESSION_COOKIE]) return res.status(401).json({ error: "Log in first" });
    const { price } = (req.body ?? {}) as { price?: unknown };
    if (typeof price !== "number" || !(price > 0)) return res.status(400).json({ error: "price must be positive" });
    const product = await updatePrice(id, price);
    if (!product) return res.status(404).json({ error: "Not found" });

    // On-demand revalidation. Best effort: the price is already saved if this fails.
    for (const path of ["/products", `/products/${id}`]) {
      await res.revalidate(path).catch((err) => console.warn("revalidate failed", path, err));
    }
    return res.status(200).json(product);
  }

  res.setHeader("Allow", "GET, PUT");
  return res.status(405).json({ error: "Method not allowed" });
}

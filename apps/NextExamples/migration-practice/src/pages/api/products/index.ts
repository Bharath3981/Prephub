import type { NextApiRequest, NextApiResponse } from "next";
import { addProduct, getProducts } from "@/lib/data";
import { SESSION_COOKIE } from "@/lib/session";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    return res.status(200).json(await getProducts(q));
  }

  if (req.method === "POST") {
    if (!req.cookies[SESSION_COOKIE]) return res.status(401).json({ error: "Log in first" });
    const { name, price } = (req.body ?? {}) as { name?: unknown; price?: unknown };
    if (typeof name !== "string" || !name.trim() || typeof price !== "number" || !(price > 0)) {
      return res.status(400).json({ error: "name and a positive price are required" });
    }
    const product = await addProduct({ name: name.trim(), price, description: "Added from admin." });
    await res.revalidate("/products").catch((err) => console.warn("revalidate failed", err));
    return res.status(201).json(product);
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed" });
}

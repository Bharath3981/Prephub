import type { NextApiRequest, NextApiResponse } from "next";
import { getProducts } from "@/lib/products";

// GET /api/products: the product list as JSON. This is the Pages Router version of a Route Handler (route.ts in the App Router):
// one default function that checks req.method and writes to res.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }
  return res.status(200).json(await getProducts());
}

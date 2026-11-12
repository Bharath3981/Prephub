import type { NextApiRequest, NextApiResponse } from "next";
import { DEMO_USER_ID, changeQuantity, removeItem } from "@/lib/cart";

// /api/cart/5
//   PATCH  -> { delta: 1 or -1 }: change the quantity of product 5
//   DELETE -> take product 5 out of the cart
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const productId = Number(req.query.productId);
  if (!Number.isInteger(productId)) return res.status(400).json({ error: "Invalid request" });

  if (req.method === "PATCH") {
    const delta = Number(req.body?.delta);
    if (delta !== 1 && delta !== -1) return res.status(400).json({ error: "Invalid request" });
    await changeQuantity(DEMO_USER_ID, productId, delta);
    return res.status(200).json({ ok: true });
  }

  if (req.method === "DELETE") {
    await removeItem(DEMO_USER_ID, productId);
    return res.status(200).json({ ok: true });
  }

  res.setHeader("Allow", ["PATCH", "DELETE"]);
  return res.status(405).json({ error: "Method not allowed" });
}

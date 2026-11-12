import type { NextApiRequest, NextApiResponse } from "next";
import { DEMO_USER_ID, addToCart, getCart } from "@/lib/cart";

// /api/cart
//   GET   -> the cart of the demo user
//   POST  -> { productId }: put one more of that product into the cart
// An API route is a public endpoint: anyone can call it, so it checks the method and every value itself.
// (There is no login, so every request acts on the demo user. A real app would find the user from the session here.)
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    return res.status(200).json({ items: await getCart(DEMO_USER_ID) });
  }

  if (req.method === "POST") {
    const productId = Number(req.body?.productId);
    if (!Number.isInteger(productId)) return res.status(400).json({ error: "Invalid request" });
    const added = await addToCart(DEMO_USER_ID, productId);
    return res.status(200).json({ added }); // false: out of stock, or the whole stock is already in the cart
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ error: "Method not allowed" });
}

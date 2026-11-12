import { connection } from "next/server";
import { DEMO_USER_ID, getCart } from "@/lib/cart";
import { Cart } from "./Cart";

// The live part of the /products page: the cart. It belongs to one user and changes on every click,
// so it is NOT cached. `await connection()` says: wait for a real request, then read Postgres.
export async function CartPanel() {
  await connection();
  const items = await getCart(DEMO_USER_ID);
  return <Cart items={items} />;
}

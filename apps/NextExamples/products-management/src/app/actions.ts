"use server"; // every function in this file runs on the SERVER, even when the browser calls it

import { refresh, updateTag, revalidateTag } from "next/cache";
import { DEMO_USER_ID, addToCart, changeQuantity, removeItem } from "@/lib/cart";
import { updateProduct } from "@/lib/products";

// A Server Action is a public endpoint: anyone can send a request to it, so it checks its input.
// (There is no login yet, so every request acts on the demo user. A real app would find the user from the session here.)
//
// After the database changes, the page on the screen has to show it:
//  - Cart actions call refresh(): the browser asks the server for the page again. The live part (the cart) is read again,
//    and the cached part (the products list) is served from the cache. The cache is NOT touched.
//  - Product edits call updateTag("products"): that expires the cached products list, so the next render builds it again.

export async function addToCartAction(productId: number): Promise<boolean> {
  if (!Number.isInteger(productId)) throw new Error("Invalid request");
  const added = await addToCart(DEMO_USER_ID, productId);
  refresh();
  return added; // false: out of stock, or the whole stock is already in the cart
}

export async function changeQuantityAction(productId: number, delta: number) {
  if (!Number.isInteger(productId) || (delta !== 1 && delta !== -1)) throw new Error("Invalid request");
  await changeQuantity(DEMO_USER_ID, productId, delta);
  refresh();
}

export async function removeFromCartAction(productId: number) {
  if (!Number.isInteger(productId)) throw new Error("Invalid request");
  await removeItem(DEMO_USER_ID, productId);
  refresh();
}

// Used by the "Manage products" page. Anyone can call it (it is a public endpoint), so it checks every value itself.
// (A real app would also check here that the user is allowed to edit products.)
export async function updateProductAction(
  productId: number,
  name: string,
  price: number,
  stock: number,
): Promise<{ ok: true } | { error: string }> {
  if (!Number.isInteger(productId)) throw new Error("Invalid request");

  const cleanName = String(name).trim();
  if (cleanName.length < 1 || cleanName.length > 100) return { error: "The name must be 1 to 100 characters." };
  if (!Number.isFinite(price) || price < 0 || price > 100000)
    return { error: "The price must be between 0 and 100000." };
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000)
    return { error: "The stock must be a whole number, 0 or more." };

  const found = await updateProduct(productId, { name: cleanName, price: Math.round(price * 100) / 100, stock });
  if (!found) return { error: "Product not found." };

  // The products list on /products is cached (tag "products"). Without this line it would keep the old price for up to 1 hour.
  // updateTag expires it at once, so the next visit to /products builds a fresh list. (updateTag works only in Server Actions.)
  //updateTag("products");
  //revalidateTag("products"); // invalidate the cache for the products list, so the next visitor gets a fresh copy
  refresh(); // also re-read the page the user is on
  return { ok: true };
}

export async function clearFooterCacheAction() {
  //revalidateTag("footer", { expire: 3600 }); // same name as cacheTag("footer") in SiteFooter
  updateTag("footer");
}

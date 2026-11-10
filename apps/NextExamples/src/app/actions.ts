"use server"; // every function in this file runs on the SERVER, even when the browser calls it

import { PRICE_BY_ID, sleep } from "@/lib/data";

// The browser calls this function like a normal function. Behind the scenes Next.js sends a POST request to the server,
// runs the function there, and sends the result back.
export async function saveCart(lines: { productId: string; qty: number }[]) {
  console.log("[server] saveCart was called by the browser with:", lines);
  await sleep(300); // pretend we write to the database

  // The server works out the total itself, from ITS prices. It never trusts a price sent by the browser.
  const total = lines.reduce((sum, line) => sum + (PRICE_BY_ID[line.productId] ?? 0) * Math.max(0, Math.floor(line.qty)), 0);
  console.log("[server] total calculated on the server:", total);

  return { total, savedAt: new Date().toLocaleTimeString() };
}

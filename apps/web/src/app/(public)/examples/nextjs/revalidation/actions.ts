"use server";

import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { changePrice, resetState } from "./store";

/*
 * Five ways to react to "the price changed in the database". Each one first changes the price, then refreshes the cache differently.
 * These are public endpoints, so they only touch the demo's in-memory price (no real data, nothing sensitive).
 */

/** 1. Change the data and tell the cache NOTHING. Visitors keep seeing the old price until the cacheLife window runs out. */
export async function changeWithoutInvalidating() {
  changePrice();
}

/** 2. updateTag: expire the tag now. The next read WAITS for fresh data (read-your-own-writes). Server Actions only. */
export async function changeAndUpdateTag() {
  changePrice();
  updateTag("menu");
}

/** 3. revalidateTag(..., "max"): mark the tag STALE. The next read gets the OLD value instantly while a refresh runs; the one after is new. */
export async function changeAndRevalidateTagMax() {
  changePrice();
  revalidateTag("menu", "max");
}

/** 4. revalidateTag(..., { expire: 0 }): like updateTag, but allowed in Route Handlers and webhooks. The next read waits for fresh data. */
export async function changeAndRevalidateTagNow() {
  changePrice();
  revalidateTag("menu", { expire: 0 });
}

/** 5. revalidatePath: refresh ONE page. Other pages that use the same tagged data are not refreshed. */
export async function changeAndRevalidatePath() {
  changePrice();
  revalidatePath("/examples/nextjs/revalidation/shop");
}

export async function resetDemo() {
  resetState();
  updateTag("menu");
}

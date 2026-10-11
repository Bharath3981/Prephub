import "server-only";

/**
 * The demo's "database": a price kept in the memory of the server process. Real apps would use PostgreSQL, but a variable is enough to
 * show how caching and revalidation behave. It is not shared between servers and it resets when the server restarts.
 */
const state = { item: "Chocolate cake", price: 100, version: 1 };

/** Reads the "database". The 300 ms delay stands in for a real query, so a cache miss is visible. */
export async function readMenuFromDb() {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return { ...state };
}

export const liveState = () => ({ ...state });

/** Prices walk between 100 and 190 so the demo cannot grow forever. */
export function changePrice() {
  state.price = state.price >= 190 ? 100 : state.price + 10;
  state.version += 1;
}

export function resetState() {
  state.price = 100;
  state.version = 1;
}

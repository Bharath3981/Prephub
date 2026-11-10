// A fake database. It lives in memory and every call waits 300 ms, like a real database would.
// This file is only imported by code that runs on the SERVER (pages, server components, actions, API routes).

export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface CartLine {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  customer: string;
  address: string;
  status: string;
  delivery: string;
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Keyboard", price: 49 },
  { id: "p2", name: "Mouse", price: 25 },
  { id: "p3", name: "Monitor stand", price: 39 },
];

/** The real prices. Only the server knows them for sure: it never trusts a price that comes from the browser. */
export const PRICE_BY_ID: Record<string, number> = Object.fromEntries(PRODUCTS.map((p) => [p.id, p.price]));

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getOrder(id: string): Promise<Order> {
  await sleep(300); // pretend the database is slow
  return { id, customer: "Asha Rao", address: "12 Lake Road, Pune", status: "Waiting for payment", delivery: "in 3 days" };
}

export async function getCart(): Promise<CartLine[]> {
  await sleep(300);
  return [
    { productId: "p1", name: "Keyboard", price: 49, qty: 1 },
    { productId: "p2", name: "Mouse", price: 25, qty: 2 },
  ];
}

export async function getProducts(): Promise<Product[]> {
  await sleep(300);
  return PRODUCTS;
}

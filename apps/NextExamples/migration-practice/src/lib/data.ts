// A fake database kept in memory, so you need no setup. Changes are lost when the server restarts.
// Server code only: import it from getStaticProps, getServerSideProps or API routes.

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface Post {
  slug: string;
  title: string;
  body: string;
}

export interface Order {
  id: string;
  user: string;
  total: number;
  status: "paid" | "shipped";
}

interface Db {
  products: Product[];
  posts: Post[];
  orders: Order[];
}

const seed = (): Db => ({
  products: [
    { id: "1", name: "Keyboard", price: 49, description: "Mechanical keyboard." },
    { id: "2", name: "Mouse", price: 25, description: "Wireless mouse." },
    { id: "3", name: "Monitor", price: 199, description: "27 inch monitor." },
    { id: "4", name: "Headset", price: 79, description: "Noise cancelling headset." },
    { id: "5", name: "Webcam", price: 59, description: "1080p webcam." },
  ],
  posts: [
    { slug: "hello-world", title: "Hello world", body: "The first post." },
    { slug: "why-migrate", title: "Why migrate", body: "Server Components, layouts and streaming." },
    { slug: "third-post", title: "Third post", body: "This one is not pre-built." },
  ],
  orders: [
    { id: "A-100", user: "asha", total: 74, status: "paid" },
    { id: "A-101", user: "asha", total: 199, status: "shipped" },
    { id: "A-102", user: "ravi", total: 25, status: "paid" },
  ],
});

// Kept on globalThis so every API route and page in one server process shares the same data.
const store = globalThis as unknown as { __db?: Db };
const db = (store.__db ??= seed());

export const getProducts = async (query = "") =>
  db.products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
export const getProduct = async (id: string) => db.products.find((p) => p.id === id) ?? null;
export const addProduct = async (input: Omit<Product, "id">) => {
  const product = { id: String(db.products.length + 1), ...input };
  db.products.push(product);
  return product;
};
export const updatePrice = async (id: string, price: number) => {
  const product = db.products.find((p) => p.id === id);
  if (!product) return null;
  product.price = price;
  return product;
};
export const getPosts = async () => db.posts;
export const getPost = async (slug: string) => db.posts.find((p) => p.slug === slug) ?? null;
export const getOrders = async (user: string, status?: string) =>
  db.orders.filter((o) => o.user === user && (!status || o.status === status));

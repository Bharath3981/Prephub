import { pool } from "./db";

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

function toProduct(r: { id: number; name: string; category: string; price: string; stock: number }): Product {
  // Postgres returns NUMERIC as text ("79.00"), so convert it to a number.
  return { id: r.id, name: r.name, category: r.category, price: Number(r.price), stock: r.stock };
}

/** All products, read from the products table in Postgres. */
export async function getProducts(): Promise<Product[]> {
  const { rows } = await pool.query(`SELECT id, name, category, price, stock FROM products ORDER BY id`);
  return rows.map(toProduct);
}

/** One product by id, or null when there is no such product. */
export async function getProduct(id: number): Promise<Product | null> {
  const { rows } = await pool.query(`SELECT id, name, category, price, stock FROM products WHERE id = $1`, [id]);
  return rows.length === 0 ? null : toProduct(rows[0]);
}

/** The ids of the first `limit` products. getStaticPaths uses it to choose which pages to build at build time. */
export async function getProductIds(limit: number): Promise<number[]> {
  const { rows } = await pool.query(`SELECT id FROM products ORDER BY id LIMIT $1`, [limit]);
  return rows.map((r) => r.id);
}

/** Change a product's name, price and stock. Returns false when there is no product with that id. */
export async function updateProduct(id: number, values: { name: string; price: number; stock: number }): Promise<boolean> {
  const result = await pool.query(`UPDATE products SET name = $2, price = $3, stock = $4 WHERE id = $1`, [id, values.name, values.price, values.stock]);
  return result.rowCount === 1;
}

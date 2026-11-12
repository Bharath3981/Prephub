import { pool } from "./db";

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

/** All products, read from the products table in Postgres. */
export async function getProducts(): Promise<Product[]> {
  const { rows } = await pool.query(`SELECT id, name, category, price, stock FROM products ORDER BY id`);
  // Postgres returns NUMERIC as text ("79.00"), so convert it to a number.
  return rows.map((r) => ({ id: r.id, name: r.name, category: r.category, price: Number(r.price), stock: r.stock }));
}

/** Change a product's name, price and stock. Returns false when there is no product with that id. */
export async function updateProduct(id: number, values: { name: string; price: number; stock: number }): Promise<boolean> {
  const result = await pool.query(`UPDATE products SET name = $2, price = $3, stock = $4 WHERE id = $1`, [id, values.name, values.price, values.stock]);
  return result.rowCount === 1;
}

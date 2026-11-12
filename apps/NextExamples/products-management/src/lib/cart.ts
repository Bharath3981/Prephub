import { pool } from "./db";

// No login yet: everything belongs to the demo user that db/seed.sql creates.
export const DEMO_USER_ID = 1;

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

/** The cart of a user, read from Postgres (the cart_items table joined with products). */
export async function getCart(userId: number): Promise<CartItem[]> {
  const { rows } = await pool.query(
    `SELECT p.id AS product_id, p.name, p.price, c.quantity
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
      WHERE c.user_id = $1
      ORDER BY c.added_at, p.id`,
    [userId],
  );
  // Postgres returns NUMERIC as text ("79.00"), so convert it to a number.
  return rows.map((r) => ({ productId: r.product_id, name: r.name, price: Number(r.price), quantity: r.quantity }));
}

/** Put one more of a product into the cart (a new row, or +1 on the row that is already there). Returns false when the product is out of stock, or the cart already holds all of the stock. */
export async function addToCart(userId: number, productId: number): Promise<boolean> {
  const result = await pool.query(
    `INSERT INTO cart_items (user_id, product_id, quantity)
     SELECT $1, p.id, 1 FROM products p WHERE p.id = $2 AND p.stock > 0
     ON CONFLICT (user_id, product_id)
     DO UPDATE SET quantity = cart_items.quantity + 1
        WHERE cart_items.quantity < (SELECT stock FROM products WHERE id = $2)`,
    [userId, productId],
  );
  return result.rowCount === 1;
}

/** Add 1 or subtract 1. The quantity never goes below 1 (use removeItem to take a product out) and never above the stock. */
export async function changeQuantity(userId: number, productId: number, delta: number): Promise<void> {
  await pool.query(
    `UPDATE cart_items c
        SET quantity = c.quantity + $3
      WHERE c.user_id = $1 AND c.product_id = $2
        AND c.quantity + $3 >= 1
        AND ($3 < 0 OR c.quantity + $3 <= (SELECT stock FROM products WHERE id = $2))`,
    [userId, productId, delta],
  );
}

export async function removeItem(userId: number, productId: number): Promise<void> {
  await pool.query(`DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2`, [userId, productId]);
}

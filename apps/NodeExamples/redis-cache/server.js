// One API, two places to read from:
//   /api/products?source=db      -> Postgres
//   /api/products?source=redis   -> Redis (if Redis does not have it yet, read Postgres and save it)
import express from "express";
import pg from "pg";
import { createClient } from "redis";

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const redis = createClient({ url: "redis://127.0.0.1:6379" });
redis.on("error", (error) => console.log("Redis error:", error.message));
await redis.connect();

const KEY = "products";

async function getFromDatabase() {
  // A heavy query: for every product, count its reviews and find the average rating.
  const result = await db.query(`
    SELECT p.id, p.name, p.price, p.details,
           COUNT(r.stars)::int         AS "reviewCount",
           ROUND(AVG(r.stars), 1)::float AS rating
    FROM redis_demo.product p
    JOIN redis_demo.review r ON r.product_id = p.id
    GROUP BY p.id
    ORDER BY p.id
    LIMIT 1000
  `);
  return result.rows;
}

const app = express();
app.use(express.static("public"));

app.get("/api/products", async (req, res) => {
  const start = performance.now();
  let products;
  let from;

  if (req.query.source === "redis") {
    const saved = await redis.get(KEY); // 1. look in Redis

    if (saved) {
      products = JSON.parse(saved); // 2. found: use it (Redis stores text)
      from = "Redis";
    } else {
      products = await getFromDatabase(); // 3. not found: ask the database
      await redis.set(KEY, JSON.stringify(products), { EX: 60 }); // 4. save it for 60 seconds
      from = "database (now saved in Redis)";
    }
  } else {
    products = await getFromDatabase();
    from = "database";
  }

  const timeMs = (performance.now() - start).toFixed(1);
  res.json({ from, timeMs, count: products.length, products });
});

// remove the saved copy, so you can try again
app.delete("/api/cache", async (req, res) => {
  await redis.del(KEY);
  res.json({ message: "Redis cache cleared" });
});

app.listen(5006, "127.0.0.1", () => console.log("Open http://localhost:5006"));

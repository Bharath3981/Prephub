// Run once: creates 5,000 products and 500,000 reviews.
import pg from "pg";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

await db.query(`
  DROP SCHEMA IF EXISTS redis_demo CASCADE;
  CREATE SCHEMA redis_demo;

  CREATE TABLE redis_demo.product (
    id      integer PRIMARY KEY,
    name    text    NOT NULL,
    price   integer NOT NULL,
    details jsonb   NOT NULL  -- nested data, to make the JSON large
  );

  INSERT INTO redis_demo.product
  SELECT n, 'Product ' || n, 100 + n % 900,
         jsonb_build_object(
           'description', repeat('A strong and useful item. ', 5),
           'colors', jsonb_build_array('black', 'white', 'brown'))
  FROM generate_series(1, 5000) AS n;

  CREATE TABLE redis_demo.review (
    product_id integer NOT NULL REFERENCES redis_demo.product(id),
    stars      integer NOT NULL
  );

  -- 100 reviews for each product
  INSERT INTO redis_demo.review
  SELECT p.id, 1 + (p.id + n) % 5
  FROM redis_demo.product p, generate_series(1, 100) AS n;

  ANALYZE redis_demo.product;
  ANALYZE redis_demo.review;
`);

console.log("Done: 5000 products and 500000 reviews created");
await db.end();

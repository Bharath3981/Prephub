// Creates the tables and the sample data. Run it with:  yarn db:setup
// The database and its user must already exist (see the README). It uses DATABASE_URL from .env.local.
import { readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  for (const file of ["db/schema.sql", "db/seed.sql"]) {
    await client.query(await readFile(new URL(`../${file}`, import.meta.url), "utf8"));
    console.log(`ran ${file}`);
  }
  const { rows } = await client.query(
    `SELECT (SELECT count(*) FROM products) AS products, (SELECT count(*) FROM cart_items) AS cart_items, (SELECT count(*) FROM orders) AS orders`,
  );
  console.log("rows now:", rows[0]);
} finally {
  await client.end();
}

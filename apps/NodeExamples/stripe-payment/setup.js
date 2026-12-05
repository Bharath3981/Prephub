// Run once (running it again deletes the orders and starts fresh).
// Everything is in its own schema, so PrepHub's tables are not touched.
import pg from "pg";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

await db.query(`
  DROP SCHEMA IF EXISTS stripe_demo CASCADE;
  CREATE SCHEMA stripe_demo;

  CREATE TABLE stripe_demo.item (
    id          serial PRIMARY KEY,
    name        text    NOT NULL,
    price_cents integer NOT NULL CHECK (price_cents > 0)
  );

  CREATE TABLE stripe_demo.address (
    id          serial PRIMARY KEY,
    full_name   text NOT NULL,
    line1       text NOT NULL,
    city        text NOT NULL,
    state       text NOT NULL,
    postal_code text NOT NULL,
    country     text NOT NULL
  );

  CREATE TABLE stripe_demo.customer_order (
    id                serial PRIMARY KEY,
    address_id        integer NOT NULL REFERENCES stripe_demo.address(id),
    amount_cents      integer NOT NULL CHECK (amount_cents > 0),
    status            text    NOT NULL DEFAULT 'PENDING'
                      CHECK (status IN ('PENDING','PAID','FAILED','REFUND_PENDING','REFUNDED')),
    payment_intent_id text UNIQUE,
    created_at        timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE stripe_demo.order_item (
    order_id    integer NOT NULL REFERENCES stripe_demo.customer_order(id),
    item_id     integer NOT NULL REFERENCES stripe_demo.item(id),
    quantity    integer NOT NULL CHECK (quantity > 0),
    price_cents integer NOT NULL,  -- the price at the time of the order
    PRIMARY KEY (order_id, item_id)
  );

  -- the webhook events we already handled (Stripe can send one more than once)
  CREATE TABLE stripe_demo.webhook_event (
    id          text PRIMARY KEY,
    type        text NOT NULL,
    received_at timestamptz NOT NULL DEFAULT now()
  );

  INSERT INTO stripe_demo.item (name, price_cents) VALUES
    ('Coffee mug', 1500), ('T-shirt', 2500), ('Notebook', 800), ('Backpack', 4500), ('Water bottle', 1200);
`);

console.log("Done: tables and 5 items created");
await db.end();

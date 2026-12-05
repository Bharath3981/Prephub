// The backend: orders in Postgres, money in Stripe. Test mode only.
import express from "express";
import pg from "pg";
import Stripe from "stripe";

const { DATABASE_URL, STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET } = process.env;

if (!STRIPE_SECRET_KEY?.startsWith("sk_test_") || !STRIPE_PUBLISHABLE_KEY?.startsWith("pk_test_")) {
  console.log("Put your TEST keys (sk_test_... and pk_test_...) in the .env file");
  process.exit(1);
}

const stripe = new Stripe(STRIPE_SECRET_KEY);
const db = new pg.Pool({ connectionString: DATABASE_URL });
const app = express();

// run several queries as one: all are saved, or none
async function transaction(work) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// lets an async route report errors instead of crashing
const route = (handler) => (req, res, next) => handler(req, res).catch(next);

// ---------- Webhook: Stripe tells us what really happened ----------
// It must come before express.json(): the signature check needs the raw body.
app.post("/webhook", express.raw({ type: "application/json" }), route(async (req, res) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.get("stripe-signature"), STRIPE_WEBHOOK_SECRET);
  } catch {
    return res.status(400).send("bad signature");
  }

  await transaction(async (client) => {
    // seen this event before? then do nothing
    const saved = await client.query(
      "INSERT INTO stripe_demo.webhook_event (id, type) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [event.id, event.type],
    );
    if (saved.rowCount === 0) return;

    const object = event.data.object;
    // change the status, but only from the statuses that make sense (events can arrive in any order)
    const move = async (paymentIntentId, to, from) => {
      const result = await client.query(
        "UPDATE stripe_demo.customer_order SET status = $2 WHERE payment_intent_id = $1 AND status = ANY($3)",
        [paymentIntentId, to, from],
      );
      if (result.rowCount) console.log(`Webhook ${event.type}: order is now ${to}`);
    };

    if (event.type === "payment_intent.succeeded") await move(object.id, "PAID", ["PENDING", "FAILED"]);
    if (event.type === "payment_intent.payment_failed") await move(object.id, "FAILED", ["PENDING"]);
    if (["refund.created", "refund.updated", "refund.failed"].includes(event.type)) {
      if (object.status === "succeeded") await move(object.payment_intent, "REFUNDED", ["PAID", "REFUND_PENDING"]);
      if (object.status === "failed") await move(object.payment_intent, "PAID", ["REFUND_PENDING", "REFUNDED"]);
    }
    if (event.type === "charge.refunded" && object.refunded) {
      await move(object.payment_intent, "REFUNDED", ["PAID", "REFUND_PENDING"]);
    }
  });

  res.json({ received: true });
}));

app.use(express.json());
app.use(express.static("public"));

// ---------- Items and addresses ----------
app.get("/api/items", route(async (req, res) => {
  const { rows } = await db.query("SELECT id, name, price_cents FROM stripe_demo.item ORDER BY id");
  res.json(rows);
}));

app.get("/api/addresses", route(async (req, res) => {
  const { rows } = await db.query("SELECT * FROM stripe_demo.address ORDER BY id DESC");
  res.json(rows);
}));

app.post("/api/addresses", route(async (req, res) => {
  const fields = ["full_name", "line1", "city", "state", "postal_code", "country"];
  const values = fields.map((field) => String(req.body?.[field] ?? "").trim());
  if (values.some((value) => !value || value.length > 100) || !/^[A-Za-z]{2}$/.test(values[5])) {
    return res.status(400).json({ error: "Fill every field. Country is 2 letters, like IN or US." });
  }
  values[5] = values[5].toUpperCase();
  const { rows } = await db.query(
    `INSERT INTO stripe_demo.address (${fields.join(", ")}) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    values,
  );
  res.status(201).json(rows[0]);
}));

// ---------- Orders ----------
app.post("/api/orders", route(async (req, res) => {
  const { addressId, items } = req.body ?? {};
  const isCount = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
  if (!isCount(addressId, 1e9) || !Array.isArray(items) || !items.length || items.length > 20 ||
      !items.every((i) => isCount(i?.itemId, 1e9) && isCount(i?.quantity, 10)) ||
      new Set(items.map((i) => i.itemId)).size !== items.length) {
    return res.status(400).json({ error: "Choose an address and at least one item (1 to 10 of each)." });
  }

  const address = (await db.query("SELECT * FROM stripe_demo.address WHERE id = $1", [addressId])).rows[0];
  // prices come from OUR database, never from the browser
  const found = (await db.query("SELECT id, price_cents FROM stripe_demo.item WHERE id = ANY($1)",
    [items.map((i) => i.itemId)])).rows;
  if (!address || found.length !== items.length) return res.status(400).json({ error: "Unknown address or item." });

  const priceOf = new Map(found.map((item) => [item.id, item.price_cents]));
  const amount = items.reduce((sum, i) => sum + priceOf.get(i.itemId) * i.quantity, 0);

  // 1. save the order as PENDING
  const orderId = await transaction(async (client) => {
    const { rows } = await client.query(
      "INSERT INTO stripe_demo.customer_order (address_id, amount_cents) VALUES ($1, $2) RETURNING id",
      [addressId, amount],
    );
    for (const item of items) {
      await client.query("INSERT INTO stripe_demo.order_item VALUES ($1, $2, $3, $4)",
        [rows[0].id, item.itemId, item.quantity, priceOf.get(item.itemId)]);
    }
    return rows[0].id;
  });

  // 2. create the PaymentIntent and remember its id: the webhook finds the order with it
  const payment = await stripe.paymentIntents.create({
    amount,
    currency: "usd",
    description: `Order ${orderId}`,
    metadata: { orderId: String(orderId) },
    shipping: {
      name: address.full_name,
      address: { line1: address.line1, city: address.city, state: address.state,
                 postal_code: address.postal_code, country: address.country },
    },
  });
  await db.query("UPDATE stripe_demo.customer_order SET payment_intent_id = $2 WHERE id = $1", [orderId, payment.id]);

  res.status(201).json({ orderId, amount, clientSecret: payment.client_secret, publishableKey: STRIPE_PUBLISHABLE_KEY });
}));

app.get("/api/orders", route(async (req, res) => {
  const { rows } = await db.query(`
    SELECT o.id, o.amount_cents, o.status, o.created_at,
           a.full_name || ', ' || a.line1 || ', ' || a.city || ' ' || a.postal_code || ', ' || a.country AS address,
           string_agg(i.name || ' x ' || oi.quantity, ', ' ORDER BY i.id) AS items
    FROM stripe_demo.customer_order o
    JOIN stripe_demo.address a     ON a.id = o.address_id
    JOIN stripe_demo.order_item oi ON oi.order_id = o.id
    JOIN stripe_demo.item i        ON i.id = oi.item_id
    GROUP BY o.id, a.id
    ORDER BY o.id DESC
  `);
  res.json(rows);
}));

// ---------- Refund (full amount) ----------
app.post("/api/orders/:id/refund", route(async (req, res) => {
  // another website cannot send this content type to us without permission
  if (!req.is("application/json")) return res.status(415).json({ error: "Send JSON." });
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Bad order id." });

  // one step: only a PAID order can move on, so two clicks cannot refund twice
  const { rows } = await db.query(
    `UPDATE stripe_demo.customer_order SET status = 'REFUND_PENDING'
     WHERE id = $1 AND status = 'PAID' RETURNING payment_intent_id`,
    [id],
  );
  if (!rows[0]) return res.status(409).json({ error: "Only a paid order can be refunded." });

  const paymentIntent = rows[0].payment_intent_id;
  try {
    // the idempotency key makes a retry safe: Stripe will not create a second refund
    await stripe.refunds.create({ payment_intent: paymentIntent }, { idempotencyKey: `refund-${paymentIntent}` });
  } catch (error) {
    await db.query("UPDATE stripe_demo.customer_order SET status = 'PAID' WHERE id = $1 AND status = 'REFUND_PENDING'", [id]);
    throw error;
  }
  res.json({ message: "Refund requested. The webhook will mark the order REFUNDED." });
}));

app.use((error, req, res, next) => {
  console.log("Error:", error.message);
  res.status(500).json({ error: "Something went wrong. See the server terminal." });
});

app.listen(5007, "127.0.0.1", () => console.log("Open http://localhost:5007"));

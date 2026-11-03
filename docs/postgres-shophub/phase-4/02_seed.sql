-- ShopHub, phase 4: carts and orders sample data (run once, after 01_schema.sql)
-- The customers, products and prices are the real sample rows from earlier phases.
-- The orders themselves (300 of them, spread over the last 180 days) are generated, because order history cannot be hand-typed.

-- 1. Five carts with a few items each -------------------------------------------------------------------------------
INSERT INTO shop.carts (user_id)
SELECT id FROM shop.users
WHERE email IN ('aarav.mehta@example.com', 'ananya.krishnan@example.com', 'rohan.deshmukh@example.com',
                'priya.venkatesh@example.com', 'karthik.subramanian@example.com');

INSERT INTO shop.cart_items (cart_id, variant_id, quantity)
SELECT c.id, v.id, x.qty
FROM (VALUES
  ('aarav.mehta@example.com',         'SONY-XM5-BLK',    1),
  ('aarav.mehta@example.com',         'BOAT-AD141-BLK',  2),
  ('ananya.krishnan@example.com',     'NIKE-REV7-BLK-9', 1),
  ('rohan.deshmukh@example.com',      'OP12-BLK-12-256', 1),
  ('rohan.deshmukh@example.com',      'JBL-FLIP6-BLU',   1),
  ('priya.venkatesh@example.com',     'PHL-AF9200-BLK',  1),
  ('karthik.subramanian@example.com', 'WC-HYPA-BLK',     1),
  ('karthik.subramanian@example.com', 'MILT-TS1000-SLV', 3)
) AS x (email, sku, qty)
JOIN shop.users            u ON u.email   = x.email
JOIN shop.carts            c ON c.user_id = u.id
JOIN shop.product_variants v ON v.sku     = x.sku;

-- 2. 300 orders. The customers are the active, non-deleted users that have a default address.
--    Each order copies that default address (shipping_*), as a real checkout would.
INSERT INTO shop.orders (user_id, status, shipping_name, shipping_line1, shipping_city, shipping_state, shipping_postal_code, discount, placed_at)
SELECT
  c.user_id,
  (ARRAY['delivered','delivered','delivered','delivered','shipped','paid','cancelled'])[1 + g % 7]::shop.order_status,
  c.recipient_name, c.line1, c.city, c.state, c.postal_code,
  CASE WHEN g % 9 = 0 THEN 200 ELSE 0 END,
  now() - random() * interval '180 days'
FROM generate_series(1, 300) AS g
JOIN (
  SELECT row_number() OVER (ORDER BY u.email) AS rn, u.id AS user_id, a.recipient_name, a.line1, a.city, a.state, a.postal_code
  FROM shop.users u
  JOIN shop.addresses a ON a.user_id = u.id AND a.is_default
  WHERE u.is_active AND u.deleted_at IS NULL
) AS c ON c.rn = 1 + g % (SELECT count(*)
                           FROM shop.users u2
                           JOIN shop.addresses a2 ON a2.user_id = u2.id AND a2.is_default
                           WHERE u2.is_active AND u2.deleted_at IS NULL);

-- 3. Lines for every order: 1 to 4 lines, quantity 1 to 3. Variants come from the active catalog.
--    Title, sku and price are copied from the catalog at this moment (the purchase-time snapshot).
WITH vs AS (
  SELECT array_agg(v.id ORDER BY v.sku) AS ids
  FROM shop.product_variants v
  JOIN shop.products p ON p.id = v.product_id
  WHERE p.status = 'active' AND v.is_active
)
INSERT INTO shop.order_items (order_id, line_no, variant_id, product_title, sku, quantity, unit_price)
SELECT o.id, n, v.id, p.title, v.sku,
       1 + (abs(hashtext(o.id::text || 'q' || n)::bigint) % 3)::int,
       v.price
FROM shop.orders o
CROSS JOIN LATERAL generate_series(1, 1 + (abs(hashtext(o.id::text)::bigint) % 4)::int) AS n
CROSS JOIN vs
JOIN shop.product_variants v ON v.id = vs.ids[1 + (abs(hashtext(o.id::text || '-' || n)::bigint) % cardinality(vs.ids))::int]
JOIN shop.products p ON p.id = v.product_id;

ANALYZE shop.orders; ANALYZE shop.order_items;

-- expected: carts 5, cart_items 8, orders 300, order_items about 750
SELECT (SELECT count(*) FROM shop.carts)       AS carts,
       (SELECT count(*) FROM shop.cart_items)  AS cart_items,
       (SELECT count(*) FROM shop.orders)      AS orders,
       (SELECT count(*) FROM shop.order_items) AS order_items;

-- ShopHub, phase 5: payments, shipments and coupons for the 300 existing orders (run once, after 01_schema.sql)
-- Amounts come from the real order lines. Methods, statuses and dates follow the order status.

-- 1. Coupons ---------------------------------------------------------------------------------------------------------
INSERT INTO shop.coupons (code, discount_percent, valid_from, valid_to, max_uses, is_active) VALUES
  ('WELCOME10', 10, current_date - 365, current_date + 365, NULL, true),
  ('FESTIVE20', 20, current_date - 60,  current_date + 30,  500,  true),
  ('SUMMER15',  15, current_date - 240, current_date - 150, 200,  true),    -- expired
  ('VIP25',     25, current_date - 30,  current_date + 60,  50,   false);   -- switched off

-- 2. The coupon used on every order that has a discount (one coupon per order) ----------------------------------------------
INSERT INTO shop.coupon_redemptions (coupon_id, order_id, redeemed_at)
SELECT c.id, o.id, o.placed_at
FROM shop.orders o
JOIN shop.coupons c ON c.code = CASE WHEN abs(hashtext(o.id::text)::bigint) % 2 = 0 THEN 'WELCOME10' ELSE 'FESTIVE20' END
WHERE o.discount > 0;

-- 3. One final payment for every order: amount = sum of lines minus the discount -------------------------------------------------
WITH totals AS (
  SELECT o.id, o.status, o.placed_at, sum(oi.line_total) - o.discount AS amount
  FROM shop.orders o
  JOIN shop.order_items oi ON oi.order_id = o.id
  GROUP BY o.id, o.status, o.placed_at, o.discount
)
INSERT INTO shop.payments (order_id, amount, method, status, idempotency_key, created_at)
SELECT t.id,
       t.amount,
       (ARRAY['upi','card','netbanking','cod'])[1 + (abs(hashtext(t.id::text)::bigint) % 4)::int],
       (CASE WHEN t.status = 'cancelled'
             THEN CASE WHEN abs(hashtext(t.id::text || 'r')::bigint) % 2 = 0 THEN 'refunded' ELSE 'failed' END
             ELSE 'succeeded' END)::shop.payment_status,
       'pay-' || t.id || '-final',
       t.placed_at + interval '2 minutes'
FROM totals t;

-- 4. About one in six non-cancelled orders also had an earlier FAILED attempt (so an order can have two payment rows) -------------------
INSERT INTO shop.payments (order_id, amount, method, status, idempotency_key, created_at)
SELECT p.order_id, p.amount, 'card', 'failed'::shop.payment_status, 'pay-' || p.order_id || '-try1', p.created_at - interval '1 minute'
FROM shop.payments p
JOIN shop.orders o ON o.id = p.order_id
WHERE o.status <> 'cancelled'
  AND abs(hashtext(p.order_id::text || 'f')::bigint) % 6 = 0;

-- 5. Shipments: one per seller per order (an order with two sellers gets two packages). Cancelled orders ship nothing. -----------------------
INSERT INTO shop.shipments (order_id, seller_id, status, tracking_number, shipped_at, delivered_at)
SELECT o.id,
       p.seller_id,
       (CASE o.status WHEN 'delivered' THEN 'delivered' WHEN 'shipped' THEN 'in_transit' ELSE 'preparing' END)::shop.shipment_status,
       CASE WHEN o.status IN ('delivered', 'shipped') THEN 'TRK' || upper(substr(md5(o.id::text || p.seller_id::text), 1, 10)) END,
       CASE WHEN o.status IN ('delivered', 'shipped') THEN o.placed_at + interval '1 day' END,
       CASE WHEN o.status = 'delivered' THEN o.placed_at + interval '4 days' END
FROM shop.orders o
JOIN shop.order_items oi     ON oi.order_id = o.id
JOIN shop.product_variants v ON v.id = oi.variant_id
JOIN shop.products p         ON p.id = v.product_id
WHERE o.status <> 'cancelled'
GROUP BY o.id, o.status, o.placed_at, p.seller_id;

ANALYZE shop.payments; ANALYZE shop.shipments; ANALYZE shop.coupon_redemptions;

-- expected: coupons 4, redemptions about 34, payments about 340, shipments about 300
SELECT (SELECT count(*) FROM shop.coupons)             AS coupons,
       (SELECT count(*) FROM shop.coupon_redemptions)  AS redemptions,
       (SELECT count(*) FROM shop.payments)            AS payments,
       (SELECT count(*) FROM shop.shipments)           AS shipments;

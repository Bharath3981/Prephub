-- ShopHub, phase 5: joins and subqueries. Run ONE statement at a time and read the result.
-- Check the prompt first: shophub=# is ready, shophub-# means an earlier statement is unfinished (Ctrl+C clears it).

-- 1. INNER JOIN across many tables: follow the foreign keys one hop at a time ----------------------------------------------------------
SELECT o.id, u.full_name, oi.product_title, oi.quantity, s.name AS seller
FROM shop.orders o
JOIN shop.users u            ON u.id  = o.user_id
JOIN shop.order_items oi     ON oi.order_id = o.id
JOIN shop.product_variants v ON v.id  = oi.variant_id
JOIN shop.products p         ON p.id  = v.product_id
JOIN shop.sellers s          ON s.id  = p.seller_id
ORDER BY o.placed_at DESC
LIMIT 5;

-- 2. LEFT JOIN keeps the left rows even with no match -----------------------------------------------------------------------------------
-- 2a. every user with the number of orders (users with none show 0)
SELECT u.full_name, count(o.id) AS orders
FROM shop.users u
LEFT JOIN shop.orders o ON o.user_id = u.id
GROUP BY u.id, u.full_name
ORDER BY orders, u.full_name
LIMIT 8;

-- 2b. anti-join: users who never ordered (LEFT JOIN, then keep the rows where the right side is NULL)
SELECT u.full_name
FROM shop.users u
LEFT JOIN shop.orders o ON o.user_id = u.id
WHERE o.id IS NULL
ORDER BY u.full_name;

-- 2c. the same with NOT EXISTS
SELECT u.full_name
FROM shop.users u
WHERE NOT EXISTS (SELECT 1 FROM shop.orders o WHERE o.user_id = u.id)
ORDER BY u.full_name;

-- 2d. products that were never sold (two hops away, so NOT EXISTS is the clean way)
SELECT p.title, p.status
FROM shop.products p
WHERE NOT EXISTS (
  SELECT 1
  FROM shop.product_variants v
  JOIN shop.order_items oi ON oi.variant_id = v.id
  WHERE v.product_id = p.id
)
ORDER BY p.title;

-- 3. The ON versus WHERE trap with outer joins ------------------------------------------------------------------------------------------
-- 3a. WRONG: the filter in WHERE removes the users without delivered orders, so the LEFT JOIN behaves like an INNER JOIN
SELECT u.full_name, count(o.id) AS delivered_orders
FROM shop.users u
LEFT JOIN shop.orders o ON o.user_id = u.id
WHERE o.status = 'delivered'
GROUP BY u.id, u.full_name
ORDER BY delivered_orders, u.full_name
LIMIT 5;

-- 3b. RIGHT: the filter goes in ON, so users with no delivered orders are kept with 0
SELECT u.full_name, count(o.id) AS delivered_orders
FROM shop.users u
LEFT JOIN shop.orders o ON o.user_id = u.id AND o.status = 'delivered'
GROUP BY u.id, u.full_name
ORDER BY delivered_orders, u.full_name
LIMIT 5;

-- 4. Self join: each category next to its parent --------------------------------------------------------------------------------------------
SELECT c.name AS category, p.name AS parent
FROM shop.categories c
LEFT JOIN shop.categories p ON p.id = c.parent_id
ORDER BY p.name NULLS FIRST, c.name;

-- 5. Many-to-many: coupons and orders through the link table ----------------------------------------------------------------------------------
SELECT c.code, c.discount_percent, count(*) AS times_used
FROM shop.coupons c
LEFT JOIN shop.coupon_redemptions cr ON cr.coupon_id = c.id
GROUP BY c.id, c.code, c.discount_percent
ORDER BY times_used DESC;

-- 6. One order, several payments and several shipments: the row-multiplication trap -------------------------------------------------------------
-- 6a. look at an order that had a failed attempt and a successful one
SELECT o.id, p.status, p.amount, p.idempotency_key
FROM shop.orders o JOIN shop.payments p ON p.order_id = o.id
WHERE o.id = (SELECT order_id FROM shop.payments WHERE idempotency_key LIKE '%-try1' LIMIT 1)
ORDER BY p.created_at;

-- 6b. WRONG: joining items AND payments multiplies the lines by the number of payments
SELECT sum(oi.line_total) AS WRONG_revenue
FROM shop.orders o
JOIN shop.order_items oi ON oi.order_id = o.id
JOIN shop.payments p     ON p.order_id = o.id;
-- RIGHT: take the revenue from the lines alone
SELECT sum(oi.line_total) AS right_revenue FROM shop.order_items oi;

-- 6c. when you need both, aggregate each side first and join the results (one row per order on each side)
SELECT o.id, i.items_total, p.paid_total
FROM shop.orders o
JOIN (SELECT order_id, sum(line_total) AS items_total FROM shop.order_items GROUP BY order_id) i ON i.order_id = o.id
JOIN (SELECT order_id, sum(amount) AS paid_total FROM shop.payments WHERE status = 'succeeded' GROUP BY order_id) p ON p.order_id = o.id
LIMIT 5;

-- 7. UNION versus UNION ALL ------------------------------------------------------------------------------------------------------------------------
SELECT email, 'customer' AS kind FROM shop.users WHERE email LIKE 'a%'
UNION ALL
SELECT email, 'seller'   AS kind FROM shop.sellers;                                -- keeps everything, faster

SELECT name FROM shop.brands WHERE name LIKE 'P%'
UNION
SELECT name FROM shop.brands WHERE name LIKE '%a';                                  -- removes duplicates (Puma matches both)

-- 8. Subqueries -------------------------------------------------------------------------------------------------------------------------------------
-- 8a. scalar subquery: one value used in a comparison
SELECT sku, price FROM shop.product_variants
WHERE price > (SELECT avg(price) FROM shop.product_variants)
ORDER BY price DESC LIMIT 5;

-- 8b. IN: customers that have at least one delivered order
SELECT full_name FROM shop.users
WHERE id IN (SELECT user_id FROM shop.orders WHERE status = 'delivered')
ORDER BY full_name LIMIT 5;

-- 8c. EXISTS: same question, stops at the first match
SELECT u.full_name FROM shop.users u
WHERE EXISTS (SELECT 1 FROM shop.orders o WHERE o.user_id = u.id AND o.status = 'delivered')
ORDER BY u.full_name LIMIT 5;

-- 8d. correlated subquery: the subquery uses a column of the outer row (the date of each customer's latest order)
SELECT u.full_name,
       (SELECT max(o.placed_at)::date FROM shop.orders o WHERE o.user_id = u.id) AS last_order
FROM shop.users u
ORDER BY last_order DESC NULLS LAST
LIMIT 5;

-- 9. Idempotency key: the same request twice must not charge twice --------------------------------------------------------------------------------
BEGIN;
INSERT INTO shop.payments (order_id, amount, method, status, idempotency_key)
SELECT id, 100, 'upi', 'succeeded', 'demo-key-1' FROM shop.orders LIMIT 1;           -- first request: works
INSERT INTO shop.payments (order_id, amount, method, status, idempotency_key)
SELECT id, 100, 'upi', 'succeeded', 'demo-key-1' FROM shop.orders LIMIT 1
ON CONFLICT (idempotency_key) DO NOTHING RETURNING id;                                 -- retry: nothing inserted, no error
ROLLBACK;

-- 10. Join algorithms: see what the planner picks ----------------------------------------------------------------------------------------------------
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF)
SELECT u.full_name, count(*) FROM shop.users u JOIN shop.orders o ON o.user_id = u.id GROUP BY u.id, u.full_name;

-- 11. Things that must FAIL: uncomment one at a time ------------------------------------------------------------------------------------------------------
-- INSERT INTO shop.payments (order_id, amount, method, status, idempotency_key) VALUES (gen_random_uuid(), 100, 'upi', 'succeeded', 'k1');   -- no such order (23503)
-- INSERT INTO shop.payments (order_id, amount, method, status, idempotency_key)
--   SELECT id, 0, 'upi', 'succeeded', 'k2' FROM shop.orders LIMIT 1;                                                                          -- amount must be > 0 (23514)
-- INSERT INTO shop.payments (order_id, amount, method, status, idempotency_key)
--   SELECT id, 10, 'cash', 'succeeded', 'k3' FROM shop.orders LIMIT 1;                                                                        -- method not allowed (23514)
-- DELETE FROM shop.orders WHERE id = (SELECT order_id FROM shop.payments LIMIT 1);                                                           -- payments reference it (23503)
-- INSERT INTO shop.coupons (code, discount_percent, valid_from, valid_to) VALUES ('WELCOME10', 5, current_date, current_date);               -- duplicate code (23505)
-- UPDATE shop.shipments SET shipped_at = NULL, delivered_at = now() WHERE status = 'delivered';                                              -- delivered but never shipped (23514)

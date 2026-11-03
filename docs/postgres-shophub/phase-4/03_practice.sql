-- ShopHub, phase 4: aggregation. Run ONE statement at a time and read the result.
-- Check the prompt first: shophub=# is ready, shophub-# means an earlier statement is unfinished (Ctrl+C clears it).

-- 1. Counting ---------------------------------------------------------------------------------------------------------
SELECT count(*) AS all_orders FROM shop.orders;                                          -- every row
SELECT count(DISTINCT user_id) AS customers_who_ordered FROM shop.orders;                 -- each customer once
SELECT count(*) AS users, count(phone) AS users_with_phone, count(deleted_at) AS soft_deleted FROM shop.users;
                                                                                         -- count(col) skips NULLs; count(*) does not

-- 2. Totals, averages, smallest and largest ---------------------------------------------------------------------------
SELECT sum(line_total) AS revenue_all_lines FROM shop.order_items;
SELECT round(avg(unit_price), 2) AS avg_unit_price, min(unit_price) AS cheapest, max(unit_price) AS dearest FROM shop.order_items;

-- the value of ONE order = sum of its lines minus the order discount
SELECT o.id, sum(oi.line_total) AS lines_total, o.discount, sum(oi.line_total) - o.discount AS order_total
FROM shop.orders o
JOIN shop.order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.discount
ORDER BY order_total DESC
LIMIT 5;

-- 3. GROUP BY ---------------------------------------------------------------------------------------------------------
-- 3a. orders per status
SELECT status, count(*) AS orders FROM shop.orders GROUP BY status ORDER BY orders DESC;

-- 3b. revenue per month, delivered orders only (WHERE filters rows BEFORE grouping)
SELECT date_trunc('month', o.placed_at)::date AS month, sum(oi.line_total) AS revenue
FROM shop.orders o
JOIN shop.order_items oi ON oi.order_id = o.id
WHERE o.status = 'delivered'
GROUP BY 1
ORDER BY 1;

-- 3c. best sellers: units sold and revenue per product title
SELECT oi.product_title, sum(oi.quantity) AS units, sum(oi.line_total) AS revenue
FROM shop.order_items oi
GROUP BY oi.product_title
ORDER BY revenue DESC
LIMIT 5;

-- 3d. top customers by spend
SELECT u.full_name, count(DISTINCT o.id) AS orders, sum(oi.line_total) AS spent
FROM shop.users u
JOIN shop.orders o ON o.user_id = u.id
JOIN shop.order_items oi ON oi.order_id = o.id
GROUP BY u.id, u.full_name
ORDER BY spent DESC
LIMIT 5;

-- 4. HAVING versus WHERE -----------------------------------------------------------------------------------------------
-- WHERE removes rows first; HAVING removes whole groups after the counting
SELECT u.full_name, count(*) AS orders
FROM shop.users u JOIN shop.orders o ON o.user_id = u.id
WHERE o.status <> 'cancelled'                    -- row filter
GROUP BY u.id, u.full_name
HAVING count(*) >= 12                            -- group filter
ORDER BY orders DESC;

-- 5. Collecting values: STRING_AGG, ARRAY_AGG, JSON_AGG ---------------------------------------------------------------------
-- 5a. product titles of each tagged product on one line
SELECT t.name AS tag, string_agg(p.title, ', ' ORDER BY p.title) AS products
FROM shop.tags t
JOIN shop.product_tags pt ON pt.tag_id = t.id
JOIN shop.products p ON p.id = pt.product_id
GROUP BY t.name
ORDER BY t.name;

-- 5b. array of skus per product
SELECT p.title, array_agg(v.sku ORDER BY v.sku) AS skus
FROM shop.products p JOIN shop.product_variants v ON v.product_id = p.id
GROUP BY p.id, p.title
ORDER BY p.title
LIMIT 5;

-- 5c. one order as JSON, the way an API would send it
SELECT o.id, o.status,
       json_agg(json_build_object('sku', oi.sku, 'qty', oi.quantity, 'total', oi.line_total) ORDER BY oi.line_no) AS items
FROM shop.orders o JOIN shop.order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.status
LIMIT 2;

-- 6. FILTER: several conditional counts in ONE pass --------------------------------------------------------------------------
SELECT count(*)                                        AS orders,
       count(*) FILTER (WHERE status = 'delivered')    AS delivered,
       count(*) FILTER (WHERE status = 'cancelled')    AS cancelled,
       count(*) FILTER (WHERE discount > 0)            AS discounted
FROM shop.orders;

-- 7. NULL and empty groups ---------------------------------------------------------------------------------------------------
SELECT sum(line_total) AS sum_of_nothing FROM shop.order_items WHERE quantity > 100;               -- NULL, not 0
SELECT COALESCE(sum(line_total), 0) AS safe_sum FROM shop.order_items WHERE quantity > 100;        -- 0
SELECT round(avg(line_total), 2) AS avg_of_nothing FROM shop.order_items WHERE quantity > 100;      -- NULL again (no rows)

-- 8. Aggregates and joins: the double-counting trap ---------------------------------------------------------------------------
SELECT sum(o.discount) AS WRONG_total_discount
FROM shop.orders o JOIN shop.order_items oi ON oi.order_id = o.id;        -- each discount repeated once per line
SELECT sum(discount) AS right_total_discount FROM shop.orders;            -- each order counted once

-- 9. A median: PERCENTILE_CONT -----------------------------------------------------------------------------------------------------
SELECT round(avg(unit_price), 2) AS average_price,
       percentile_cont(0.5) WITHIN GROUP (ORDER BY unit_price) AS median_price
FROM shop.order_items;

-- 10. Things that must FAIL: uncomment one at a time -------------------------------------------------------------------------------
-- SELECT status, count(*) FROM shop.orders;                                  -- status is not grouped (42803)
-- SELECT status FROM shop.orders WHERE count(*) > 5 GROUP BY status;         -- aggregates are not allowed in WHERE (42803)
-- SELECT user_id, status, count(*) FROM shop.orders GROUP BY user_id;        -- status is not grouped (42803)

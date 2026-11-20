-- MY ANSWERS: Phase 4 (aggregation). Write each query under its question, run it, then send it to Claude to check.
-- Open this file in DBeaver (File > Open File) or VS Code. Keep your corrected versions here so they are never lost.
-- Tables: shop.orders (id, user_id, status, discount, placed_at), shop.order_items (order_id, line_no, sku, quantity, unit_price, line_total),
--         shop.users (id, full_name), shop.tags, shop.product_tags, shop.products.

-- Q1. One row with two columns: total_orders (how many orders) and customers (how many DIFFERENT customers placed them).
--     Expect: 300 and 27.


-- Q2. One number named delivered_revenue: the sum of line_total of all order lines that belong to DELIVERED orders.


-- Q3. Each order status with the number of orders in it (columns status and orders), most common first.
--     Expect 4 rows: delivered 171, and shipped / paid / cancelled 43 each.


-- Q4. Customers with at least 10 NOT cancelled orders: full_name and orders. Biggest numbers first, ties by name.
--     Expect 14 rows, each with 10.


-- Q5. One row per tag: tag name and ALL its product titles joined in one text, separated by ', ' and in alphabetical order.
--     Only tags used by at least one product. Sort by tag. Expect 8 rows.


-- Q6. One row of counters: orders (all), delivered, cancelled, discounted (discount > 0).
--     Expect: 300, 171, 43, 33.


-- Q7. Finance asks for the revenue of orders with status 'placed' (there are none). Return ONE number named placed_revenue
--     that shows 0, not NULL. Expect: 0.


-- Q8. Revenue per month for DELIVERED orders: columns month (the first day of the month, as a date) and revenue. Oldest month first.
--     Expect 7 rows (the orders cover the last 180 days).


-- Q9. The total discount given: ONE number named total_discount. Make sure each order's discount is counted only once.
--     Expect: 6600.


-- Q10. The average and the median of unit_price in order_items, side by side, rounded to 2 decimals
--      (columns average_price and median_price). The median needs PERCENTILE_CONT.
--      Expect: 24206.82 and 4139.10. Why is the average so much bigger than the median? Think about the phone prices.

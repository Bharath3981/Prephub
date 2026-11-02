-- ShopHub, phase 3: querying essentials. Run ONE statement at a time and read the result.
-- Check the prompt first: shophub=# is ready, shophub-# means an earlier statement is unfinished (Ctrl+C clears it).

-- 1. Operators in WHERE -----------------------------------------------------------------------------------------------
-- 1a. comparison
SELECT sku, price FROM shop.product_variants WHERE price >= 1000 AND price <= 5000 ORDER BY price LIMIT 5;

-- 1b. AND binds tighter than OR: the first query is read as  draft  OR  (archived AND no brand)
SELECT count(*) FROM shop.products WHERE status = 'draft' OR status = 'archived' AND brand_id IS NULL;
SELECT count(*) FROM shop.products WHERE (status = 'draft' OR status = 'archived') AND brand_id IS NULL;   -- what you usually mean

-- 1c. IN, NOT IN, BETWEEN (inclusive at both ends)
SELECT count(*) FROM shop.products WHERE status IN ('draft', 'archived');
SELECT count(*) FROM shop.product_variants WHERE price BETWEEN 1000 AND 2000;

-- 2. NULL: the source of many bugs ---------------------------------------------------------------------------------------
-- 2a. IS NULL works; = NULL never does
SELECT count(*) AS without_phone FROM shop.users WHERE phone IS NULL;
SELECT count(*) AS wrong_answer   FROM shop.users WHERE phone = NULL;                  -- 0, silently

-- 2b. <> skips NULL rows; IS DISTINCT FROM keeps them
SELECT count(*) FROM shop.users WHERE phone <> '+919000000001';                         -- NULL phones are missing from this count
SELECT count(*) FROM shop.users WHERE phone IS DISTINCT FROM '+919000000001';           -- NULL phones are included

-- 2c. the NOT IN trap: one NULL in the list and NOT IN returns nothing
SELECT 'row appears' AS result WHERE 3 NOT IN (1, 2);                                   -- one row
SELECT 'row appears' AS result WHERE 3 NOT IN (1, 2, NULL);                             -- no rows at all
-- the safe alternative is NOT EXISTS (or filter the NULLs out of the list)
SELECT 'row appears' AS result WHERE NOT EXISTS (SELECT 1 FROM (VALUES (1), (2), (NULL)) AS t (n) WHERE t.n = 3);

-- 2d. NULL in expressions: COALESCE replaces NULL, NULLIF turns a value into NULL
SELECT full_name, COALESCE(phone, 'no phone') AS phone FROM shop.users WHERE phone IS NULL LIMIT 3;
SELECT 'Mr ' || NULL AS with_operator, concat('Mr ', NULL) AS with_function;             -- NULL versus 'Mr '
SELECT 10 / NULLIF(0, 0) AS safe_divide;                                                 -- NULL instead of "division by zero"
-- SELECT 10 / 0;                                                                         -- FAILS (22012)

-- 3. LIKE and ILIKE ------------------------------------------------------------------------------------------------------------
SELECT title FROM shop.products WHERE title LIKE 'Pro %' LIMIT 3;                       -- starts with "Pro "
SELECT count(*) FROM shop.products WHERE title LIKE '%Lamp%';                            -- contains, case-sensitive
SELECT count(*) FROM shop.products WHERE title ILIKE '%lamp%';                           -- contains, ignores case
SELECT title FROM shop.products WHERE title LIKE '_ro %' LIMIT 3;                        -- _ is exactly one character
SELECT 'Discount 50% off' LIKE '%50\%%' AS literal_percent, 'a_b' LIKE 'a\_b' AS literal_underscore;   -- escape with a backslash

-- 4. CASE and casting ---------------------------------------------------------------------------------------------------------------
SELECT sku, price,
       CASE WHEN price < 1000  THEN 'budget'
            WHEN price < 20000 THEN 'standard'
            ELSE 'premium' END AS tier
FROM shop.product_variants ORDER BY price LIMIT 10;                                      -- first matching WHEN wins

SELECT CASE status WHEN 'active' THEN 'Live' WHEN 'draft' THEN 'Hidden' ELSE 'Retired' END AS label, count(*)
FROM shop.products GROUP BY 1 ORDER BY 2 DESC;

SELECT '42'::int + 1 AS text_to_int, 42::text || '!' AS int_to_text, '2026-11-02'::date + 7 AS date_plus_days, CAST(19.99 AS int) AS rounded_by_cast;

-- 5. Text, number and date functions ---------------------------------------------------------------------------------------------------
SELECT lower(email) AS email, upper(full_name) AS name_upper, length(full_name) AS name_length,
       split_part(email, '@', 2) AS domain, replace(full_name, ' ', '_') AS name_underscored,
       full_name || ' <' || email || '>' AS display
FROM shop.users LIMIT 3;
SELECT trim('   padded   ') AS trimmed, substring('PrepHub' FROM 1 FOR 4) AS first4, left('PrepHub', 4) AS left4;

SELECT round(2.5) AS r1, round(3.14159, 2) AS r2, ceil(2.1) AS up, floor(2.9) AS down,
       5 / 2 AS int_division, 5 / 2.0 AS decimal_division, 5 % 2 AS remainder;

SELECT now() AS right_now, current_date AS today, current_date + 7 AS in_a_week, now() - interval '3 hours' AS three_hours_ago;
SELECT now() AT TIME ZONE 'UTC' AS utc_time, now() AT TIME ZONE 'Asia/Kolkata' AS india_time;

-- 6. Dates in real queries ------------------------------------------------------------------------------------------------------------------
-- 6a. signups per month
SELECT date_trunc('month', created_at)::date AS month, count(*) AS signups
FROM shop.users GROUP BY 1 ORDER BY 1;

-- 6b. extract parts of a date
SELECT extract(year FROM created_at) AS year, extract(month FROM created_at) AS month, count(*)
FROM shop.users GROUP BY 1, 2 ORDER BY 1, 2 LIMIT 6;

-- 6c. one month the safe way: start inclusive, end exclusive
SELECT count(*) FROM shop.users
WHERE created_at >= date_trunc('month', now()) AND created_at < date_trunc('month', now()) + interval '1 month';

-- 6d. the BETWEEN trap: '2026-10-31' means midnight at the START of the 31st, so most of that day is missed
SELECT count(*) FROM shop.users WHERE created_at BETWEEN '2026-10-01' AND '2026-10-31';
SELECT count(*) FROM shop.users WHERE created_at >= '2026-10-01' AND created_at < '2026-11-01';   -- the correct count

-- 6e. a calendar with generate_series: days with zero signups still show up
SELECT d::date AS day, count(u.id) AS signups
FROM generate_series(current_date - 6, current_date, interval '1 day') AS d
LEFT JOIN shop.users u ON u.created_at::date = d::date
GROUP BY 1 ORDER BY 1;

-- 7. generate_series for test data ---------------------------------------------------------------------------------------------------------------
SELECT g FROM generate_series(1, 5) AS g;
SELECT g, 'item-' || g AS name, round((random() * 100)::numeric, 2) AS price FROM generate_series(1, 3) AS g;

-- 8. Pagination: offset versus keyset -------------------------------------------------------------------------------------------------------------
\timing on

-- 8a. OFFSET: the database still reads and throws away all the skipped rows, so deep pages get slower
SELECT id, title, created_at FROM shop.products ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 0;
SELECT id, title, created_at FROM shop.products ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 4000;

-- 8b. KEYSET: remember the last row of the previous page and continue after it
SELECT id, title, created_at FROM shop.products ORDER BY created_at DESC, id DESC LIMIT 20;       -- page 1
-- page 2: paste the created_at and id of the LAST row of page 1 into the two placeholders
-- SELECT id, title, created_at FROM shop.products
-- WHERE (created_at, id) < ('<last created_at>', '<last id>')
-- ORDER BY created_at DESC, id DESC LIMIT 20;

-- 8c. why the second sort column matters: many rows can share a created_at, so without id the order of ties is random
--     and a row can appear on two pages, or on none. Always end the ORDER BY with a unique column.

\timing off

-- 9. Things that must FAIL: uncomment one at a time ---------------------------------------------------------------------------------------------------------
-- SELECT 10 / 0;                                         -- division by zero (22012)
-- SELECT '12abc'::int;                                   -- invalid input syntax for integer (22P02)
-- SELECT * FROM shop.products WHERE status = 'deleted';  -- invalid enum value (22P02)
-- SELECT date '2026-02-30';                              -- date out of range (22008)

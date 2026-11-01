-- ShopHub, phase 2: practice queries. Run them ONE AT A TIME (psql: type or paste one block; DBeaver: Ctrl+Enter).
-- Most changing statements are wrapped in BEGIN ... ROLLBACK so your seed data stays clean.
-- Change ROLLBACK to COMMIT only when you want to keep a change.
-- Check the prompt first: shophub=# is ready, shophub-# means a previous statement is unfinished (Ctrl+C clears it).

-- 0. Look at the data ------------------------------------------------------------------------------------------
SELECT * FROM shop.categories ORDER BY name;
SELECT title, slug, status FROM shop.products ORDER BY title;

-- 1. INSERT in every form -----------------------------------------------------------------------------------------
BEGIN;

-- 1a. one row, listed columns; the others use their defaults. RETURNING shows the generated values.
INSERT INTO shop.brands (name) VALUES ('Sony') RETURNING id, name, created_at;

-- 1b. several rows in one statement
INSERT INTO shop.brands (name) VALUES ('Adidas'), ('Puma'), ('Boat') RETURNING name;

-- 1c. the DEFAULT keyword asks for the column's default explicitly
INSERT INTO shop.sellers (name, email, is_verified) VALUES ('Gadget Gully', 'hi@gadgetgully.example', DEFAULT)
RETURNING id, is_verified;

-- 1d. INSERT ... SELECT: copy an existing product as a draft (note the enum cast)
INSERT INTO shop.products (seller_id, brand_id, category_id, title, slug, description, status, attributes)
SELECT seller_id, brand_id, category_id, title || ' (copy)', slug || '-copy', description, 'draft'::shop.product_status, attributes
FROM shop.products WHERE slug = 'galaxy-s24'
RETURNING id, title, slug, status;

-- 1e. DEFAULT VALUES: a row made only of defaults (needs a table where every column has a default)
CREATE TEMP TABLE visits (id INT GENERATED ALWAYS AS IDENTITY, seen_at TIMESTAMPTZ DEFAULT now());
INSERT INTO visits DEFAULT VALUES RETURNING *;

-- 1f. JSONB and enum values typed in directly
INSERT INTO shop.products (seller_id, category_id, title, slug, status, attributes)
SELECT s.id, c.id, 'Test Charger', 'test-charger', 'active', '{"watts": 65, "ports": ["usbc", "usba"]}'
FROM shop.sellers s, shop.categories c
WHERE s.email = 'sales@techworld.example' AND c.slug = 'electronics'
RETURNING id, title, attributes;

ROLLBACK;

-- 2. Upsert (ON CONFLICT) ------------------------------------------------------------------------------------------
BEGIN;

-- 2a. DO NOTHING: skip names that already exist. Only the new tag comes back.
INSERT INTO shop.tags (name) VALUES ('sale'), ('winter') ON CONFLICT (name) DO NOTHING RETURNING name;

-- 2b. DO UPDATE: insert the variant, or change its price if the sku exists. EXCLUDED = the row we tried to insert.
INSERT INTO shop.product_variants (product_id, sku, color, size, price)
SELECT id, 'S24-BLK-128', 'Black', '128GB', 72999.00 FROM shop.products WHERE slug = 'galaxy-s24'
ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price
RETURNING sku, price;

-- 2c. DO UPDATE with a condition: only lower the price, never raise it
INSERT INTO shop.product_variants (product_id, sku, color, size, price)
SELECT id, 'S24-BLK-128', 'Black', '128GB', 99999.00 FROM shop.products WHERE slug = 'galaxy-s24'
ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price WHERE shop.product_variants.price > EXCLUDED.price
RETURNING sku, price;                       -- returns nothing: the condition was false, so no update happened

-- 2d. name the constraint instead of the columns
INSERT INTO shop.tags (name) VALUES ('sale') ON CONFLICT ON CONSTRAINT tags_name_key DO NOTHING;

ROLLBACK;

-- 3. SELECT basics ----------------------------------------------------------------------------------------------------
-- 3a. aliases and expressions
SELECT sku, price, round(price * 1.18, 2) AS price_with_gst FROM shop.product_variants ORDER BY price DESC LIMIT 5;
SELECT title, upper(title) AS shout, 'ShopHub' AS source FROM shop.products LIMIT 3;

-- 3b. SELECT needs no table
SELECT 1 + 1 AS two, now() AS right_now, current_user;

-- 3c. DISTINCT removes duplicate result rows
SELECT DISTINCT color FROM shop.product_variants ORDER BY color;

-- 3d. DISTINCT ON keeps the FIRST row of each group, in the order you give: the cheapest variant of every product
SELECT DISTINCT ON (product_id) product_id, sku, price
FROM shop.product_variants
ORDER BY product_id, price ASC;

-- 3e. ORDER BY: several columns, DESC, NULLS FIRST / LAST, and a position number
SELECT p.title, b.name AS brand
FROM shop.products p LEFT JOIN shop.brands b ON b.id = p.brand_id
ORDER BY b.name NULLS LAST, p.title;                 -- the product with no brand goes to the end
SELECT p.title, b.name AS brand
FROM shop.products p LEFT JOIN shop.brands b ON b.id = p.brand_id
ORDER BY 2 DESC NULLS FIRST, 1;                      -- 2 means the second selected column

-- 3f. paging: page 2 with 5 rows per page, then the standard-SQL spelling, then WITH TIES
SELECT title FROM shop.products ORDER BY title LIMIT 5 OFFSET 5;
SELECT title FROM shop.products ORDER BY title OFFSET 5 ROWS FETCH FIRST 5 ROWS ONLY;
SELECT sku, price FROM shop.product_variants ORDER BY price DESC FETCH FIRST 6 ROWS WITH TIES;   -- 7 rows: the 7th ties with the 6th

-- 3g. VALUES as a table, TABLE shorthand, CREATE TABLE AS
SELECT * FROM (VALUES (1, 'a'), (2, 'b')) AS t (id, letter);
TABLE shop.brands;                                   -- same as SELECT * FROM shop.brands
CREATE TEMP TABLE active_titles AS SELECT title FROM shop.products WHERE status = 'active';
SELECT count(*) FROM active_titles;

-- 4. UPDATE in every form ----------------------------------------------------------------------------------------------
BEGIN;

-- 4a. many rows with an expression that uses the old value
UPDATE shop.product_variants SET price = round(price * 0.90, 2) WHERE price > 50000 RETURNING sku, price;

-- 4b. one row, enum and timestamp
UPDATE shop.products SET status = 'active', updated_at = now() WHERE slug = 'philips-smart-bulb' RETURNING slug, status;

-- 4c. row-value form: set two columns together
UPDATE shop.product_variants SET (color, size) = ('Jet Black', '256GB') WHERE sku = 'S24-BLK-256' RETURNING sku, color, size;

-- 4d. UPDATE ... FROM: use another table to decide which rows change
UPDATE shop.product_variants v SET price = round(v.price * 0.95, 2)
FROM shop.products p
WHERE p.id = v.product_id AND p.slug = 'levis-511-slim-jeans'
RETURNING v.sku, v.price;

-- 4e. subquery in SET: make the bulb cost the same as the desk lamp
UPDATE shop.product_variants
SET price = (SELECT price FROM shop.product_variants WHERE sku = 'PLDL-WHT-STD')
WHERE sku = 'PSB-WHT-STD'
RETURNING sku, price;

-- 4f. CASE: different discounts in one statement
UPDATE shop.product_variants
SET price = CASE WHEN price >= 50000 THEN round(price * 0.95, 2)
                 WHEN price >= 5000  THEN round(price * 0.97, 2)
                 ELSE price END
RETURNING sku, price;

ROLLBACK;

-- 4g. the danger of no WHERE: this would change EVERY row. Never run an UPDATE or DELETE you have not read twice.
-- BEGIN; UPDATE shop.product_variants SET price = 1; ROLLBACK;

-- 5. DELETE, TRUNCATE and foreign keys -------------------------------------------------------------------------------------
BEGIN;

-- 5a. delete rows and see which ones went
DELETE FROM shop.product_tags WHERE tag_id = (SELECT id FROM shop.tags WHERE name = 'sale') RETURNING product_id;

-- 5b. DELETE ... USING: delete using another table's condition (variants of archived products)
DELETE FROM shop.product_variants v USING shop.products p
WHERE p.id = v.product_id AND p.status = 'archived'
RETURNING v.sku;

-- 5c. deleting a product cascades to its variants and tags (ON DELETE CASCADE)
DELETE FROM shop.products WHERE slug = 'levis-511-slim-jeans' RETURNING slug;
SELECT count(*) AS variants_left FROM shop.product_variants WHERE sku LIKE 'L511%';     -- 0

-- 5d. deleting a brand uses ON DELETE SET NULL: the products stay, their brand becomes NULL
DELETE FROM shop.brands WHERE name = 'Samsung';
SELECT title, brand_id FROM shop.products WHERE slug IN ('galaxy-s24', 'galaxy-book3');

-- 5e. TRUNCATE empties a table quickly (it can be rolled back in Postgres)
TRUNCATE shop.product_tags;
SELECT count(*) FROM shop.product_tags;                -- 0

ROLLBACK;

-- 5f. foreign key rules that block a delete: each of these must FAIL. Read the error code (23503).
-- DELETE FROM shop.sellers WHERE email = 'sales@techworld.example';     -- products still reference this seller
-- DELETE FROM shop.categories WHERE slug = 'electronics';               -- it has child categories (ON DELETE RESTRICT)
-- DELETE FROM shop.categories WHERE slug = 'mobiles';                   -- products still use it
-- TRUNCATE shop.products;                                               -- other tables reference it; needs TRUNCATE ... CASCADE

-- 5g. deleting duplicate rows (first look): keep the lowest id of each sku
CREATE TEMP TABLE dup_demo (id INT, sku TEXT);
INSERT INTO dup_demo VALUES (1, 'A'), (2, 'A'), (3, 'B'), (4, 'B'), (5, 'B'), (6, 'C');
DELETE FROM dup_demo
WHERE ctid IN (SELECT ctid FROM (SELECT ctid, row_number() OVER (PARTITION BY sku ORDER BY id) AS rn FROM dup_demo) x WHERE rn > 1);
SELECT * FROM dup_demo ORDER BY id;                    -- ids 1, 3, 6 remain

-- 6. MERGE (Postgres 15): sync a supplier price feed -------------------------------------------------------------------------
BEGIN;
MERGE INTO shop.product_variants v
USING (VALUES ('S24-BLK-128', 72999.00), ('IP15-BLK-128', 78900.00), ('UNKNOWN-SKU', 100.00)) AS feed (sku, price)
ON v.sku = feed.sku
WHEN MATCHED AND v.price <> feed.price THEN UPDATE SET price = feed.price
WHEN NOT MATCHED THEN DO NOTHING;                      -- the feed has a sku we do not stock: ignore it
SELECT sku, price FROM shop.product_variants WHERE sku IN ('S24-BLK-128', 'IP15-BLK-128');   -- both prices changed
ROLLBACK;

-- 7. COPY: import and export (the CSV commands work in psql, not in DBeaver's editor) ---------------------------------------
-- 7a. export a query as CSV to the screen
COPY (SELECT sku, color, size, price FROM shop.product_variants ORDER BY sku LIMIT 5) TO STDOUT WITH (FORMAT csv, HEADER);

-- 7b. import CSV text typed right after the command, up to the line with \.
CREATE TEMP TABLE price_import (sku TEXT, price NUMERIC(12,2));
COPY price_import FROM STDIN WITH (FORMAT csv, HEADER);
sku,price
S24-BLK-128,72999.00
IP15-BLK-128,78900.00
\.
SELECT * FROM price_import;

-- 7c. file versions: \copy runs on the machine where psql runs (inside the container for docker exec); the plain COPY
--     command reads and writes files on the database SERVER, which needs superuser rights.
-- \copy (SELECT * FROM shop.brands) TO '/tmp/brands.csv' WITH (FORMAT csv, HEADER)

-- 8. Read the catalog design ----------------------------------------------------------------------------------------------------
-- 8a. the category tree (a self join: each category next to its parent)
SELECT c.name AS category, p.name AS parent
FROM shop.categories c LEFT JOIN shop.categories p ON p.id = c.parent_id
ORDER BY p.name NULLS FIRST, c.name;

-- 8b. one product with its seller, brand and category
SELECT pr.title, s.name AS seller, b.name AS brand, c.name AS category, pr.status
FROM shop.products pr
JOIN shop.sellers s ON s.id = pr.seller_id
LEFT JOIN shop.brands b ON b.id = pr.brand_id
JOIN shop.categories c ON c.id = pr.category_id
ORDER BY pr.title;

-- 8c. many-to-many: each product with its tags (rows repeat, one per tag)
SELECT p.title, t.name AS tag
FROM shop.products p
JOIN shop.product_tags pt ON pt.product_id = p.id
JOIN shop.tags t ON t.id = pt.tag_id
ORDER BY p.title, t.name;

-- 8d. tags no product uses (expect clearance), and products with no tags
SELECT t.name FROM shop.tags t LEFT JOIN shop.product_tags pt ON pt.tag_id = t.id WHERE pt.tag_id IS NULL;
SELECT p.title FROM shop.products p WHERE NOT EXISTS (SELECT 1 FROM shop.product_tags pt WHERE pt.product_id = p.id);

-- 8e. JSONB attributes (a first look; phase 9 goes deep)
SELECT title, attributes->>'ram_gb' AS ram_gb FROM shop.products WHERE attributes ? 'ram_gb';

-- 9. Rules that must FAIL: uncomment one at a time and match each error to its rule ------------------------------------------------
-- INSERT INTO shop.product_variants (product_id, sku, color, size, price)
--   SELECT id, 'S24-BLK-128', 'Red', '64GB', 10 FROM shop.products WHERE slug = 'galaxy-s24';          -- duplicate sku (23505)
-- INSERT INTO shop.product_variants (product_id, sku, color, size, price)
--   SELECT id, 'NEW-SKU-1', 'Black', '128GB', 10 FROM shop.products WHERE slug = 'galaxy-s24';         -- same product, colour and size (23505)
-- UPDATE shop.product_variants SET price = -5 WHERE sku = 'S24-BLK-128';                                -- negative price (23514)
-- UPDATE shop.categories SET parent_id = id WHERE slug = 'mobiles';                                     -- own parent (23514)
-- UPDATE shop.products SET status = 'deleted' WHERE slug = 'galaxy-s24';                                -- not an enum value (22P02)
-- INSERT INTO shop.product_tags (product_id, tag_id) SELECT p.id, t.id FROM shop.products p, shop.tags t
--   WHERE p.slug = 'galaxy-s24' AND t.name = '5g';                                                     -- the pair is already linked (23505)
-- UPDATE shop.products SET title = '   ' WHERE slug = 'galaxy-s24';                                     -- blank title (23514)

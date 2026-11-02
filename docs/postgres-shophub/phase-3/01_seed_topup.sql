-- ShopHub, phase 3: bigger data set for practice (run once, in the shophub database)
-- Adds about 2,000 users, 5,000 products and about 8,000 variants using generate_series and random().
-- The password_hash is a placeholder string: these seeded users are for query practice only.

-- 1. Users ----------------------------------------------------------------------------------------------------------
INSERT INTO shop.users (email, full_name, phone, password_hash, is_active, created_at, deleted_at)
SELECT
  'user' || g || '@example.com',
  (ARRAY['Aarav','Vivaan','Diya','Ananya','Rohan','Priya','Karthik','Sneha','Ishaan','Meera'])[1 + g % 10]
    || ' ' ||
  (ARRAY['Sharma','Nair','Iyer','Reddy','Gupta','Das','Patel','Singh','Rao','Khan'])[1 + (g / 10) % 10],
  CASE WHEN g % 10 = 0 THEN NULL ELSE '+91' || (9000000000 + g)::text END,        -- every 10th user has no phone
  'seed-placeholder-not-a-real-hash',
  g % 25 <> 0,                                                                    -- every 25th user is inactive
  now() - random() * interval '730 days',                                         -- signed up within the last 2 years
  CASE WHEN g % 33 = 0 THEN now() - random() * interval '60 days' END             -- about 3% are soft deleted
FROM generate_series(1, 2000) AS g;

-- 2. Products -----------------------------------------------------------------------------------------------------------
-- The three CTEs collect the ids of sellers, brands and sub-categories into arrays, so each product can pick one by position.
WITH s AS (SELECT array_agg(id ORDER BY email) AS ids FROM shop.sellers),
     b AS (SELECT array_agg(id ORDER BY name)  AS ids FROM shop.brands),
     c AS (SELECT array_agg(id ORDER BY slug)  AS ids FROM shop.categories WHERE parent_id IS NOT NULL)
INSERT INTO shop.products (seller_id, brand_id, category_id, title, slug, description, status, attributes, created_at)
SELECT
  s.ids[1 + g % cardinality(s.ids)],
  CASE WHEN g % 15 = 0 THEN NULL ELSE b.ids[1 + g % cardinality(b.ids)] END,      -- every 15th product has no brand
  c.ids[1 + g % cardinality(c.ids)],
  (ARRAY['Classic','Pro','Ultra','Lite','Max','Mini','Eco','Smart'])[1 + g % 8]
    || ' ' ||
  (ARRAY['Widget','Gadget','Jacket','Lamp','Phone','Shoes','Bottle','Backpack','Speaker','Watch'])[1 + (g / 8) % 10]
    || ' ' || g,
  'seed-product-' || g,
  CASE WHEN g % 7 = 0 THEN NULL ELSE 'Seeded product number ' || g END,           -- every 7th product has no description
  (ARRAY['active','active','active','draft','archived'])[1 + g % 5]::shop.product_status,
  jsonb_build_object('batch', g % 20),
  now() - random() * interval '365 days'
FROM generate_series(1, 5000) AS g, s, b, c;

-- 3. Variants: every seeded product gets 1 variant, and each extra one with 60% probability ------------------------------------
INSERT INTO shop.product_variants (product_id, sku, color, size, price, is_active)
SELECT
  p.id,
  'SEED-' || replace(p.slug, 'seed-product-', '') || '-' || v.n,
  (ARRAY['Black','White','Blue'])[v.n],
  (ARRAY['S','M','L'])[v.n],
  round((100 + random() * 49900)::numeric, 2),
  true
FROM shop.products p
CROSS JOIN generate_series(1, 3) AS v (n)
WHERE p.slug LIKE 'seed-product-%'
  AND (v.n = 1 OR random() < 0.6);

-- 4. Refresh the planner's statistics so EXPLAIN shows realistic numbers
ANALYZE shop.users;
ANALYZE shop.products;
ANALYZE shop.product_variants;

-- expected: users about 2,006, products 5,012, variants about 20,000
SELECT (SELECT count(*) FROM shop.users)            AS users,
       (SELECT count(*) FROM shop.products)         AS products,
       (SELECT count(*) FROM shop.product_variants) AS variants;

-- ShopHub, phase 2: sample catalog data (run once, after 01_schema.sql, on empty tables)
-- Parents are inserted before children, and every link is looked up by a readable name or slug.

INSERT INTO shop.sellers (name, email, is_verified) VALUES
  ('TechWorld Retail', 'sales@techworld.example',    true),
  ('Fashion Hub',      'hello@fashionhub.example',   true),
  ('HomeNest',         'contact@homenest.example',   false);

INSERT INTO shop.brands (name) VALUES ('Samsung'), ('Apple'), ('Nike'), ('Levis'), ('Philips');

-- top-level categories first (parent_id stays NULL)
INSERT INTO shop.categories (name, slug) VALUES
  ('Electronics',    'electronics'),
  ('Fashion',        'fashion'),
  ('Home & Kitchen', 'home-kitchen');

-- child categories: look up the parent's id by its slug
INSERT INTO shop.categories (parent_id, name, slug)
SELECT p.id, c.name, c.slug
FROM (VALUES
  ('Mobiles',  'mobiles',        'electronics'),
  ('Laptops',   'laptops',        'electronics'),
  ('Men',       'men-fashion',    'fashion'),
  ('Women',     'women-fashion',  'fashion'),
  ('Lighting',  'lighting',       'home-kitchen')
) AS c (name, slug, parent_slug)
JOIN shop.categories p ON p.slug = c.parent_slug;

INSERT INTO shop.products (seller_id, brand_id, category_id, title, slug, description, status, attributes)
SELECT s.id, b.id, c.id, p.title, p.slug, p.description, p.status::shop.product_status, p.attributes::jsonb
FROM (VALUES
  ('Galaxy S24 5G',            'galaxy-s24',               'sales@techworld.example',  'Samsung', 'mobiles',       'active',   '6.2 inch AMOLED display, fast 5G phone', '{"ram_gb": 8, "storage_gb": 128, "network": "5G"}'),
  ('iPhone 15',                'iphone-15',                'sales@techworld.example',  'Apple',   'mobiles',       'active',   'A16 chip, 48 MP camera',                 '{"ram_gb": 6, "storage_gb": 128, "network": "5G"}'),
  ('Galaxy Book3',             'galaxy-book3',             'sales@techworld.example',  'Samsung', 'laptops',       'active',   '15.6 inch thin and light laptop',        '{"ram_gb": 16, "storage_gb": 512}'),
  ('MacBook Air M2',           'macbook-air-m2',           'sales@techworld.example',  'Apple',   'laptops',       'active',   'M2 chip, 13.6 inch display',             '{"ram_gb": 8, "storage_gb": 256}'),
  ('Air Max Running Shoes',    'air-max-running-shoes',    'hello@fashionhub.example', 'Nike',    'men-fashion',   'active',   'Cushioned everyday running shoes',       '{"material": "mesh"}'),
  ('Levis 511 Slim Jeans',     'levis-511-slim-jeans',     'hello@fashionhub.example', 'Levis',   'men-fashion',   'active',   'Slim fit stretch denim',                 '{"fit": "slim"}'),
  ('Levis Women Denim Jacket', 'levis-women-denim-jacket', 'hello@fashionhub.example', 'Levis',   'women-fashion', 'active',   'Classic trucker jacket',                 '{"fit": "regular"}'),
  ('Nike Dri-FIT T-Shirt',     'nike-dri-fit-tshirt',      'hello@fashionhub.example', 'Nike',    'men-fashion',   'active',   'Sweat-wicking training t-shirt',         '{"material": "polyester"}'),
  ('Philips LED Desk Lamp',    'philips-led-desk-lamp',    'contact@homenest.example', 'Philips', 'lighting',      'active',   'Adjustable LED lamp',                    '{"watts": 9}'),
  ('Philips Smart Bulb',       'philips-smart-bulb',       'contact@homenest.example', 'Philips', 'lighting',      'draft',    'Wi-Fi colour bulb',                      '{"watts": 9, "smart": true}'),
  ('Handmade Table Lamp',      'handmade-table-lamp',      'contact@homenest.example', NULL,      'lighting',      'draft',    'Ceramic base table lamp, no brand',      '{}'),
  ('Galaxy S23',               'galaxy-s23',               'sales@techworld.example',  'Samsung', 'mobiles',       'archived', 'Previous generation phone',              '{"ram_gb": 8, "storage_gb": 128}')
) AS p (title, slug, seller_email, brand, category_slug, status, description, attributes)
JOIN shop.sellers    s ON s.email = p.seller_email
LEFT JOIN shop.brands b ON b.name = p.brand            -- LEFT JOIN so the product without a brand is kept
JOIN shop.categories c ON c.slug = p.category_slug;

INSERT INTO shop.product_variants (product_id, sku, color, size, price)
SELECT p.id, v.sku, v.color, v.size, v.price
FROM (VALUES
  ('galaxy-s24',               'S24-BLK-128',  'Black',      '128GB',    74999.00),
  ('galaxy-s24',               'S24-VIO-128',  'Violet',     '128GB',    74999.00),
  ('galaxy-s24',               'S24-BLK-256',  'Black',      '256GB',    79999.00),
  ('iphone-15',                'IP15-BLK-128', 'Black',      '128GB',    79900.00),
  ('iphone-15',                'IP15-BLU-128', 'Blue',       '128GB',    79900.00),
  ('iphone-15',                'IP15-BLU-256', 'Blue',       '256GB',    89900.00),
  ('galaxy-book3',             'GB3-GRY-512',  'Gray',       '512GB',    84990.00),
  ('macbook-air-m2',           'MBA-SLV-256',  'Silver',     '256GB',    99900.00),
  ('macbook-air-m2',           'MBA-GRY-512',  'Space Gray', '512GB',   119900.00),
  ('air-max-running-shoes',    'AMX-BLK-8',    'Black',      '8',         8995.00),
  ('air-max-running-shoes',    'AMX-BLK-9',    'Black',      '9',         8995.00),
  ('air-max-running-shoes',    'AMX-WHT-9',    'White',      '9',         9495.00),
  ('air-max-running-shoes',    'AMX-WHT-10',   'White',      '10',        9495.00),
  ('levis-511-slim-jeans',     'L511-BLU-30',  'Blue',       '30',        3499.00),
  ('levis-511-slim-jeans',     'L511-BLU-32',  'Blue',       '32',        3499.00),
  ('levis-511-slim-jeans',     'L511-BLK-32',  'Black',      '32',        3699.00),
  ('levis-women-denim-jacket', 'LWDJ-BLU-S',   'Blue',       'S',         4599.00),
  ('levis-women-denim-jacket', 'LWDJ-BLU-M',   'Blue',       'M',         4599.00),
  ('nike-dri-fit-tshirt',      'NDF-BLK-M',    'Black',      'M',         1495.00),
  ('nike-dri-fit-tshirt',      'NDF-BLK-L',    'Black',      'L',         1495.00),
  ('philips-led-desk-lamp',    'PLDL-WHT-STD', 'White',      'One size',  1299.00),
  ('philips-smart-bulb',       'PSB-WHT-STD',  'White',      'One size',   899.00),
  ('handmade-table-lamp',      'HTL-BRN-STD',  'Brown',      'One size',  1999.00),
  ('galaxy-s23',               'S23-BLK-128',  'Black',      '128GB',    49999.00)
) AS v (product_slug, sku, color, size, price)
JOIN shop.products p ON p.slug = v.product_slug;

INSERT INTO shop.tags (name) VALUES
  ('bestseller'), ('new-arrival'), ('sale'), ('5g'), ('running'), ('premium'), ('eco'),
  ('clearance');                       -- used by no product, handy for LEFT JOIN practice

INSERT INTO shop.product_tags (product_id, tag_id)
SELECT p.id, t.id
FROM (VALUES
  ('galaxy-s24',               'new-arrival'),
  ('galaxy-s24',               '5g'),
  ('galaxy-s24',               'bestseller'),
  ('iphone-15',                'premium'),
  ('iphone-15',                '5g'),
  ('iphone-15',                'bestseller'),
  ('galaxy-book3',             'new-arrival'),
  ('macbook-air-m2',           'premium'),
  ('air-max-running-shoes',    'running'),
  ('air-max-running-shoes',    'bestseller'),
  ('levis-511-slim-jeans',     'sale'),
  ('levis-women-denim-jacket', 'sale'),
  ('nike-dri-fit-tshirt',      'running'),
  ('nike-dri-fit-tshirt',      'sale'),
  ('philips-led-desk-lamp',    'eco'),
  ('galaxy-s23',               'sale')
) AS pt (product_slug, tag_name)
JOIN shop.products p ON p.slug = pt.product_slug
JOIN shop.tags     t ON t.name = pt.tag_name;

-- expected: sellers 3, brands 5, categories 8, products 12, variants 24, tags 8, product_tags 16
SELECT (SELECT count(*) FROM shop.sellers)          AS sellers,
       (SELECT count(*) FROM shop.brands)           AS brands,
       (SELECT count(*) FROM shop.categories)       AS categories,
       (SELECT count(*) FROM shop.products)         AS products,
       (SELECT count(*) FROM shop.product_variants) AS variants,
       (SELECT count(*) FROM shop.tags)             AS tags,
       (SELECT count(*) FROM shop.product_tags)     AS product_tags;

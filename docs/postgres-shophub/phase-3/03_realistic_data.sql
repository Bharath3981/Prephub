-- ShopHub, phase 3: a realistic catalog and customers (sample data, hand-written)
-- Products are real models sold in India, with APPROXIMATE sample prices in rupees (not live prices).
-- Sellers, customers, e-mails (example.com) and phone numbers are FICTIONAL placeholders, not real people.
-- Safe to re-run: every insert skips rows that already exist. Run it in a single transaction:
--   docker exec -i tbn-postgres-1 psql -U postgres -d shophub -1 -v ON_ERROR_STOP=1 < docs/postgres-shophub/phase-3/03_realistic_data.sql

-- 1. Brands ------------------------------------------------------------------------------------------------------------
INSERT INTO shop.brands (name) VALUES
  ('OnePlus'), ('Xiaomi'), ('Sony'), ('boAt'), ('HP'), ('Dell'), ('Lenovo'), ('JBL'), ('Adidas'), ('Puma'),
  ('Prestige'), ('Milton'), ('Wildcraft'), ('Casio'), ('Titan'), ('Bajaj'), ('Havells')
ON CONFLICT (name) DO NOTHING;

-- 2. Sellers (fictional businesses) ------------------------------------------------------------------------------------------
INSERT INTO shop.sellers (name, email, is_verified) VALUES
  ('Metro Electronics',  'support@metroelectronics.example', true),
  ('Urban Threads',      'care@urbanthreads.example',        true),
  ('KitchenKraft India', 'sales@kitchenkraft.example',       true),
  ('GadgetGrid',         'hello@gadgetgrid.example',         false)
ON CONFLICT (email) DO NOTHING;

-- 3. Categories: new top-level one first, then sub-categories under existing and new parents ---------------------------------------
INSERT INTO shop.categories (name, slug) VALUES ('Accessories', 'accessories') ON CONFLICT (slug) DO NOTHING;

INSERT INTO shop.categories (parent_id, name, slug)
SELECT p.id, c.name, c.slug
FROM (VALUES
  ('Audio',              'audio',              'electronics'),
  ('Footwear',           'footwear',           'fashion'),
  ('Kitchen Appliances', 'kitchen-appliances', 'home-kitchen'),
  ('Cookware & Bottles', 'cookware-bottles',   'home-kitchen'),
  ('Watches',            'watches',            'accessories'),
  ('Bags',               'bags',               'accessories')
) AS c (name, slug, parent_slug)
JOIN shop.categories p ON p.slug = c.parent_slug
ON CONFLICT (slug) DO NOTHING;

-- 4. Products --------------------------------------------------------------------------------------------------------------------
INSERT INTO shop.products (seller_id, brand_id, category_id, title, slug, description, status, attributes)
SELECT s.id, b.id, c.id, p.title, p.slug, p.description, p.status::shop.product_status, p.attributes::jsonb
FROM (VALUES
  ('Samsung Galaxy M35 5G',              'samsung-galaxy-m35-5g',        'support@metroelectronics.example', 'Samsung',  'mobiles',            'active',   '6000 mAh battery, 50 MP triple camera, 120 Hz display',          '{"ram_gb": 6, "storage_gb": 128, "battery_mah": 6000, "network": "5G"}'),
  ('OnePlus 12',                         'oneplus-12',                   'support@metroelectronics.example', 'OnePlus',  'mobiles',            'active',   'Snapdragon 8 Gen 3, 100 W fast charging',                          '{"ram_gb": 12, "storage_gb": 256, "battery_mah": 5400, "network": "5G"}'),
  ('Redmi Note 13 Pro 5G',               'redmi-note-13-pro-5g',         'support@metroelectronics.example', 'Xiaomi',   'mobiles',            'active',   '200 MP camera, AMOLED display',                                     '{"ram_gb": 8, "storage_gb": 128, "battery_mah": 5100, "network": "5G"}'),
  ('Apple iPhone 15 Pro',                'apple-iphone-15-pro',          'support@metroelectronics.example', 'Apple',    'mobiles',            'active',   'A17 Pro chip, titanium design',                                     '{"ram_gb": 8, "storage_gb": 128, "network": "5G"}'),
  ('HP Pavilion 15',                     'hp-pavilion-15',               'support@metroelectronics.example', 'HP',       'laptops',            'active',   '15.6 inch full HD laptop for work and study',                       '{"ram_gb": 16, "storage_gb": 512, "screen_inch": 15.6}'),
  ('Dell Inspiron 14',                   'dell-inspiron-14',             'support@metroelectronics.example', 'Dell',     'laptops',            'draft',    '14 inch everyday laptop',                                           '{"ram_gb": 16, "storage_gb": 512, "screen_inch": 14}'),
  ('Lenovo IdeaPad Slim 3',              'lenovo-ideapad-slim-3',        'support@metroelectronics.example', 'Lenovo',   'laptops',            'active',   'Thin and light 15 inch laptop',                                     '{"ram_gb": 8, "storage_gb": 512, "screen_inch": 15.6}'),
  ('Sony WH-1000XM5 Headphones',         'sony-wh-1000xm5',              'support@metroelectronics.example', 'Sony',     'audio',              'active',   'Wireless over-ear headphones with noise cancelling',                '{"type": "over-ear", "noise_cancelling": true, "battery_hours": 30}'),
  ('boAt Airdopes 141',                  'boat-airdopes-141',            'hello@gadgetgrid.example',         'boAt',     'audio',              'active',   'True wireless earbuds with long battery life',                      '{"type": "true wireless", "battery_hours": 42}'),
  ('JBL Flip 6 Bluetooth Speaker',       'jbl-flip-6',                   'hello@gadgetgrid.example',         'JBL',      'audio',              'active',   'Portable waterproof speaker',                                       '{"type": "portable speaker", "waterproof": "IP67"}'),
  ('Levis 501 Original Fit Jeans',       'levis-501-original-jeans',     'care@urbanthreads.example',        'Levis',    'men-fashion',        'active',   'Classic straight fit jeans',                                        '{"fit": "original", "material": "cotton"}'),
  ('Adidas Essentials Polo T-Shirt',     'adidas-essentials-polo',       'care@urbanthreads.example',        'Adidas',   'men-fashion',        'active',   'Soft cotton blend polo',                                            '{"material": "cotton blend"}'),
  ('Puma Hooded Sweatshirt',             'puma-hooded-sweatshirt',       'care@urbanthreads.example',        'Puma',     'men-fashion',        'active',   'Fleece hoodie with front pocket',                                   '{"material": "fleece"}'),
  ('Levis Women High Rise Skinny Jeans', 'levis-women-skinny-jeans',     'care@urbanthreads.example',        'Levis',    'women-fashion',      'active',   'High rise stretch skinny jeans',                                    '{"fit": "skinny", "material": "stretch denim"}'),
  ('Puma Women Training Leggings',       'puma-women-leggings',          'care@urbanthreads.example',        'Puma',     'women-fashion',      'active',   'Breathable training leggings',                                      '{"material": "polyester blend"}'),
  ('Nike Revolution 7 Running Shoes',    'nike-revolution-7',            'care@urbanthreads.example',        'Nike',     'footwear',           'active',   'Cushioned road running shoes',                                      '{"use": "running"}'),
  ('Adidas Duramo SL Running Shoes',     'adidas-duramo-sl',             'care@urbanthreads.example',        'Adidas',   'footwear',           'active',   'Lightweight everyday running shoes',                                '{"use": "running"}'),
  ('Puma Smash V2 Sneakers',             'puma-smash-v2',                'care@urbanthreads.example',        'Puma',     'footwear',           'active',   'Casual court-style sneakers',                                       '{"use": "casual"}'),
  ('Philips Air Fryer HD9200',           'philips-air-fryer-hd9200',     'sales@kitchenkraft.example',       'Philips',  'kitchen-appliances', 'active',   'Rapid air technology, 4.1 litre basket',                            '{"capacity_l": 4.1, "power_w": 1400}'),
  ('Prestige PIC 20 Induction Cooktop',  'prestige-pic-20-induction',    'sales@kitchenkraft.example',       'Prestige', 'kitchen-appliances', 'archived', 'Discontinued induction cooktop',                                '{"power_w": 2000}'),
  ('Bajaj Rex 500 W Mixer Grinder',      'bajaj-rex-mixer-grinder',      'sales@kitchenkraft.example',       'Bajaj',    'kitchen-appliances', 'active',   'Mixer grinder with three jars',                                     '{"power_w": 500, "jars": 3}'),
  ('Milton Thermosteel Flip Lid 1000 ml','milton-thermosteel-1000',      'sales@kitchenkraft.example',       'Milton',   'cookware-bottles',   'active',   'Vacuum insulated steel bottle',                                     '{"capacity_ml": 1000, "material": "stainless steel"}'),
  ('Prestige Svachh Pressure Cooker',    'prestige-svachh-pressure-cooker','sales@kitchenkraft.example',     'Prestige', 'cookware-bottles',   'active',   'Aluminium pressure cooker with gasket release system',              '{"material": "aluminium"}'),
  ('Casio Vintage A168WA-1 Watch',       'casio-a168wa-1',               'hello@gadgetgrid.example',         'Casio',    'watches',            'active',   'Classic digital watch',                                             '{"type": "digital"}'),
  ('Titan Neo Analog Watch',             'titan-neo-analog',             'hello@gadgetgrid.example',         'Titan',    'watches',            'active',   'Analog watch with leather strap',                                   '{"type": "analog", "strap": "leather"}'),
  ('Wildcraft Hypa 30 L Backpack',       'wildcraft-hypa-30l',           'care@urbanthreads.example',        'Wildcraft','bags',               'active',   'Everyday backpack with rain cover',                                 '{"capacity_l": 30}'),
  ('Wildcraft Rudy Laptop Backpack',     'wildcraft-rudy-laptop',        'care@urbanthreads.example',        'Wildcraft','bags',               'active',   'Padded laptop compartment, 25 litres',                              '{"capacity_l": 25}'),
  ('Havells LED Batten 20 W',            'havells-led-batten-20w',       'sales@kitchenkraft.example',       'Havells',  'lighting',           'active',   '20 watt LED tube light',                                            '{"watts": 20}'),
  ('Philips LED Bulb 9 W (Pack of 4)',   'philips-led-bulb-9w-pack-4',   'sales@kitchenkraft.example',       'Philips',  'lighting',           'active',   'Energy saving cool white bulbs',                                    '{"watts": 9, "pack": 4}')
) AS p (title, slug, seller_email, brand, category_slug, status, description, attributes)
JOIN shop.sellers     s ON s.email = p.seller_email
LEFT JOIN shop.brands b ON b.name  = p.brand
JOIN shop.categories  c ON c.slug  = p.category_slug
ON CONFLICT (slug) DO NOTHING;

-- 5. Variants (colour, size or capacity, price in rupees) ------------------------------------------------------------------------------
INSERT INTO shop.product_variants (product_id, sku, color, size, price)
SELECT p.id, v.sku, v.color, v.size, v.price
FROM (VALUES
  ('samsung-galaxy-m35-5g',         'SGM35-MBL-6-128',    'Moonlight Blue',   '6GB/128GB',        19999.00),
  ('samsung-galaxy-m35-5g',         'SGM35-MBL-8-256',    'Moonlight Blue',   '8GB/256GB',        22999.00),
  ('samsung-galaxy-m35-5g',         'SGM35-TGR-6-128',    'Thunder Grey',     '6GB/128GB',        19999.00),
  ('oneplus-12',                    'OP12-BLK-12-256',    'Silky Black',      '12GB/256GB',       64999.00),
  ('oneplus-12',                    'OP12-GRN-16-512',    'Flowy Emerald',    '16GB/512GB',       69999.00),
  ('redmi-note-13-pro-5g',          'RN13P-WHT-8-128',    'Arctic White',     '8GB/128GB',        25999.00),
  ('redmi-note-13-pro-5g',          'RN13P-BLK-8-256',    'Midnight Black',   '8GB/256GB',        27999.00),
  ('apple-iphone-15-pro',           'IP15P-NAT-128',      'Natural Titanium', '128GB',           134900.00),
  ('apple-iphone-15-pro',           'IP15P-BLU-256',      'Blue Titanium',    '256GB',           144900.00),
  ('hp-pavilion-15',                'HPPAV15-SLV-16-512', 'Natural Silver',   '16GB/512GB',       62990.00),
  ('dell-inspiron-14',              'DELINS14-SLV-16-512','Platinum Silver',  '16GB/512GB',       58990.00),
  ('lenovo-ideapad-slim-3',         'LENIPS3-GRY-8-512',  'Arctic Grey',      '8GB/512GB',        41990.00),
  ('sony-wh-1000xm5',               'SONY-XM5-BLK',       'Black',            'One size',         29990.00),
  ('sony-wh-1000xm5',               'SONY-XM5-SLV',       'Silver',           'One size',         29990.00),
  ('boat-airdopes-141',             'BOAT-AD141-BLK',     'Black',            'One size',          1299.00),
  ('boat-airdopes-141',             'BOAT-AD141-BLU',     'Blue',             'One size',          1299.00),
  ('jbl-flip-6',                    'JBL-FLIP6-BLK',      'Black',            'One size',          9999.00),
  ('jbl-flip-6',                    'JBL-FLIP6-BLU',      'Blue',             'One size',          9999.00),
  ('levis-501-original-jeans',      'L501-BLU-30',        'Blue',             '30',                3999.00),
  ('levis-501-original-jeans',      'L501-BLU-32',        'Blue',             '32',                3999.00),
  ('levis-501-original-jeans',      'L501-BLU-34',        'Blue',             '34',                3999.00),
  ('levis-501-original-jeans',      'L501-BLK-32',        'Black',            '32',                4199.00),
  ('adidas-essentials-polo',        'ADI-POLO-NVY-M',     'Navy',             'M',                 1799.00),
  ('adidas-essentials-polo',        'ADI-POLO-NVY-L',     'Navy',             'L',                 1799.00),
  ('adidas-essentials-polo',        'ADI-POLO-NVY-XL',    'Navy',             'XL',                1799.00),
  ('puma-hooded-sweatshirt',        'PUMA-HOOD-BLK-M',    'Black',            'M',                 2499.00),
  ('puma-hooded-sweatshirt',        'PUMA-HOOD-BLK-L',    'Black',            'L',                 2499.00),
  ('puma-hooded-sweatshirt',        'PUMA-HOOD-GRY-L',    'Grey',             'L',                 2499.00),
  ('levis-women-skinny-jeans',      'LW-SKN-BLU-28',      'Blue',             '28',                3499.00),
  ('levis-women-skinny-jeans',      'LW-SKN-BLU-30',      'Blue',             '30',                3499.00),
  ('puma-women-leggings',           'PUMA-LEG-BLK-S',     'Black',            'S',                 1699.00),
  ('puma-women-leggings',           'PUMA-LEG-BLK-M',     'Black',            'M',                 1699.00),
  ('nike-revolution-7',             'NIKE-REV7-BLK-8',    'Black',            '8',                 4295.00),
  ('nike-revolution-7',             'NIKE-REV7-BLK-9',    'Black',            '9',                 4295.00),
  ('nike-revolution-7',             'NIKE-REV7-BLK-10',   'Black',            '10',                4295.00),
  ('adidas-duramo-sl',              'ADI-DUR-WHT-8',      'White',            '8',                 3999.00),
  ('adidas-duramo-sl',              'ADI-DUR-WHT-9',      'White',            '9',                 3999.00),
  ('puma-smash-v2',                 'PUMA-SMASH-WHT-8',   'White',            '8',                 2999.00),
  ('puma-smash-v2',                 'PUMA-SMASH-WHT-9',   'White',            '9',                 2999.00),
  ('puma-smash-v2',                 'PUMA-SMASH-WHT-10',  'White',            '10',                2999.00),
  ('philips-air-fryer-hd9200',      'PHL-AF9200-BLK',     'Black',            '4.1 L',             7499.00),
  ('prestige-pic-20-induction',     'PRST-PIC20-BLK',     'Black',            '2000 W',            2499.00),
  ('bajaj-rex-mixer-grinder',       'BAJ-REX-WHT',        'White',            '500 W',             3299.00),
  ('milton-thermosteel-1000',       'MILT-TS1000-SLV',    'Silver',           '1 L',                999.00),
  ('milton-thermosteel-1000',       'MILT-TS1000-BLK',    'Black',            '1 L',               1049.00),
  ('prestige-svachh-pressure-cooker','PRST-SVACHH-5L',    'Silver',           '5 L',               3199.00),
  ('prestige-svachh-pressure-cooker','PRST-SVACHH-3L',    'Silver',           '3 L',               2599.00),
  ('casio-a168wa-1',                'CASIO-A168-SLV',     'Silver',           'One size',          3495.00),
  ('titan-neo-analog',              'TITAN-NEO-BLK',      'Black',            'One size',          4995.00),
  ('titan-neo-analog',              'TITAN-NEO-BRN',      'Brown',            'One size',          5195.00),
  ('wildcraft-hypa-30l',            'WC-HYPA-BLK',        'Black',            '30 L',              1899.00),
  ('wildcraft-hypa-30l',            'WC-HYPA-BLU',        'Blue',             '30 L',              1899.00),
  ('wildcraft-rudy-laptop',         'WC-RUDY-GRY',        'Grey',             '25 L',              2299.00),
  ('havells-led-batten-20w',        'HAV-BAT20-WHT',      'Cool White',       '20 W',               549.00),
  ('philips-led-bulb-9w-pack-4',    'PHL-BULB9-4',        'Cool White',       '9 W, pack of 4',     499.00)
) AS v (product_slug, sku, color, size, price)
JOIN shop.products p ON p.slug = v.product_slug
ON CONFLICT (sku) DO NOTHING;

-- 6. Tags on the new products ----------------------------------------------------------------------------------------------------------------
INSERT INTO shop.product_tags (product_id, tag_id)
SELECT p.id, t.id
FROM (VALUES
  ('samsung-galaxy-m35-5g', '5g'), ('samsung-galaxy-m35-5g', 'bestseller'),
  ('oneplus-12', '5g'), ('oneplus-12', 'premium'),
  ('redmi-note-13-pro-5g', '5g'), ('redmi-note-13-pro-5g', 'sale'),
  ('apple-iphone-15-pro', 'premium'), ('apple-iphone-15-pro', 'new-arrival'),
  ('hp-pavilion-15', 'sale'),
  ('sony-wh-1000xm5', 'premium'), ('sony-wh-1000xm5', 'bestseller'),
  ('boat-airdopes-141', 'bestseller'), ('boat-airdopes-141', 'sale'),
  ('jbl-flip-6', 'new-arrival'),
  ('levis-501-original-jeans', 'bestseller'),
  ('adidas-essentials-polo', 'sale'),
  ('puma-hooded-sweatshirt', 'sale'),
  ('puma-women-leggings', 'running'),
  ('nike-revolution-7', 'running'), ('nike-revolution-7', 'bestseller'),
  ('adidas-duramo-sl', 'running'),
  ('puma-smash-v2', 'sale'),
  ('philips-air-fryer-hd9200', 'bestseller'),
  ('bajaj-rex-mixer-grinder', 'sale'),
  ('milton-thermosteel-1000', 'eco'), ('milton-thermosteel-1000', 'bestseller'),
  ('wildcraft-hypa-30l', 'bestseller'),
  ('havells-led-batten-20w', 'eco'),
  ('philips-led-bulb-9w-pack-4', 'eco'), ('philips-led-bulb-9w-pack-4', 'sale')
) AS pt (product_slug, tag_name)
JOIN shop.products p ON p.slug = pt.product_slug
JOIN shop.tags     t ON t.name = pt.tag_name
ON CONFLICT DO NOTHING;

-- 7. Customers (fictional people from cities across India) -----------------------------------------------------------------------------------------
INSERT INTO shop.users (email, full_name, phone, password_hash)
SELECT u.email, u.full_name, u.phone, crypt('Test@1234', gen_salt('bf'))
FROM (VALUES
  ('aarav.mehta@example.com',         'Aarav Mehta',         '+919000010001'),
  ('ananya.krishnan@example.com',     'Ananya Krishnan',     '+919000010002'),
  ('rohan.deshmukh@example.com',      'Rohan Deshmukh',      '+919000010003'),
  ('priya.venkatesh@example.com',     'Priya Venkatesh',     '+919000010004'),
  ('karthik.subramanian@example.com', 'Karthik Subramanian', '+919000010005'),
  ('sneha.kulkarni@example.com',      'Sneha Kulkarni',      '+919000010006'),
  ('ishaan.malhotra@example.com',     'Ishaan Malhotra',     '+919000010007'),
  ('diya.banerjee@example.com',       'Diya Banerjee',       '+919000010008'),
  ('vihaan.agarwal@example.com',      'Vihaan Agarwal',      '+919000010009'),
  ('kavya.reddy@example.com',         'Kavya Reddy',         '+919000010010'),
  ('arjun.nambiar@example.com',       'Arjun Nambiar',       '+919000010011'),
  ('meera.joshi@example.com',         'Meera Joshi',         '+919000010012'),
  ('rahul.verma@example.com',         'Rahul Verma',         '+919000010013'),
  ('pooja.chauhan@example.com',       'Pooja Chauhan',       '+919000010014'),
  ('siddharth.rao@example.com',       'Siddharth Rao',       NULL),
  ('neha.kapoor@example.com',         'Neha Kapoor',         '+919000010016'),
  ('aditya.patil@example.com',        'Aditya Patil',        '+919000010017'),
  ('lakshmi.pillai@example.com',      'Lakshmi Pillai',      '+919000010018'),
  ('varun.sethi@example.com',         'Varun Sethi',         '+919000010019'),
  ('shreya.bhatt@example.com',        'Shreya Bhatt',        NULL),
  ('manoj.kumar@example.com',         'Manoj Kumar',         '+919000010021'),
  ('fatima.sheikh@example.com',       'Fatima Sheikh',       '+919000010022'),
  ('harpreet.singh@example.com',      'Harpreet Singh',      '+919000010023'),
  ('anjali.mishra@example.com',       'Anjali Mishra',       '+919000010024')
) AS u (email, full_name, phone)
ON CONFLICT (email) DO NOTHING;

-- 8. One default "Home" address for each of those customers (skipped if the customer already has an address) -----------------------------------------------
INSERT INTO shop.addresses (user_id, label, recipient_name, line1, city, state, postal_code, is_default)
SELECT u.id, 'Home', u.full_name, a.line1, a.city, a.state, a.postal_code, true
FROM (VALUES
  ('aarav.mehta@example.com',         '402 Sea Breeze Apartments, Andheri West',  'Mumbai',             'Maharashtra',   '400001'),
  ('ananya.krishnan@example.com',     '17 Gandhi Road, T Nagar',                  'Chennai',            'Tamil Nadu',    '600001'),
  ('rohan.deshmukh@example.com',      'Flat 12, Shivaji Nagar',                   'Pune',               'Maharashtra',   '411001'),
  ('priya.venkatesh@example.com',     '88 MG Road',                               'Bengaluru',          'Karnataka',     '560001'),
  ('karthik.subramanian@example.com', '5 Race Course Road',                       'Coimbatore',         'Tamil Nadu',    '641001'),
  ('sneha.kulkarni@example.com',      '23 Dharampeth',                            'Nagpur',             'Maharashtra',   '440001'),
  ('ishaan.malhotra@example.com',     'B-14 Connaught Place',                     'New Delhi',          'Delhi',         '110001'),
  ('diya.banerjee@example.com',       '9 Park Street',                            'Kolkata',            'West Bengal',   '700001'),
  ('vihaan.agarwal@example.com',      '31 MI Road',                               'Jaipur',             'Rajasthan',     '302001'),
  ('kavya.reddy@example.com',         'Plot 45, Banjara Hills',                   'Hyderabad',          'Telangana',     '500001'),
  ('arjun.nambiar@example.com',       '12 Marine Drive',                          'Kochi',              'Kerala',        '682001'),
  ('meera.joshi@example.com',         '7 CG Road, Navrangpura',                   'Ahmedabad',          'Gujarat',       '380001'),
  ('rahul.verma@example.com',         '56 Hazratganj',                            'Lucknow',            'Uttar Pradesh', '226001'),
  ('pooja.chauhan@example.com',       'House 210, Sector 17',                     'Chandigarh',         'Chandigarh',    '160017'),
  ('siddharth.rao@example.com',       '4 Sayyaji Rao Road',                       'Mysuru',             'Karnataka',     '570001'),
  ('neha.kapoor@example.com',         '19 MG Road, Vijay Nagar',                  'Indore',             'Madhya Pradesh','452001'),
  ('aditya.patil@example.com',        '8 Beach Road',                             'Visakhapatnam',      'Andhra Pradesh','530001'),
  ('lakshmi.pillai@example.com',      '25 Statue Junction, Palayam',              'Thiruvananthapuram', 'Kerala',        '695001'),
  ('varun.sethi@example.com',         '14 Ring Road',                             'Surat',              'Gujarat',       '395001'),
  ('shreya.bhatt@example.com',        '6 New Market, TT Nagar',                   'Bhopal',             'Madhya Pradesh','462001'),
  ('manoj.kumar@example.com',         '33 Fraser Road',                           'Patna',              'Bihar',         '800001'),
  ('fatima.sheikh@example.com',       '10 Main Road, Lalpur',                     'Ranchi',             'Jharkhand',     '834001'),
  ('harpreet.singh@example.com',      '21 Lawrence Road',                         'Amritsar',           'Punjab',        '143001'),
  ('anjali.mishra@example.com',       '15 Janpath',                               'Bhubaneswar',        'Odisha',        '751001')
) AS a (email, line1, city, state, postal_code)
JOIN shop.users u ON u.email = a.email
WHERE NOT EXISTS (SELECT 1 FROM shop.addresses x WHERE x.user_id = u.id);

-- 9. Fresh statistics, then a quick check
ANALYZE shop.users; ANALYZE shop.addresses; ANALYZE shop.products; ANALYZE shop.product_variants;

SELECT
  (SELECT count(*) FROM shop.products WHERE slug NOT LIKE 'seed-product-%')                                   AS real_products,
  (SELECT count(*) FROM shop.product_variants v JOIN shop.products p ON p.id = v.product_id
                                                WHERE p.slug NOT LIKE 'seed-product-%')                       AS real_variants,
  (SELECT count(*) FROM shop.users WHERE email !~ '^user[0-9]+@example.com$')                                  AS real_users,
  (SELECT count(*) FROM shop.brands)                                                                           AS brands,
  (SELECT count(*) FROM shop.categories)                                                                       AS categories;

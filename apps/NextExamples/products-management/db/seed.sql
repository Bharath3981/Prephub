-- Sample data. Safe to run again: rows are only inserted when they are missing.

INSERT INTO users (id, name, email) VALUES (1, 'Demo user', 'demo@example.com')
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, name, category, price, stock) VALUES
  (1, 'Mechanical keyboard',           'Accessories', 79.00,  25),
  (2, 'Wireless mouse',                'Accessories', 29.00,  60),
  (3, '27 inch monitor',               'Displays',   249.00,  12),
  (4, 'USB-C hub',                     'Accessories', 45.00,  40),
  (5, 'Laptop stand',                  'Furniture',   39.00,  18),
  (6, 'Webcam HD',                     'Video',       59.00,   0),
  (7, 'Desk lamp',                     'Furniture',   35.00,  22),
  (8, 'Noise-cancelling headphones',   'Audio',      199.00,   9)
ON CONFLICT (id) DO NOTHING;

-- More sample products, so the search on the Products page has something to filter.
INSERT INTO products (id, name, category, price, stock) VALUES
  (9,  'Wireless keyboard',            'Accessories',  59.00,  34),
  (10, 'Gaming mouse',                 'Accessories',  49.00,  41),
  (11, 'Mouse pad XL',                 'Accessories',  19.00,  80),
  (12, 'USB-C cable 2m',               'Accessories',  12.00, 150),
  (13, 'HDMI cable 3m',                'Accessories',  14.00, 120),
  (14, 'Bluetooth mouse',              'Accessories',  25.00,  55),
  (15, 'Laptop sleeve 15 inch',        'Accessories',  24.00,  28),
  (16, '24 inch monitor',              'Displays',    149.00,  20),
  (17, '32 inch curved monitor',       'Displays',    329.00,   7),
  (18, 'Portable monitor 15.6 inch',   'Displays',    189.00,  11),
  (19, 'Monitor arm',                  'Displays',     79.00,  26),
  (20, 'Bluetooth speaker',            'Audio',        69.00,  38),
  (21, 'Studio headphones',            'Audio',       129.00,  14),
  (22, 'USB microphone',               'Audio',        89.00,   0),
  (23, 'Wireless earbuds',             'Audio',        79.00,  47),
  (24, 'Standing desk',                'Furniture',   399.00,   6),
  (25, 'Ergonomic chair',              'Furniture',   289.00,   9),
  (26, 'Footrest',                     'Furniture',    29.00,  33),
  (27, 'Monitor riser',                'Furniture',    34.00,  30),
  (28, 'Webcam 4K',                    'Video',       129.00,  15),
  (29, 'Ring light',                   'Video',        39.00,  44),
  (30, 'Capture card',                 'Video',       119.00,   0),
  (31, '1TB portable SSD',             'Storage',      99.00,  36),
  (32, '2TB external hard drive',      'Storage',      74.00,  22),
  (33, 'USB flash drive 128GB',        'Storage',      17.00, 200),
  (34, 'SD card 256GB',                'Storage',      29.00,  65),
  (35, 'Wi-Fi 6 router',               'Networking',  109.00,  18),
  (36, 'Ethernet cable 5m',            'Networking',    9.00, 140),
  (37, 'Network switch 8 port',        'Networking',   39.00,  25),
  (38, 'USB Wi-Fi adapter',            'Networking',   21.00,  52),
  (39, 'Game controller',              'Gaming',       59.00,  31),
  (40, 'Gaming headset',               'Gaming',       79.00,  19)
ON CONFLICT (id) DO NOTHING;

-- Two items already in the demo user's cart, so the cart component has something to show before the "add to cart" button exists.
INSERT INTO cart_items (user_id, product_id, quantity) VALUES
  (1, 1, 1),
  (1, 2, 2)
ON CONFLICT (user_id, product_id) DO NOTHING;

-- The id columns above were given by hand, so move the counters past them (the next product gets id 9, not 1).
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products));

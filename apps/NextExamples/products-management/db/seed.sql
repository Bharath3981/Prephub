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

-- Two items already in the demo user's cart, so the cart component has something to show before the "add to cart" button exists.
INSERT INTO cart_items (user_id, product_id, quantity) VALUES
  (1, 1, 1),
  (1, 2, 2)
ON CONFLICT (user_id, product_id) DO NOTHING;

-- The id columns above were given by hand, so move the counters past them (the next product gets id 9, not 1).
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products));

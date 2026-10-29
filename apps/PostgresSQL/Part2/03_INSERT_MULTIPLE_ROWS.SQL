INSERT INTO BASICS.PRODUCTS (NAME, CATEGORY, PRICE, STOCK, SKU, DESCRIPTION) VALUES
('Gaming Headset',      'Electronics', 2499.00,  35, 'ELEC-HEAD-010', '7.1 surround sound headset with microphone'),
('Yoga Mat',            'Sports',       699.00,  90, 'SPRT-YOGA-011', '6 mm non-slip exercise mat'),
('Ceramic Coffee Mug',  'Home',         249.00, 300, 'HOME-MUGC-012', '350 ml dishwasher-safe mug'),
('Gel Pen (Pack of 10)','Stationery',   150.00, 800, 'STAT-GELP-013', 'Smooth blue gel pens'),
('Sunglasses',          'Accessories', 1599.00,  40, 'ACCS-SUNG-014', 'UV400 polarized sunglasses');


SELECT ID, NAME, CATEGORY, PRICE, STOCK, IS_ACTIVE FROM BASICS.PRODUCTS WHERE SKU IN (
    'ELEC-HEAD-010', 'HOME-MUGC-012', 'ACCS-SUNG-014'
);



INSERT INTO BASICS.PRODUCTS (NAME, CATEGORY, PRICE, STOCK, SKU, DESCRIPTION) VALUES
('Apple iPhone 15',        'Electronics', 79999.00,  10, 'ELEC-PHON-015', 'Smartphone with 128 GB storage'),
('Apple iPad Air',         'Electronics', 59999.00,   8, 'ELEC-TABL-016', 'Tablet with 10.9 inch display'),
('Pineapple Juice 1L',     'Grocery',       129.00, 150, 'GROC-JUIC-017', 'Fresh pineapple juice, no added sugar'),
('Green Apple Candle',     'Home',          349.00,  70, 'HOME-CNDL-018', 'Scented candle, apple fragrance'),
('apple cider vinegar',    'Grocery',       299.00,  60, 'GROC-VINE-019', 'lowercase name to test case sensitivity'),
('Samsung Galaxy S24',     'Electronics', 69999.00,  12, 'ELEC-PHON-020', 'Android smartphone'),
('Samsung Galaxy Tab',     'Electronics', 34999.00,   9, 'ELEC-TABL-021', 'Android tablet'),
('Sony Headphones WH-1000','Electronics', 24999.00,  20, 'ELEC-HEAD-022', 'Noise cancelling over-ear headphones'),
('Sony Headphones WH-500', 'Electronics',  7999.00,  33, 'ELEC-HEAD-023', 'Budget on-ear headphones'),
('Discount 50% Sticker',   'Stationery',     49.00, 400, 'STAT-STIK-024', 'Name contains a literal percent sign'),
('Gift_Card_500',          'Gifts',         500.00, 999, 'GIFT-CARD-025', 'Name contains literal underscores'),
('Mouse Pad XL',           'Electronics',   449.00,  55, 'ELEC-MOUS-026', 'Large pad that goes well with a mouse');
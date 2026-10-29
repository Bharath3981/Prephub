CRATE extension if not exists PGCRYPTO;

create table BASICS.PRODUCTS (
	ID UUID primary key default GEN_RANDOM_UUID(),
	NAME TEXT not null,
	CATEGORY TEXT not null,
	PRICE NUMERIC(10,2) not null check (PRICE >= 0),
	STOCK INTEGER not null default 0 check (STOCK >= 0),
	IS_ACTIVE BOOLEAN not null default true,
	SKU TEXT unique,
	DESCRIPTION TEXT,
	CREATE_AT timestamp  default NOW()
);


insert into BASICS.PRODUCTS (
NAME, CATEGORY ,PRICE, STOCK, IS_ACTIVE, SKU, DESCRIPTION
) values ('Wireless Mouse',        'Electronics', 799.00,   120, true,  'ELEC-MOUSE-001', 'Ergonomic 2.4 GHz wireless mouse'),
('Mechanical Keyboard',   'Electronics', 3499.00,   45, true,  'ELEC-KEYB-002',  'Blue-switch mechanical keyboard'),
('USB-C Charger 65W',     'Electronics', 1299.50,   80, true,  'ELEC-CHRG-003',  'Fast charger for laptops and phones'),
('Running Shoes',         'Footwear',    2999.00,   30, true,  'FOOT-RUNS-004',  'Lightweight everyday running shoes'),
('Leather Wallet',        'Accessories',  899.99,   60, true,  'ACCS-WLLT-005',  'Slim genuine leather wallet'),
('Stainless Water Bottle','Home',         549.00,  200, true,  'HOME-BOTL-006',  '750 ml insulated bottle'),
('Notebook (Pack of 5)',  'Stationery',   325.00,  500, true,  'STAT-NOTE-007',  'A5 ruled notebooks'),
('Desk Lamp',             'Home',        1199.00,    0, true,  'HOME-LAMP-008',  'LED lamp with adjustable brightness'),
('Bluetooth Speaker',     'Electronics', 2199.00,   15, false, 'ELEC-SPKR-009',  'Portable speaker, discontinued'),
('Backpack 30L',          'Accessories', 1849.00,   25, true,  NULL,             'Water-resistant laptop backpack');


select * from BASICS.PRODUCTS;




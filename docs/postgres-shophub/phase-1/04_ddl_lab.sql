-- ShopHub, phase 1: DDL and data types lab
-- A scratch area in its own schema "lab", so it never touches the shop tables.
-- Run the sections ONE AT A TIME. Statements marked "-- FAILS" are meant to fail: uncomment, run, read the error.
-- When finished, remove everything with:  DROP SCHEMA lab CASCADE;

CREATE SCHEMA IF NOT EXISTS lab;

-- 1. Data types tour --------------------------------------------------------------------------------

CREATE TABLE lab.type_tour (
  id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  small_n   SMALLINT,                    -- 2 bytes, -32768 to 32767
  int_n     INTEGER,                     -- 4 bytes, about +/- 2.1 billion (the usual choice)
  big_n     BIGINT,                      -- 8 bytes
  price     NUMERIC(10,2),               -- exact decimal: 10 digits in total, 2 after the point
  ratio     DOUBLE PRECISION,            -- approximate decimal (binary floating point)
  title     TEXT,                        -- any length
  code      VARCHAR(5),                  -- at most 5 characters
  fixed     CHAR(3),                     -- always 3 characters, padded with spaces
  flag      BOOLEAN,
  born      DATE,
  at_time   TIME,
  happened  TIMESTAMPTZ,                 -- an exact moment (stored in UTC)
  naive_ts  TIMESTAMP,                   -- date and time with no zone information
  duration  INTERVAL,
  uid       UUID DEFAULT gen_random_uuid(),
  extra     JSONB,
  tags      TEXT[]
);

INSERT INTO lab.type_tour (small_n, int_n, big_n, price, ratio, title, code, fixed, flag, born, at_time, happened, naive_ts, duration, extra, tags)
VALUES (100, 2000000, 9000000000, 1299.50, 0.1, 'A long title is fine', 'ABC', 'xy', true,
        '2026-10-28', '14:30', '2026-10-28 14:30+05:30', '2026-10-28 14:30', '2 days 3 hours',
        '{"color": "red", "sizes": [8, 9, 10]}', ARRAY['new', 'sale'])
RETURNING *;

-- exact versus approximate numbers
SELECT 0.1::double precision + 0.2::double precision = 0.3::double precision AS float_equal,   -- false
       0.1::numeric          + 0.2::numeric          = 0.3::numeric          AS numeric_equal;  -- true

-- limits: each of these fails with a different error code
-- INSERT INTO lab.type_tour (small_n) VALUES (40000);          -- FAILS: smallint out of range (22003)
-- INSERT INTO lab.type_tour (code) VALUES ('TOOLONG');          -- FAILS: value too long for varchar(5) (22001)
-- INSERT INTO lab.type_tour (price) VALUES (123456789.123);     -- FAILS: numeric field overflow (22003)

-- CHAR pads, VARCHAR does not
SELECT length(fixed) AS char3_length, octet_length(fixed) AS char3_bytes, length(code) AS varchar_length FROM lab.type_tour;

-- TIMESTAMPTZ versus TIMESTAMP: same text, different meaning when the session time zone changes
SET timezone = 'UTC';
SELECT happened, naive_ts FROM lab.type_tour;
SET timezone = 'Asia/Kolkata';
SELECT happened, naive_ts FROM lab.type_tour;       -- happened shifted to the new zone, naive_ts did not
RESET timezone;

-- date and interval arithmetic
SELECT born + 30 AS in_30_days, happened + duration AS later, age(now(), happened) AS since;

-- 2. ALTER TABLE: change a table that already exists ----------------------------------------------------

CREATE TABLE lab.pets (id INT PRIMARY KEY, name TEXT);
INSERT INTO lab.pets VALUES (1, 'Tommy'), (2, 'Kitty');

ALTER TABLE lab.pets ADD COLUMN species TEXT;                                  -- new column, NULL for old rows
ALTER TABLE lab.pets ALTER COLUMN species SET DEFAULT 'dog';
UPDATE lab.pets SET species = 'dog' WHERE species IS NULL;
ALTER TABLE lab.pets ALTER COLUMN species SET NOT NULL;                        -- fails if any NULL is left
ALTER TABLE lab.pets ADD COLUMN age TEXT;
UPDATE lab.pets SET age = '3' WHERE id = 1;
ALTER TABLE lab.pets ALTER COLUMN age TYPE INTEGER USING age::integer;         -- USING says how to convert existing values
ALTER TABLE lab.pets ADD CONSTRAINT pets_age_positive CHECK (age >= 0);
ALTER TABLE lab.pets RENAME COLUMN name TO pet_name;
ALTER TABLE lab.pets RENAME TO animals;
ALTER TABLE lab.animals DROP CONSTRAINT pets_age_positive;
ALTER TABLE lab.animals DROP COLUMN age;
\d lab.animals

-- FAILS: SET NOT NULL when a NULL exists
-- ALTER TABLE lab.animals ADD COLUMN owner TEXT;  ALTER TABLE lab.animals ALTER COLUMN owner SET NOT NULL;

-- 3. Sequences, identity and gaps -------------------------------------------------------------------

CREATE SEQUENCE lab.invoice_no START 1000;
SELECT nextval('lab.invoice_no');       -- 1000
SELECT nextval('lab.invoice_no');       -- 1001
SELECT currval('lab.invoice_no');       -- 1001 (last value this session got)
SELECT setval('lab.invoice_no', 5000);  -- jump the counter

CREATE TABLE lab.tickets (
  id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL
);
INSERT INTO lab.tickets (title) VALUES ('first') RETURNING id;      -- 1

BEGIN;
INSERT INTO lab.tickets (title) VALUES ('rolled back') RETURNING id;  -- 2
ROLLBACK;
INSERT INTO lab.tickets (title) VALUES ('second') RETURNING id;     -- 3 (id 2 is lost: sequences never roll back)

-- GENERATED ALWAYS does not let you choose the id
-- INSERT INTO lab.tickets (id, title) VALUES (100, 'manual');      -- FAILS (428C9)
INSERT INTO lab.tickets (id, title) OVERRIDING SYSTEM VALUE VALUES (100, 'manual');  -- works, but avoid it

-- 4. Generated (computed) columns -------------------------------------------------------------------

CREATE TABLE lab.line_items (
  qty        INTEGER       NOT NULL CHECK (qty > 0),
  unit_price NUMERIC(10,2) NOT NULL,
  total      NUMERIC(12,2) GENERATED ALWAYS AS (qty * unit_price) STORED
);
INSERT INTO lab.line_items (qty, unit_price) VALUES (3, 199.99) RETURNING *;       -- total = 599.97
-- INSERT INTO lab.line_items (qty, unit_price, total) VALUES (1, 10, 999);        -- FAILS: cannot insert into a generated column
UPDATE lab.line_items SET qty = 5 RETURNING *;                                       -- total is recomputed for you

-- 5. Foreign key actions: what happens when the parent row is deleted ---------------------------------

CREATE TABLE lab.parent (id INT PRIMARY KEY, name TEXT);
CREATE TABLE lab.child_cascade  (id INT PRIMARY KEY, parent_id INT REFERENCES lab.parent (id) ON DELETE CASCADE);
CREATE TABLE lab.child_restrict (id INT PRIMARY KEY, parent_id INT REFERENCES lab.parent (id) ON DELETE RESTRICT);
CREATE TABLE lab.child_setnull  (id INT PRIMARY KEY, parent_id INT REFERENCES lab.parent (id) ON DELETE SET NULL);

INSERT INTO lab.parent VALUES (1, 'p1'), (2, 'p2'), (3, 'p3');
INSERT INTO lab.child_cascade  VALUES (1, 1);
INSERT INTO lab.child_restrict VALUES (1, 2);
INSERT INTO lab.child_setnull  VALUES (1, 3);

DELETE FROM lab.parent WHERE id = 1;       -- ok: the child_cascade row disappears too
SELECT * FROM lab.child_cascade;            -- 0 rows
-- DELETE FROM lab.parent WHERE id = 2;     -- FAILS: RESTRICT blocks it (23503)
DELETE FROM lab.parent WHERE id = 3;       -- ok: child_setnull.parent_id becomes NULL
SELECT * FROM lab.child_setnull;
-- inserting a child for a parent that does not exist also fails
-- INSERT INTO lab.child_restrict VALUES (2, 99);                                  -- FAILS (23503)

-- 6. Enums and domains --------------------------------------------------------------------------------

CREATE TYPE lab.order_status AS ENUM ('placed', 'paid', 'shipped', 'delivered');
CREATE TABLE lab.orders_demo (id INT PRIMARY KEY, status lab.order_status NOT NULL DEFAULT 'placed');
INSERT INTO lab.orders_demo VALUES (1, 'paid'), (2, 'shipped'), (3, 'placed');
SELECT * FROM lab.orders_demo ORDER BY status;       -- sorted by the enum's declared order, not alphabetically
-- INSERT INTO lab.orders_demo VALUES (4, 'lost');   -- FAILS: invalid input value for enum (22P02)
ALTER TYPE lab.order_status ADD VALUE 'cancelled';   -- adding is easy, removing a value is not
SELECT enum_range(NULL::lab.order_status);

CREATE DOMAIN lab.pincode AS TEXT CHECK (VALUE ~ '^[0-9]{6}$');   -- a reusable type with its own rule
CREATE TABLE lab.places (id INT PRIMARY KEY, pin lab.pincode);
INSERT INTO lab.places VALUES (1, '560001');
-- INSERT INTO lab.places VALUES (2, '56');          -- FAILS: violates the domain's check

-- 7. Composite primary key and composite unique -----------------------------------------------------------

CREATE TABLE lab.cart_items (
  cart_id    INT NOT NULL,
  variant_id INT NOT NULL,
  quantity   INT NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (cart_id, variant_id)                  -- the PAIR must be unique, each column alone may repeat
);
INSERT INTO lab.cart_items VALUES (1, 10, 2), (1, 11, 1), (2, 10, 5);     -- fine: no pair repeats
-- INSERT INTO lab.cart_items VALUES (1, 10, 9);     -- FAILS: duplicate key value (23505)
INSERT INTO lab.cart_items VALUES (1, 10, 9) ON CONFLICT (cart_id, variant_id) DO UPDATE SET quantity = lab.cart_items.quantity + EXCLUDED.quantity;

CREATE TABLE lab.variants (
  id         INT PRIMARY KEY,
  product_id INT NOT NULL,
  color      TEXT NOT NULL,
  size       TEXT NOT NULL,
  UNIQUE (product_id, color, size)                   -- a product cannot have the same colour and size twice
);

-- 8. DELETE versus TRUNCATE versus DROP -------------------------------------------------------------------

CREATE TABLE lab.scratch (id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, v TEXT);
INSERT INTO lab.scratch (v) SELECT 'row ' || g FROM generate_series(1, 5) g;
DELETE FROM lab.scratch;                                              -- removes rows one by one; the counter keeps going
INSERT INTO lab.scratch (v) VALUES ('after delete') RETURNING id;     -- 6
TRUNCATE TABLE lab.scratch RESTART IDENTITY;                          -- empties the table fast and resets the counter
INSERT INTO lab.scratch (v) VALUES ('after truncate') RETURNING id;   -- 1
DROP TABLE lab.scratch;                                               -- removes the table itself

-- 9. More ways to create tables, and more constraint tricks ------------------------------------------------

-- copy a table's structure, or the result of a query
CREATE TABLE lab.animals_copy (LIKE lab.animals INCLUDING ALL);              -- same columns, defaults, constraints, indexes; no rows
CREATE TABLE lab.first_animal AS SELECT * FROM lab.animals WHERE id = 1;     -- CREATE TABLE AS: copies rows only, no constraints or keys
\d lab.first_animal

-- temporary and unlogged tables
CREATE TEMP TABLE tmp_numbers (n INT);                                        -- exists only for this session, then vanishes
CREATE UNLOGGED TABLE lab.fast_cache (k TEXT PRIMARY KEY, v TEXT);            -- faster writes, but emptied after a crash

-- named constraints (error messages show the name) and COMMENT ON
CREATE TABLE lab.accounts (
  id      INT PRIMARY KEY,
  email   TEXT,
  balance NUMERIC(12,2) NOT NULL DEFAULT 0,
  CONSTRAINT accounts_email_key       UNIQUE (email),
  CONSTRAINT accounts_balance_nonneg  CHECK (balance >= 0)
);
COMMENT ON TABLE lab.accounts IS 'Practice accounts';
COMMENT ON COLUMN lab.accounts.balance IS 'Never negative';
-- INSERT INTO lab.accounts VALUES (1, 'a@x.com', -5);        -- FAILS and the error names accounts_balance_nonneg
INSERT INTO lab.accounts VALUES (1, 'a@x.com', 100), (2, 'b@x.com', 50);

-- NOT VALID then VALIDATE: add a rule without checking old rows at once, check them afterwards
ALTER TABLE lab.accounts ADD CONSTRAINT accounts_balance_max CHECK (balance < 1000) NOT VALID;
ALTER TABLE lab.accounts VALIDATE CONSTRAINT accounts_balance_max;

-- deferrable foreign key: the check happens at COMMIT, not per statement
CREATE TABLE lab.dept (id INT PRIMARY KEY);
CREATE TABLE lab.emp  (id INT PRIMARY KEY, dept_id INT REFERENCES lab.dept (id) DEFERRABLE INITIALLY DEFERRED);
BEGIN;
INSERT INTO lab.emp  VALUES (1, 10);     -- child first: no error yet
INSERT INTO lab.dept VALUES (10);        -- parent arrives
COMMIT;                                  -- the check runs now and passes

-- foreign key to a UNIQUE column (not only a primary key) and ON UPDATE
CREATE TABLE lab.countries (code CHAR(2) UNIQUE, name TEXT);
CREATE TABLE lab.cities (id INT PRIMARY KEY, country_code CHAR(2) REFERENCES lab.countries (code) ON UPDATE CASCADE);

-- IF EXISTS makes scripts safe to re-run
DROP TABLE IF EXISTS lab.does_not_exist;
ALTER TABLE lab.accounts ADD COLUMN IF NOT EXISTS nickname TEXT;
ALTER TABLE lab.accounts DROP COLUMN IF EXISTS nickname;

-- 10. Look at what you created ---------------------------------------------------------------------------------
-- \dt lab.*
-- \d lab.type_tour
-- \ds lab.*          (sequences)
-- \dT lab.*          (types)

-- Clean up when you are done:
-- DROP SCHEMA lab CASCADE;

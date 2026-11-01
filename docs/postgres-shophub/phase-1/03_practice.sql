-- ShopHub, module 1: practice queries. Run them ONE AT A TIME in psql or DBeaver and read the result.

-- 1. Reading -----------------------------------------------------------------------------------

-- live users only (not soft deleted), newest first
SELECT email, full_name, is_active FROM shop.users WHERE deleted_at IS NULL ORDER BY created_at DESC;

-- email is CITEXT, so this still finds Asha
SELECT full_name FROM shop.users WHERE email = 'ASHA@EXAMPLE.COM';

-- users without a phone number
SELECT email FROM shop.users WHERE phone IS NULL;

-- how many addresses per user, including users with none (expect Kiran = 0)
SELECT u.email, count(a.id) AS addresses
FROM shop.users u
LEFT JOIN shop.addresses a ON a.user_id = u.id
GROUP BY u.email
ORDER BY addresses DESC, u.email;

-- each user's default address
SELECT u.full_name, a.line1, a.city
FROM shop.users u
JOIN shop.addresses a ON a.user_id = u.id AND a.is_default;

-- users who have no address (expect Kiran)
SELECT u.email FROM shop.users u WHERE NOT EXISTS (SELECT 1 FROM shop.addresses a WHERE a.user_id = u.id);

-- 2. Constraints: each of these must FAIL. Read the error, then explain which rule stopped it. ---

-- duplicate email, different case                      -> unique violation (23505)
-- INSERT INTO shop.users (email, full_name, password_hash) VALUES ('Asha@Example.com', 'Copy', 'x');
-- empty name                                           -> check violation (23514)
-- INSERT INTO shop.users (email, full_name, password_hash) VALUES ('new@example.com', '   ', 'x');
-- bad phone                                            -> check violation
-- INSERT INTO shop.users (email, full_name, phone, password_hash) VALUES ('p@example.com', 'P', '12345', 'x');
-- missing required column                              -> not-null violation (23502)
-- INSERT INTO shop.users (email, full_name) VALUES ('q@example.com', 'Q');
-- address for a user that does not exist               -> foreign key violation (23503)
-- INSERT INTO shop.addresses (user_id, recipient_name, line1, city, state, postal_code)
--   VALUES (gen_random_uuid(), 'Ghost', '1 Street', 'City', 'State', '123456');
-- bad postal code                                      -> check violation
-- UPDATE shop.addresses SET postal_code = '12AB' WHERE label = 'Office';
-- second default address for Asha                      -> unique violation on uq_addresses_one_default
-- UPDATE shop.addresses SET is_default = true WHERE label = 'Office';

-- 3. Writing -----------------------------------------------------------------------------------

-- insert and get the generated id back
INSERT INTO shop.users (email, full_name, phone, password_hash)
VALUES ('neha@example.com', 'Neha Joshi', '+919700011122', crypt('Test@1234', gen_salt('bf')))
RETURNING id, email, created_at;

-- upsert: insert a new user, or update the name if the email already exists
INSERT INTO shop.users (email, full_name, phone, password_hash)
VALUES ('neha@example.com', 'Neha J. Joshi', '+919391431530' 'unused-on-conflict')
ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone updated_at = now()
RETURNING id, full_name, updated_at;

-- update with RETURNING
UPDATE shop.users SET phone = '+919812300000', updated_at = now() WHERE email = 'kiran@example.com'
RETURNING email, phone;

-- soft delete, then check that live users no longer include her
UPDATE shop.users SET deleted_at = now(), is_active = false WHERE email = 'neha@example.com';
SELECT email FROM shop.users WHERE deleted_at IS NULL;

-- 4. Switching the default address safely --------------------------------------------------------
-- Make Meera's "Parents" address her default. Clear the old default FIRST, otherwise the partial
-- unique index rejects two defaults at the same time. The transaction keeps it all-or-nothing.
BEGIN;
UPDATE shop.addresses SET is_default = false
 WHERE user_id = (SELECT id FROM shop.users WHERE email = 'meera@example.com') AND is_default;
UPDATE shop.addresses SET is_default = true
 WHERE user_id = (SELECT id FROM shop.users WHERE email = 'meera@example.com') AND label = 'Parents';
COMMIT;

-- 5. Foreign key action: ON DELETE CASCADE. Safe to try because of ROLLBACK. -------------------------
BEGIN;
DELETE FROM shop.users WHERE email = 'ravi@example.com';
SELECT count(*) AS ravi_addresses_left FROM shop.addresses a
 WHERE a.recipient_name = 'Ravi Sharma';         -- 0 inside the transaction: the address went with the user
ROLLBACK;                                         -- undo; Ravi and his address are back

-- 6. Inspecting the structure ------------------------------------------------------------------
-- \d shop.users
-- \d shop.addresses
-- \di shop.*

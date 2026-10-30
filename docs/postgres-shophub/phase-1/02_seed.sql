-- ShopHub, module 1: sample data (run after 01_schema.sql, once, on empty tables)
-- All users get the same TEST password, hashed with bcrypt. This is local practice data only.

INSERT INTO shop.users (email, full_name, phone, password_hash, is_active, deleted_at)
SELECT v.email, v.full_name, v.phone, crypt('Test@1234', gen_salt('bf')), v.is_active, v.deleted_at
FROM (VALUES
  ('asha@example.com',  'Asha Kumar',  '+919876543210', true,  NULL::timestamptz),
  ('ravi@example.com',  'Ravi Sharma', '+919812345678', true,  NULL),
  ('meera@example.com', 'Meera Nair',  '+919845012345', true,  NULL),
  ('kiran@example.com', 'Kiran Rao',   NULL,            true,  NULL),                       -- no phone, no addresses
  ('divya@example.com', 'Divya Iyer',  '+919900112233', false, NULL),                       -- inactive
  ('arjun@example.com', 'Arjun Mehta', '+919811122233', false, now() - interval '10 days')  -- soft deleted
) AS v (email, full_name, phone, is_active, deleted_at);

INSERT INTO shop.addresses (user_id, label, recipient_name, line1, line2, city, state, postal_code, is_default)
SELECT u.id, a.label, a.recipient_name, a.line1, a.line2, a.city, a.state, a.postal_code, a.is_default
FROM (VALUES
  ('asha@example.com',  'Home',    'Asha Kumar',  '12 MG Road',            'Near Metro', 'Bengaluru', 'Karnataka',   '560001', true),
  ('asha@example.com',  'Office',  'Asha Kumar',  'Tech Park, Whitefield', NULL,         'Bengaluru', 'Karnataka',   '560066', false),
  ('ravi@example.com',  'Home',    'Ravi Sharma', '45 Park Street',        NULL,         'Kolkata',   'West Bengal', '700016', true),
  ('meera@example.com', 'Home',    'Meera Nair',  '7 Marine Drive',        'Flat 4B',    'Kochi',     'Kerala',      '682031', true),
  ('meera@example.com', 'Parents', 'Nair Family', '22 Temple Road',        NULL,         'Thrissur',  'Kerala',      '680001', false),
  ('meera@example.com', 'Hostel',  'Meera Nair',  '5 FC Road',             'Room 12',    'Pune',      'Maharashtra', '411001', false),
  ('divya@example.com', 'Home',    'Divya Iyer',  '3 Anna Salai',          NULL,         'Chennai',   'Tamil Nadu',  '600002', true),
  ('arjun@example.com', 'Home',    'Arjun Mehta', '88 Linking Road',       NULL,         'Mumbai',    'Maharashtra', '400050', true)
) AS a (email, label, recipient_name, line1, line2, city, state, postal_code, is_default)
JOIN shop.users u ON u.email = a.email;

-- expected: 6 users, 8 addresses
SELECT (SELECT count(*) FROM shop.users) AS users, (SELECT count(*) FROM shop.addresses) AS addresses;

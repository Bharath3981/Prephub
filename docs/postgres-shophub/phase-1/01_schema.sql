-- ShopHub, module 1: users and addresses
-- Run in a NEW database (for example: createdb shophub).

CREATE SCHEMA IF NOT EXISTS shop;

CREATE EXTENSION IF NOT EXISTS citext;     -- case-insensitive text type, used for email
CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- crypt() and gen_salt(), used by the seed to hash a test password

CREATE TABLE shop.users (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  email         CITEXT      NOT NULL UNIQUE,
  full_name     TEXT        NOT NULL CHECK (length(trim(full_name)) > 0),
  phone         TEXT        CHECK (phone ~ '^\+?[0-9]{10,15}$'),
  password_hash TEXT        NOT NULL,
  is_active     BOOLEAN     NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ
);

CREATE TABLE shop.addresses (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID        NOT NULL REFERENCES shop.users (id) ON DELETE CASCADE,
  label          TEXT        NOT NULL DEFAULT 'Home',
  recipient_name TEXT        NOT NULL,
  line1          TEXT        NOT NULL,
  line2          TEXT,
  city           TEXT        NOT NULL,
  state          TEXT        NOT NULL,
  postal_code    TEXT        NOT NULL CHECK (postal_code ~ '^[0-9]{6}$'),
  country_code   CHAR(2)     NOT NULL DEFAULT 'IN',
  is_default     BOOLEAN     NOT NULL DEFAULT false,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- foreign key columns are not indexed automatically in Postgres
CREATE INDEX idx_addresses_user_id ON shop.addresses (user_id);

-- partial unique index: a user may have many addresses but only ONE with is_default = true
CREATE UNIQUE INDEX uq_addresses_one_default ON shop.addresses (user_id) WHERE is_default;

COMMENT ON TABLE  shop.users IS 'Customer accounts. deleted_at is a soft delete marker.';
COMMENT ON COLUMN shop.users.password_hash IS 'bcrypt hash, never the plain password.';

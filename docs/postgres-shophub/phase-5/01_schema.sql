-- ShopHub, phase 5: payments, shipments and coupons (run in the shophub database, after phase 4)
-- Run this WHOLE file from the first line:
--   docker exec -i tbn-postgres-1 psql -U postgres -d shophub -v ON_ERROR_STOP=1 < docs/postgres-shophub/phase-5/01_schema.sql

CREATE TYPE shop.payment_status  AS ENUM ('pending', 'succeeded', 'failed', 'refunded');
CREATE TYPE shop.shipment_status AS ENUM ('preparing', 'in_transit', 'delivered', 'returned');

-- A payment attempt for an order. One order can have several attempts (a failed one, then a successful one).
CREATE TABLE shop.payments (
  id              UUID               PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        UUID               NOT NULL REFERENCES shop.orders (id) ON DELETE RESTRICT,   -- money records must never vanish with an order
  amount          NUMERIC(12,2)      NOT NULL CHECK (amount > 0),
  method          TEXT               NOT NULL CHECK (method IN ('upi', 'card', 'netbanking', 'cod')),
  status          shop.payment_status NOT NULL,
  idempotency_key TEXT               NOT NULL UNIQUE,    -- the same request sent twice cannot create two payments
  created_at      TIMESTAMPTZ        NOT NULL DEFAULT now()
);
CREATE INDEX idx_payments_order_id ON shop.payments (order_id);

-- A shipment: one package sent by ONE seller. An order with products from two sellers has two shipments.
CREATE TABLE shop.shipments (
  id              UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        UUID                NOT NULL REFERENCES shop.orders (id) ON DELETE RESTRICT,
  seller_id       UUID                NOT NULL REFERENCES shop.sellers (id),
  status          shop.shipment_status NOT NULL DEFAULT 'preparing',
  tracking_number TEXT                UNIQUE,            -- empty until the package is handed to the courier
  shipped_at      TIMESTAMPTZ,
  delivered_at    TIMESTAMPTZ,
  CHECK (delivered_at IS NULL OR shipped_at IS NOT NULL)  -- it cannot be delivered before it was shipped
);
CREATE INDEX idx_shipments_order_id  ON shop.shipments (order_id);
CREATE INDEX idx_shipments_seller_id ON shop.shipments (seller_id);

CREATE TABLE shop.coupons (
  id               UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  code             TEXT    NOT NULL UNIQUE,
  discount_percent INTEGER NOT NULL CHECK (discount_percent BETWEEN 1 AND 90),
  valid_from       DATE    NOT NULL,
  valid_to         DATE    NOT NULL,
  max_uses         INTEGER CHECK (max_uses > 0),         -- NULL means unlimited
  is_active        BOOLEAN NOT NULL DEFAULT true,
  CHECK (valid_to >= valid_from)
);

-- Which coupon was used on which order (a many-to-many link table, limited to ONE coupon per order)
CREATE TABLE shop.coupon_redemptions (
  coupon_id   UUID        NOT NULL REFERENCES shop.coupons (id) ON DELETE RESTRICT,
  order_id    UUID        NOT NULL REFERENCES shop.orders (id)  ON DELETE CASCADE,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (coupon_id, order_id),
  UNIQUE (order_id)
);

COMMENT ON COLUMN shop.payments.idempotency_key IS 'Client-supplied key. A retried request with the same key must not charge twice.';
COMMENT ON TABLE  shop.shipments IS 'One row per seller package. An order can be split into several shipments.';

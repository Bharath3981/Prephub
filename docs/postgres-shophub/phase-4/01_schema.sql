-- ShopHub, phase 4: carts and orders (run in the shophub database, after phases 1 to 3)

CREATE TYPE shop.order_status AS ENUM ('placed', 'paid', 'shipped', 'delivered', 'cancelled');

-- A cart: the items a user has picked but not bought yet. One cart per user keeps this phase simple.
CREATE TABLE shop.carts (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL UNIQUE REFERENCES shop.users (id) ON DELETE CASCADE,   -- delete the user, the cart goes too
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE shop.cart_items (
  cart_id    UUID        NOT NULL REFERENCES shop.carts (id) ON DELETE CASCADE,
  variant_id UUID        NOT NULL REFERENCES shop.product_variants (id),
  quantity   INTEGER     NOT NULL CHECK (quantity > 0),
  added_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (cart_id, variant_id)                    -- the same variant appears once in a cart; change its quantity instead
);
CREATE INDEX idx_cart_items_variant_id ON shop.cart_items (variant_id);

-- An order: what was actually bought. The shipping address is COPIED here, so it never changes if the user edits an address later.
CREATE TABLE shop.orders (
  id                   UUID              PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID              NOT NULL REFERENCES shop.users (id) ON DELETE RESTRICT,   -- order history must not vanish
  status               shop.order_status NOT NULL DEFAULT 'placed',
  shipping_name        TEXT              NOT NULL,
  shipping_line1       TEXT              NOT NULL,
  shipping_city        TEXT              NOT NULL,
  shipping_state       TEXT              NOT NULL,
  shipping_postal_code TEXT              NOT NULL,
  discount             NUMERIC(12,2)     NOT NULL DEFAULT 0 CHECK (discount >= 0),
  placed_at            TIMESTAMPTZ       NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ       NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user_id ON shop.orders (user_id);

-- The lines of an order. The product name, sku and unit price are COPIED at purchase time,
-- so old orders keep showing what the customer really paid even if the catalog changes.
CREATE TABLE shop.order_items (
  order_id      UUID          NOT NULL REFERENCES shop.orders (id) ON DELETE CASCADE,
  line_no       INTEGER       NOT NULL,
  variant_id    UUID          NOT NULL REFERENCES shop.product_variants (id) ON DELETE RESTRICT,
  product_title TEXT          NOT NULL,
  sku           TEXT          NOT NULL,
  quantity      INTEGER       NOT NULL CHECK (quantity > 0),
  unit_price    NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
  line_total    NUMERIC(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,   -- computed by the database
  PRIMARY KEY (order_id, line_no)                      -- composite key: line 1, line 2, ... within each order
);
CREATE INDEX idx_order_items_variant_id ON shop.order_items (variant_id);

COMMENT ON TABLE shop.order_items IS 'Order lines. Title, sku and unit price are copied at purchase time.';
COMMENT ON COLUMN shop.orders.discount IS 'Order-level discount in rupees. The order total is SUM(line_total) minus discount.';

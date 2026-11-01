-- ShopHub, phase 2: catalog tables (run in the shophub database, after phase 1)
-- sellers, brands, categories (a tree), products, product_variants, tags, product_tags (many-to-many)

CREATE TYPE shop.product_status AS ENUM ('draft', 'active', 'archived');

CREATE TABLE shop.sellers (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL,
  email       CITEXT      NOT NULL UNIQUE,
  is_verified BOOLEAN     NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE shop.brands (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT        NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- self-referencing foreign key: a category may have a parent category in the same table
CREATE TABLE shop.categories (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id  UUID        REFERENCES shop.categories (id) ON DELETE RESTRICT,   -- NULL means a top-level category
  name       TEXT        NOT NULL,
  slug       TEXT        NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (parent_id <> id)                                                      -- a category cannot be its own parent
);
CREATE INDEX idx_categories_parent_id ON shop.categories (parent_id);

CREATE TABLE shop.products (
  id          UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id   UUID                NOT NULL REFERENCES shop.sellers (id),
  brand_id    UUID                REFERENCES shop.brands (id) ON DELETE SET NULL,   -- a product may have no brand
  category_id UUID                NOT NULL REFERENCES shop.categories (id),
  title       TEXT                NOT NULL CHECK (length(trim(title)) > 0),
  slug        TEXT                NOT NULL UNIQUE,
  description TEXT,
  status      shop.product_status NOT NULL DEFAULT 'draft',
  attributes  JSONB               NOT NULL DEFAULT '{}'::jsonb,                       -- flexible specs: {"ram_gb": 8}
  created_at  TIMESTAMPTZ         NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ         NOT NULL DEFAULT now()
);
-- foreign key columns are not indexed automatically
CREATE INDEX idx_products_seller_id   ON shop.products (seller_id);
CREATE INDEX idx_products_brand_id    ON shop.products (brand_id);
CREATE INDEX idx_products_category_id  ON shop.products (category_id);

CREATE TABLE shop.product_variants (
  id         UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID          NOT NULL REFERENCES shop.products (id) ON DELETE CASCADE,
  sku        TEXT          NOT NULL UNIQUE,
  color      TEXT          NOT NULL,
  size       TEXT          NOT NULL,
  price      NUMERIC(12,2) NOT NULL CHECK (price >= 0),
  is_active  BOOLEAN       NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ   NOT NULL DEFAULT now(),
  UNIQUE (product_id, color, size)       -- composite unique: one product cannot have the same colour and size twice
);
-- the composite unique index above starts with product_id, so it already serves "variants of a product"

CREATE TABLE shop.tags (
  id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

-- link table for the many-to-many relationship between products and tags
CREATE TABLE shop.product_tags (
  product_id UUID NOT NULL REFERENCES shop.products (id) ON DELETE CASCADE,
  tag_id     UUID NOT NULL REFERENCES shop.tags (id)     ON DELETE CASCADE,
  PRIMARY KEY (product_id, tag_id)        -- composite primary key: the same pair cannot be linked twice
);
CREATE INDEX idx_product_tags_tag_id ON shop.product_tags (tag_id);   -- the primary key covers product_id first, not tag_id

COMMENT ON TABLE  shop.categories IS 'Category tree. parent_id NULL = top-level.';
COMMENT ON COLUMN shop.products.attributes IS 'Flexible product specifications as JSONB.';
COMMENT ON TABLE  shop.product_tags IS 'Many-to-many link between products and tags.';

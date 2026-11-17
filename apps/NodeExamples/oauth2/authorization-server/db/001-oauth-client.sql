-- The registered apps (clients) of the authorization server.
--
-- It lives in its OWN schema, "oauth2", inside the prephub database. PrepHub's tables are managed by Prisma in the
-- "public" schema; keeping ours apart means Prisma never sees these tables, never wants to drop them, and a
-- `DROP SCHEMA oauth2 CASCADE` removes everything this example added.
--
-- Safe to run more than once.

CREATE SCHEMA IF NOT EXISTS oauth2;

CREATE TABLE IF NOT EXISTS oauth2.oauth_client (
  id                 text        PRIMARY KEY DEFAULT gen_random_uuid()::text,
  -- the public name of the app: sent in every request as client_id
  client_id          text        NOT NULL UNIQUE,
  name               text        NOT NULL,
  -- SHA-256 of the client secret (hex). The secret itself is never stored, like a password.
  client_secret_hash text        NOT NULL,
  -- the ONLY addresses the code may be sent to (compared character for character)
  redirect_uris      text[]      NOT NULL CHECK (cardinality(redirect_uris) >= 1),
  -- the most this app may ask for
  allowed_scopes     text[]      NOT NULL CHECK (cardinality(allowed_scopes) >= 1),
  -- a switched-off app is treated as unknown
  disabled           boolean     NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now()
);

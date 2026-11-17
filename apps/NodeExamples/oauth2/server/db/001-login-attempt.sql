-- The logins that this app has STARTED and not finished yet.
--
-- When the user presses "Log in", we make three random values (state, nonce, PKCE code_verifier) and need them again when
-- the authorization server sends the user back, a minute later. The browser only gets a random id (in a cookie); the
-- values stay here. The id is stored as a HASH, like a password.
--
-- It lives in its own schema, "oauth2_app", in the prephub database: PrepHub's tables are managed by Prisma in "public",
-- and the authorization server uses "oauth2". `DROP SCHEMA oauth2_app CASCADE` removes everything this app added.
--
-- Safe to run more than once.

CREATE SCHEMA IF NOT EXISTS oauth2_app;

CREATE TABLE IF NOT EXISTS oauth2_app.login_attempt (
  id_hash       text        PRIMARY KEY,   -- SHA-256 of the id in the cookie (hex)
  state         text        NOT NULL,      -- sent to the authorization server and returned unchanged: it must match (CSRF)
  nonce         text        NOT NULL,      -- must come back inside the ID token (replay)
  code_verifier text        NOT NULL,      -- PKCE secret: sent only to /token, never through the browser's address bar
  return_to     text        NOT NULL,      -- the page of OUR app to open after the login (always a path on this site)
  expires_at    timestamptz NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS login_attempt_expires_at_idx ON oauth2_app.login_attempt (expires_at);

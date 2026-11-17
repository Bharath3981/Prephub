-- The people who can log in at the authorization server: THEIR identity and credentials, nothing else.
--
-- Like the oauth_client table it lives in the "oauth2" schema, apart from PrepHub's own "User" table.
-- It holds no roles: a role (ADMIN, VIEWER, ...) belongs to the app that the person logs in to, not to the place where
-- the password is checked. (Google does not know that you are an admin in some app either.)
--
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS oauth2.auth_user (
  id            text        PRIMARY KEY DEFAULT gen_random_uuid()::text,
  -- the login name. Always stored in lower case, so "Asha@Example.com" and "asha@example.com" are one person.
  email         text        NOT NULL UNIQUE CHECK (email = lower(email)),
  name          text        NOT NULL,
  -- a bcrypt hash. The password itself is never stored.
  password_hash text        NOT NULL,
  -- a switched-off person cannot log in
  disabled      boolean     NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

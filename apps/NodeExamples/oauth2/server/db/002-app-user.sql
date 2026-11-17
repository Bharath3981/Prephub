-- The people this APP knows. Like PrepHub with "Log in with Google", the app does not keep a password: the authorization
-- server proves who the person is, and the app keeps its OWN record of them, created at their first login, to attach what
-- belongs to the app (here: a role).
--
-- A person is identified by (issuer, sub): WHO said so, and the id that server uses for them. NOT by the email: an email
-- can change, and trusting it would let a server that does not check emails take over somebody else's account.
--
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS oauth2_app.app_user (
  id            text        PRIMARY KEY DEFAULT gen_random_uuid()::text,
  issuer        text        NOT NULL,                       -- the authorization server that knows this person
  sub           text        NOT NULL,                       -- the person's id at that server
  name          text        NOT NULL,
  email         text,
  -- what the person may do IN THIS APP. Everybody starts as VIEWER; the authorization server knows nothing about roles.
  role          text        NOT NULL DEFAULT 'VIEWER' CHECK (role IN ('ADMIN', 'EDITOR', 'VIEWER')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (issuer, sub)
);

-- The authorization codes: one-time tickets that /consent hands to an app and the app trades for tokens at /token.
--
-- Only a HASH of each code is stored. A used code stays here until it expires, so that using it a second time can be
-- noticed (the standard says a reused code must also cancel the tokens issued from it).
--
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS oauth2.authorization_code (
  code_hash      text        PRIMARY KEY,                       -- SHA-256 of the code (hex)
  client_id      text        NOT NULL REFERENCES oauth2.oauth_client (client_id) ON DELETE CASCADE,
  redirect_uri   text        NOT NULL,                          -- /token must be called with the same address
  user_id        text        NOT NULL REFERENCES oauth2.auth_user (id) ON DELETE CASCADE,
  scope          text        NOT NULL,
  code_challenge text        NOT NULL,                          -- PKCE: /token checks the app's code_verifier against it
  nonce          text,                                          -- goes into the ID token
  expires_at     timestamptz NOT NULL,
  used_at        timestamptz,                                   -- set by the first (and only valid) use
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS authorization_code_expires_at_idx ON oauth2.authorization_code (expires_at);

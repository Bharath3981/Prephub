-- The authorization requests that passed the checks of /authorize and are waiting for the user to log in and decide.
--
-- The browser carries only a random request id. The id is stored as a HASH (like a password): whoever can read this table
-- still cannot continue somebody's login with it.
--
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS oauth2.authorization_request (
  id_hash        text        PRIMARY KEY,                       -- SHA-256 of the request id (hex)
  client_id      text        NOT NULL REFERENCES oauth2.oauth_client (client_id) ON DELETE CASCADE,
  redirect_uri   text        NOT NULL,
  scope          text        NOT NULL,
  state          text        NOT NULL,
  code_challenge text        NOT NULL,                          -- PKCE
  nonce          text,
  -- who has logged in for this request: empty until the password is checked
  user_id        text        REFERENCES oauth2.auth_user (id) ON DELETE CASCADE,
  expires_at     timestamptz NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- the cleanup deletes by expiry
CREATE INDEX IF NOT EXISTS authorization_request_expires_at_idx ON oauth2.authorization_request (expires_at);

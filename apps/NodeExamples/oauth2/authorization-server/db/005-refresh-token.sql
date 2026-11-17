-- The refresh tokens this server has issued. An app uses one to get a new access token without sending the user through the
-- login again. Only a HASH of each token is stored.
--
-- Every token belongs to a "family": the authorization code it was first issued from. When that code is used a second time
-- (the standard calls it a replay), the whole family is revoked, because either the app or a thief has a copy of the code.
--
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS oauth2.refresh_token (
  token_hash text        PRIMARY KEY,                           -- SHA-256 of the token (hex)
  family_id  text        NOT NULL,                              -- the hash of the authorization code it came from
  client_id  text        NOT NULL REFERENCES oauth2.oauth_client (client_id) ON DELETE CASCADE,
  user_id    text        NOT NULL REFERENCES oauth2.auth_user (id) ON DELETE CASCADE,
  scope      text        NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS refresh_token_family_id_idx ON oauth2.refresh_token (family_id);
CREATE INDEX IF NOT EXISTS refresh_token_expires_at_idx ON oauth2.refresh_token (expires_at);

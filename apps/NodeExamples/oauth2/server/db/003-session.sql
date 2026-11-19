-- The logins of this app that are finished: one row per browser that is logged in.
--
-- The browser holds a random id in a cookie, and only a HASH of it is stored here (like a password). The access and ID tokens
-- are NOT kept: the app used them once, at login, to learn who the person is. The refresh token is kept, encrypted, with the
-- end time of the access token: those two columns are added by 004-session-tokens.sql.
--
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS oauth2_app.session (
  id_hash      text        PRIMARY KEY,                    -- SHA-256 of the id in the cookie (hex)
  user_id      text        NOT NULL REFERENCES oauth2_app.app_user (id) ON DELETE CASCADE,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,                       -- an absolute limit: the person logs in again after this
  revoked_at   timestamptz                                 -- set by logout
);

CREATE INDEX IF NOT EXISTS session_user_id_idx ON oauth2_app.session (user_id);
CREATE INDEX IF NOT EXISTS session_expires_at_idx ON oauth2_app.session (expires_at);

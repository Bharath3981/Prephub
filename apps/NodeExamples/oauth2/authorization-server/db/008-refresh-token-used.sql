-- A refresh token can be used ONCE: when an app exchanges it, the server hands out a new one (rotation) and marks the old one
-- as used. The used one stays in the table (it is not deleted), so that if it ever comes back, the server knows it was
-- copied: a second use is the sign of a thief, and the whole family is revoked.
--
-- Safe to run more than once.

ALTER TABLE oauth2.refresh_token ADD COLUMN IF NOT EXISTS used_at timestamptz;

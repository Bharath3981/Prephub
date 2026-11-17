-- An app can ask for the consent screen to be shown even when the person has already allowed everything (prompt=consent).
-- The pending request has to remember that until the person has signed in.
--
-- Safe to run more than once.

ALTER TABLE oauth2.authorization_request ADD COLUMN IF NOT EXISTS force_consent boolean NOT NULL DEFAULT false;

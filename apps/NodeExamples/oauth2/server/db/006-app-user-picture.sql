-- The picture of a person, as the authorization server tells it (the "picture" claim: Google sends one, our own server does not).
--
--   picture   the ADDRESS of the image, never the image itself. It is read at every login, so it follows the person's current
--             picture. It stays empty for a person whose authorization server sends none.
--
-- The address comes from another server, so it is not trusted: the app only keeps an https address of a sensible length, and
-- the database says the same, so no other code path can store anything else. The page uses it only as the source of an image.
-- (The column rule is part of the column, so it is added once, together with the column.)
--
-- Safe to run more than once.

ALTER TABLE oauth2_app.app_user
  ADD COLUMN IF NOT EXISTS picture text
  CHECK (picture IS NULL OR (picture LIKE 'https://%' AND length(picture) <= 500));

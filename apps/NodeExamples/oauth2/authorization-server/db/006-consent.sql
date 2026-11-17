-- What each person has already ALLOWED each app to do ("remember my choice").
--
-- Without it the consent screen would appear at every login. With it, when a person has allowed an app everything it asks
-- for now, the screen is skipped (the person still types the password: consent is not a login).
--
-- One row per person and app. `scopes` is everything the person ever allowed that app; a request is covered when all of its
-- scopes are in the list. When the app asks for something NEW, the screen appears again.
--
-- Rows go away with the person or the app (ON DELETE CASCADE). Only an "Allow" with the "remember" box ticked writes here; a
-- "Deny" never does.
--
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS oauth2.consent (
  user_id    text        NOT NULL REFERENCES oauth2.auth_user (id) ON DELETE CASCADE,
  client_id  text        NOT NULL REFERENCES oauth2.oauth_client (client_id) ON DELETE CASCADE,
  scopes     text[]      NOT NULL CHECK (cardinality(scopes) >= 1),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, client_id)
);

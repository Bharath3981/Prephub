-- Which authorization server a started login belongs to.
--
-- With more than one way to log in (our own authorization server, Google), the callback must know which one STARTED the
-- login. The browser comes back to a callback address of one provider; if the attempt behind the cookie was started with
-- ANOTHER provider, the answer is refused (a mix-up: the code of one provider would be sent to the other).
--
--   provider   'local' (our own authorization server) or 'google'. The names are the ids of the providers in config/env.ts.
--
-- A login that was already started before this file existed was started with our own server, so 'local' is the default.
-- There is no CHECK on the values: the list of providers lives in the code, and a new provider should not need a migration.
--
-- Safe to run more than once.

ALTER TABLE oauth2_app.login_attempt ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'local';

-- What a session keeps of the tokens that the authorization server issued at login.
--
--   refresh_token_enc    the refresh token, ENCRYPTED (AES-256-GCM, key from TOKEN_ENCRYPTION_KEY). The authorization server can
--                        keep only a hash of its refresh tokens, because it only compares. We must SEND the token back to
--                        get a new access token, so a hash is no use here: we encrypt it instead, so a leaked table is not
--                        a pile of working tokens.
--   access_expires_at    when the access token ends. After that, the next request asks the authorization server for a new
--                        one: that is the moment it finds out if the person was switched off or the tokens were revoked.
--
-- The access token itself is NOT kept: this app has no API of the authorization server to call with it. Only its end time.
-- Both columns are empty for a session that started before this file existed: such a session just never refreshes.
--
-- Safe to run more than once.

ALTER TABLE oauth2_app.session ADD COLUMN IF NOT EXISTS refresh_token_enc text;
ALTER TABLE oauth2_app.session ADD COLUMN IF NOT EXISTS access_expires_at timestamptz;

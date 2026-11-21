# OAuth 2.0 login with OIDC: detailed sequence

The same authorization code flow with PKCE as in [oauth-without-oidc](../oauth-without-oidc/oauth-without-oidc-sequence.md),
**plus the OpenID Connect additions** that our example (`apps/NodeExamples/oauth2`) implements. Read the plain version
first: OIDC changes none of its steps, it only adds to them.

How the additions are marked in the diagrams:

- **Orange background:** steps that exist only because of OIDC (discovery, `/jwks`, ID token verification, `/userinfo`).
- **`[OIDC]` tag:** an OIDC addition inside a request or note that also exists in plain OAuth (the `openid` scope, the
  `nonce`, the `id_token` field).
- **`[RFC 9207]` tag:** the `iss` parameter on the callback. It is an OAuth add-on (mix-up defense), not OIDC itself,
  but the ID token carries the same `iss` too.

Actors: **Browser**, **Client server** (our API, port 5004, tables in schema `oauth2_app`), **Auth server**
(authorization server, port 5005, tables in schema `oauth2`).

## What OIDC adds, in order

**Part 1**

- **Discovery:** the client reads `/.well-known/openid-configuration` to learn the endpoints (cached 5 minutes).
- **`openid` scope and `nonce`:** the request asks for `scope=openid profile email` and a random `nonce`. The nonce is
  saved in `login_attempt`, then `authorization_request`, then `authorization_code`, so it travels with the login to
  the token.
- **`iss` on the callback address** (RFC 9207).

**Part 2**

- **ID token:** the `/token` response gets an `id_token` field, signed (RS256) with `iss`, `sub`, `aud`, `exp`, `iat`,
  `nonce`, `at_hash`.
- **Verification:** the client reads the public keys from `/jwks` and checks the signature, `iss`, `aud` (its own
  client id), `exp`, the saved `nonce` and `at_hash`. Any failure refuses the login.
- **`/userinfo`:** replaces the provider-specific user API of the plain flow. It returns `sub`, `name`, `email`.
- **User matching:** by `sub`, the provider's stable user id.

## Which weakness of plain OAuth each addition closes

| Weakness (see the plain flow) | Closed by |
|---|---|
| A token made for another app is accepted as proof of login | `aud` and `nonce` in the ID token |
| Account takeover through an email match | matching by `sub` (and `email_verified` when added) |
| Mix-up: the code goes to the wrong provider | `iss` on the callback and in the ID token |

## Part 1: from the login click to the code

Image: [oauth-with-oidc-part1-authorization.png](oauth-with-oidc-part1-authorization.png)

```mermaid
sequenceDiagram
autonumber
participant B as Browser
participant C as Client server<br/>(API, port 5004)
participant CD as Client DB<br/>(oauth2_app)
participant A as Auth server<br/>(port 5005)
participant AD as Auth DB<br/>(oauth2)
B->>C: GET /api/auth/login
rect rgba(239, 159, 39, 0.2)
C->>A: [OIDC] GET /.well-known/openid-configuration<br/>(only when not cached, kept 5 min)
A-->>C: [OIDC] 200 JSON: authorization_endpoint, token_endpoint,<br/>userinfo_endpoint, jwks_uri, issuer
end
Note over C: Makes state, a nonce [OIDC] and a PKCE verifier<br/>plus its challenge. Builds the authorize URL<br/>from the endpoints found above
C->>CD: INSERT login_attempt<br/>(state, nonce [OIDC], verifier) expires in 10 min
C-->>B: 302 Location: Auth /authorize ?response_type=code<br/>&client_id &redirect_uri &state<br/>&scope=openid profile email [OIDC] &nonce [OIDC]<br/>&code_challenge &code_challenge_method=S256<br/>Set-Cookie: oauth_login (links the browser to the attempt)
B->>A: GET /authorize?... (browser follows the redirect)
Note over A: Checks client_id is known, redirect_uri matches<br/>exactly, response_type=code, scope allowed,<br/>state present, challenge method S256.<br/>[OIDC] scope has openid: an ID token will be issued.<br/>[OIDC] nonce kept. prompt=login or consent understood
A->>AD: INSERT authorization_request<br/>(client, scope, state, nonce [OIDC], challenge) 10 min
A-->>B: 200 sign-in page (HTML)
B->>A: POST /login (email, password)
Note over A: Compares password with the stored hash.<br/>User must not be disabled
A->>AD: UPDATE authorization_request<br/>(adds user_id) same 10 min limit
A-->>B: 200 consent page: this app wants<br/>profile and email [OIDC scopes]
B->>A: POST /consent (Allow)
A->>AD: DELETE authorization_request (used once)
A->>AD: UPSERT consent (user, client, scope)
A->>AD: INSERT authorization_code<br/>(hash, client, redirect_uri, challenge,<br/>nonce [OIDC], user) 60 s
A-->>B: 302 Location: redirect_uri ?code=... &state=...<br/>&iss=issuer [RFC 9207, mix-up defense]
```

## Part 2: the code, the tokens, the ID token checks and the client session

Image: [oauth-with-oidc-part2-token-exchange.png](oauth-with-oidc-part2-token-exchange.png)

```mermaid
sequenceDiagram
autonumber
participant B as Browser
participant C as Client server<br/>(API, port 5004)
participant CD as Client DB<br/>(oauth2_app)
participant A as Auth server<br/>(port 5005)
participant AD as Auth DB<br/>(oauth2)
B->>C: GET /api/auth/callback ?code=... &state=... &iss=...<br/>Cookie: oauth_login (sent by the browser)
C->>CD: SELECT login_attempt, then DELETE it (used once)
Note over C: state in the URL must equal the saved state.<br/>[RFC 9207] iss must equal the provider we started with.<br/>Different or missing: stop, login failed
C->>A: POST /token (server to server, no browser)<br/>Authorization: Basic client_id:client_secret<br/>grant_type=authorization_code, code,<br/>redirect_uri, code_verifier
Note over A: Checks client id and secret (stored as a hash)
A->>AD: UPDATE authorization_code: mark used<br/>(a second use revokes every token from it)
Note over A: Code known, not expired, not used before?<br/>Same client and same redirect_uri as at /authorize?<br/>SHA256(code_verifier) equals the stored challenge?<br/>User still enabled?
A->>AD: INSERT refresh_token (only its hash, 30 days)
Note over A: Signs a JWT access token (10 min).<br/>[OIDC] scope has openid, so it ALSO signs an ID token<br/>(RS256): iss, sub, aud=client_id, exp, iat,<br/>nonce from the code, at_hash of the access token.<br/>Nothing stored for either token
A-->>C: 200 JSON: access_token, token_type=Bearer,<br/>expires_in, refresh_token, scope,<br/>id_token [OIDC]
rect rgba(239, 159, 39, 0.2)
C->>A: [OIDC] GET /jwks (public signing keys,<br/>cached, re-read at most every 30 s)
A-->>C: [OIDC] 200 JSON: public keys (kid, n, e)
Note over C: [OIDC] Verifies the ID token. Any failure: login refused.<br/>signature (RS256), iss = this provider, aud = MY client_id,<br/>exp not past, nonce = the saved nonce,<br/>at_hash = hash of the access token
C->>A: [OIDC] GET /userinfo<br/>Authorization: Bearer access_token
A-->>C: [OIDC] 200 JSON: sub, name, email
end
C->>CD: UPSERT app_user (find by sub [OIDC],<br/>the provider's stable user id)
C->>CD: INSERT session (8 h, idle 30 min,<br/>refresh token encrypted, access token end time)
C-->>B: 302 Location: /account<br/>Set-Cookie: oauth_session (random id) and clears oauth_login
B->>C: GET /api/auth/me<br/>Cookie: oauth_session
C->>CD: SELECT session (not ended, not idle)<br/>UPDATE last_used_at (at most once a minute)
C-->>B: 200 JSON: user
```

## Not in this document

- Refresh token grant, logout and idle timeout: see the example's README. A refresh returns no ID token, because
  nobody logged in at that moment.
- OIDC features that are **not built yet**: `auth_time`, `max_age`, `amr`, `login_hint`, `email_verified`,
  `preferred_username`, a provider-side login session (so `prompt=none` can succeed) and end-session logout.

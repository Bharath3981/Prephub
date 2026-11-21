# OAuth 2.0 login without OIDC: detailed sequence

The authorization code flow with PKCE, exactly as our example (`apps/NodeExamples/oauth2`) does it, **with the OIDC
parts left out**: no `openid` scope, no `nonce`, no ID token, no `at_hash`, no `/jwks`, no discovery document.
It is split in two parts so each diagram stays readable.

- **Part 1:** from the click on "Log in" until the browser leaves the authorization server with a code.
- **Part 2:** the code comes back, is traded for tokens, the client learns who the person is and creates its own session.

Actors: **Browser**, **Client server** (our API, port 5004, tables in schema `oauth2_app`), **Auth server**
(authorization server, port 5005, tables in schema `oauth2`).

## What plain OAuth has no standard for

- **No discovery document.** The client's config holds the authorize URL, token URL, client id and redirect URI.
  (Discovery is an OIDC addition.)
- **No standard "who is this person?"** The client calls a provider-specific user API with the access token
  (GitHub's `/user`, for example). In our code that call is `/userinfo`, which is the OIDC version.
- **Two cookies, two jobs.** `oauth_login` (about 10 minutes) links the browser to one login attempt.
  `oauth_session` is the client's own login. The authorization server sets no cookie in this flow, so it asks for
  the password every time.
- **Browser versus server to server.** Steps 1 to 5 of part 1 and the callback go through the browser. The token
  exchange and the user lookup go directly between the two servers, with the client secret. The browser never sees
  a token.

## Part 1: from the login click to the code

Image: [oauth-without-oidc-part1-authorization.png](oauth-without-oidc-part1-authorization.png)

```mermaid
sequenceDiagram
autonumber
participant B as Browser
participant C as Client server<br/>(API, port 5004)
participant CD as Client DB<br/>(oauth2_app)
participant A as Auth server<br/>(port 5005)
participant AD as Auth DB<br/>(oauth2)
B->>C: GET /api/auth/login
Note over C: Makes state (random) and a PKCE verifier<br/>plus its challenge. Builds the authorize URL<br/>from config: no discovery in plain OAuth
C->>CD: INSERT login_attempt<br/>(state, verifier) expires in 10 min
C-->>B: 302 Location: Auth /authorize ?response_type=code<br/>&client_id &redirect_uri &scope &state<br/>&code_challenge &code_challenge_method=S256<br/>Set-Cookie: oauth_login (links the browser to the attempt)
B->>A: GET /authorize?... (browser follows the redirect)
Note over A: Checks client_id is known, redirect_uri matches<br/>exactly, response_type=code, scope allowed,<br/>state present, challenge method S256.<br/>A bad redirect_uri gets an error page, never a redirect
A->>AD: INSERT authorization_request<br/>(client, scope, state, challenge) expires in 10 min
A-->>B: 200 sign-in page (HTML)
B->>A: POST /login (email, password)
Note over A: Compares password with the stored hash.<br/>User must not be disabled
A->>AD: UPDATE authorization_request<br/>(adds user_id) same 10 min limit
A-->>B: 200 consent page: this app wants scope X
B->>A: POST /consent (Allow)
A->>AD: DELETE authorization_request (used once)
A->>AD: UPSERT consent (user, client, scope)
A->>AD: INSERT authorization_code<br/>(hash, client, redirect_uri, challenge, user) 60 s
A-->>B: 302 Location: redirect_uri ?code=... &state=...
```

## Part 2: the code, the tokens and the client session

Image: [oauth-without-oidc-part2-token-exchange.png](oauth-without-oidc-part2-token-exchange.png)

```mermaid
sequenceDiagram
autonumber
participant B as Browser
participant C as Client server<br/>(API, port 5004)
participant CD as Client DB<br/>(oauth2_app)
participant A as Auth server<br/>(port 5005)
participant AD as Auth DB<br/>(oauth2)
B->>C: GET /api/auth/callback ?code=... &state=...<br/>Cookie: oauth_login (sent by the browser)
C->>CD: SELECT login_attempt, then DELETE it (used once)
Note over C: state in the URL must equal the saved state.<br/>Different or missing: stop, login failed
C->>A: POST /token (server to server, no browser)<br/>Authorization: Basic client_id:client_secret<br/>grant_type=authorization_code, code,<br/>redirect_uri, code_verifier
Note over A: Checks client id and secret (stored as a hash)
A->>AD: UPDATE authorization_code: mark used<br/>(a second use revokes every token from it)
Note over A: Code known, not expired, not used before?<br/>Same client and same redirect_uri as at /authorize?<br/>SHA256(code_verifier) equals the stored challenge?<br/>User still enabled?
A->>AD: INSERT refresh_token (only its hash, 30 days)
Note over A: Signs a JWT access token (10 min).<br/>Nothing stored for it
A-->>C: 200 JSON: access_token, token_type=Bearer,<br/>expires_in, refresh_token, scope
C->>A: GET the provider user API<br/>Authorization: Bearer access_token
A-->>C: 200 JSON: id, name, email
C->>CD: UPSERT app_user (find by provider user id)
C->>CD: INSERT session (8 h, idle 30 min,<br/>refresh token encrypted, access token end time)
C-->>B: 302 Location: /account<br/>Set-Cookie: oauth_session (random id) and clears oauth_login
B->>C: GET /api/auth/me<br/>Cookie: oauth_session
C->>CD: SELECT session (not ended, not idle)<br/>UPDATE last_used_at (at most once a minute)
C-->>B: 200 JSON: user
```

## Not in this document

- Refresh token grant, logout and idle timeout: see the example's README.
- The OIDC additions (`openid` scope, `nonce`, ID token, `at_hash`, `/jwks`, `/userinfo`, discovery) and the `iss`
  check in the callback (RFC 9207): they are added on top of these two diagrams in the next document.

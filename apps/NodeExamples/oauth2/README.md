# OAuth 2.0 and OpenID Connect example

A small, complete "Log in with ..." setup, built to learn how OAuth 2.0 and OpenID Connect work. It has **both sides**: the
app that logs people in, and the authorization server that does the login (the part that Google plays in "Log in with Google").

| Folder | What it is | Port |
|---|---|---|
| `client/` | The React app: public pages, and the protected Account and Users pages | 5178 |
| `server/` | The API of the app. It is the **OAuth client**: it starts the login, finishes it, and keeps the session | 5004 |
| `authorization-server/` | The **authorization server**: sign-in page, registration, consent, and the endpoints that issue tokens | 5005 |

The browser only talks to `client/` (port 5178). Vite forwards every `/api/...` call to the API server, so the page and the API
share one address and no CORS setting is needed.

## Running it

Each part is a separate project with its own `package.json` (use `yarn`, never npm). The database is the PrepHub Postgres
database, in its own schemas (`oauth2` and `oauth2_app`): PrepHub's own tables are not touched.

```bash
# once: create the tables (safe to run again)
cd apps/NodeExamples/oauth2/authorization-server && yarn db:setup
cd apps/NodeExamples/oauth2/server && yarn db:setup
```

```bash
# three terminals
cd apps/NodeExamples/oauth2/authorization-server && yarn dev   # http://localhost:5005
cd apps/NodeExamples/oauth2/server && yarn dev                 # http://localhost:5004
cd apps/NodeExamples/oauth2/client && yarn dev                 # http://localhost:5178
```

Open `http://localhost:5178`. The demo accounts (email and password) are in
[`authorization-server/scripts/seed-users.ts`](authorization-server/scripts/seed-users.ts). One of them is switched off on
purpose, to show that a disabled person cannot sign in. You can also create an account on the sign-in page.

`yarn db:setup` in the authorization server also registers the app (`oauth2-demo-web`) and writes its client secret to
`server/.env` (git-ignored, never printed). `server/.env.example` describes the settings.

## The three parts

```mermaid
flowchart LR
    U([User]) --> B[Browser]
    B -->|"page and /api calls (5178)"| C["client: React app<br/>Vite dev server"]
    C -->|"/api is forwarded"| A["server: API<br/>OAuth client (5004)"]
    B -->|"sign in, register, consent (5005)"| S["authorization-server<br/>(5005)"]
    A -->|"back channel: /token, /userinfo,<br/>/jwks.json, discovery"| S
    A --> D1[("PostgreSQL<br/>schema oauth2_app")]
    S --> D2[("PostgreSQL<br/>schema oauth2")]
```

Two kinds of calls matter:

- **Front channel:** the browser itself goes to the authorization server (the sign-in page is its page, not ours) and comes
  back with a one-time code in the address. The app never sees the password.
- **Back channel:** our API server calls the authorization server directly, with the client secret and the PKCE verifier, to
  trade the code for tokens. The browser never sees the tokens, the secret or the verifier.

## The login, step by step

This is what happens when a person with no session clicks **Log in with the authorization server**.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as API server (5004)
    participant S as Authorization server (5005)
    participant D as PostgreSQL

    Note over B: Before the click: GET /api/auth/me answered 401, so the app shows the login page

    rect rgb(232, 242, 255)
    Note over B,D: 1. Our app starts the login
    B->>A: GET /api/auth/login?returnTo=/account
    A->>S: GET /.well-known/openid-configuration (cached for 5 minutes)
    S-->>A: the endpoints and the address of the public keys
    A->>D: INSERT login_attempt: hash of the attempt id, state, nonce, code_verifier, return_to
    A-->>B: 302 to /authorize with client_id, redirect_uri, scope, state, nonce, code_challenge, S256
    Note right of A: Set-Cookie oauth_login, HttpOnly, SameSite=Lax, 10 minutes
    end

    rect rgb(238, 250, 238)
    Note over B,D: 2. The authorization server checks the request and shows its sign-in page
    B->>S: GET /authorize?response_type=code&client_id=...&state=...&code_challenge=...
    S->>D: read oauth_client, check the exact redirect address and the scope
    S->>D: INSERT authorization_request: hash of the request id, state, challenge, nonce
    S-->>B: 200 sign-in page (hidden request_id)
    end

    rect rgb(255, 248, 225)
    Note over B,D: 3. The person signs in
    B->>S: POST /login (request_id, email, password)
    S->>D: read the authorization_request, the app, and the person by email
    Note right of S: bcrypt compare, also for an unknown email, so the time is the same
    alt wrong password, unknown email or disabled person
        S-->>B: 401 sign-in page, "Invalid email or password."
    else the password is right
        S->>D: UPDATE authorization_request: attach the user, give it a NEW id
        S->>D: read consent: has the person already allowed everything asked?
        alt allowed before and no prompt=consent
            Note over S,B: the consent screen is skipped, continue at step 5
        else the screen is needed
            S-->>B: 200 consent page, Allow or Deny, and a Remember box
        end
    end
    end

    rect rgb(252, 238, 245)
    Note over B,D: 4. The person decides
    B->>S: POST /consent (request_id, decision=allow, remember=on)
    S->>D: DELETE authorization_request RETURNING, so it is used once
    S->>D: UPSERT consent, only if the box was ticked
    end

    rect rgb(240, 238, 252)
    Note over B,D: 5. The authorization server issues the code
    S->>D: INSERT authorization_code: hash of the code, user, scope, challenge, nonce, valid 60 seconds
    S-->>B: 302 to /api/auth/callback?code=...&state=...&iss=...
    end

    rect rgb(232, 242, 255)
    Note over B,D: 6. Our API finishes the login (the callback)
    B->>A: GET /api/auth/callback?code=...&state=...&iss=... (with the oauth_login cookie)
    A->>D: DELETE login_attempt RETURNING (used once)
    Note right of A: check state equals ours, iss equals our server, code is present
    A->>S: POST /token with Basic client_id and secret, code, redirect_uri, code_verifier
    S->>D: UPDATE authorization_code SET used_at, only if unused and not expired
    Note right of S: check redirect address, SHA-256 of the verifier equals the challenge
    S->>D: INSERT refresh_token (hash only)
    S-->>A: 200 access_token, id_token, refresh_token, expires_in 600
    A->>S: GET /jwks.json (cached)
    Note right of A: verify the ID token: signature, issuer, audience, expiry, our nonce, at_hash
    A->>S: GET /userinfo with Bearer access_token
    S-->>A: 200 sub, name, email
    Note right of A: sub must equal the ID token sub, then the tokens are thrown away
    A->>D: UPSERT app_user by issuer and sub, new people start as VIEWER
    A->>D: INSERT session: hash of a new random id, valid 8 hours
    A-->>B: 302 to /account (the saved returnTo)
    Note right of A: Set-Cookie oauth_session, HttpOnly, SameSite=Strict, and oauth_login is cleared
    end

    rect rgb(238, 250, 238)
    Note over B,D: 7. Back in the app
    B->>A: GET /api/auth/me (with the session cookie)
    A->>D: read session and person, UPDATE last_used_at
    A-->>B: 200 the person, so the Account page opens
    end
```

### What each step does

| # | Call | Who answers | What happens | DB write | Response |
|---|---|---|---|---|---|
| 1 | `GET /api/auth/login?returnTo=` | API | Make `state`, `nonce` and a PKCE `code_verifier`; check `returnTo` is a path on our site | `login_attempt` INSERT | `302` to `/authorize`; cookie `oauth_login` |
| 2 | `GET /authorize?...` | Authorization server | Check the app, the exact redirect address, `response_type=code`, scope, `state`, PKCE `S256`, `nonce`, `prompt` | `authorization_request` INSERT | `200` sign-in page |
| 2b | `POST /register/start`, `POST /register` | Authorization server | Optional: create an account (name, email, password at least 8 characters) | `auth_user` INSERT (bcrypt hash) | `200` form, then `201` sign-in page |
| 3 | `POST /login` | Authorization server | Look up the person, bcrypt compare, refuse a disabled person; check remembered consent | `authorization_request` UPDATE (user, new id) | `200` consent page, or `401`, or `302` with a code if consent was remembered |
| 4 | `POST /consent` | Authorization server | Allow or Deny; the request is taken once | `authorization_request` DELETE; `consent` UPSERT if remembered | `302` back to the app |
| 5 | (same call) | Authorization server | Make the one-time code | `authorization_code` INSERT | `302` to `/api/auth/callback?code=&state=&iss=`; on Deny `?error=access_denied` |
| 6 | `GET /api/auth/callback?...` | API | Check state and issuer, trade the code at `/token`, validate the ID token, ask `/userinfo`, create the person and the session | `login_attempt` DELETE; `authorization_code` UPDATE; `refresh_token` INSERT; `app_user` UPSERT; `session` INSERT | `302` to `/account`; cookie `oauth_session` |
| 7 | `GET /api/auth/me` and the page calls | API | Check the session cookie | `session` UPDATE `last_used_at` | `200` |
| 8 | `POST /api/auth/logout` | API | End the session | `session` UPDATE `revoked_at` | `200`; cookie cleared |

On any failure in step 6 the browser is sent to `/login?error=<code>` with no session. The codes are `access_denied`,
`state_mismatch`, `invalid_response`, `login_failed` and `provider_unavailable`. The reason goes to the API log, never to the
page.

## Tokens and cookies

| Item | Made by | Lives where | Lifetime | Purpose |
|---|---|---|---|---|
| Authorization code | Authorization server | In the redirect address, hash in `authorization_code` | 60 seconds, single use | A ticket to trade for tokens |
| Access token (JWT, RS256) | Authorization server | Only inside our API, discarded after login | 10 minutes | Call `/userinfo`; names two audiences: the API and `/userinfo` |
| ID token (JWT, RS256) | Authorization server | Only inside our API, discarded after login | 10 minutes | Says who logged in; carries `nonce`, `at_hash`, name, email |
| Refresh token | Authorization server | Hash in `refresh_token` | 30 days | Issued; the refresh grant is not built yet |
| `oauth_login` cookie | API | Browser | 10 minutes | Finds the login in progress; `HttpOnly`, `SameSite=Lax` (the user comes back from another site, and a Strict cookie would not be sent) |
| `oauth_session` cookie | API | Browser | 8 hours | The finished login; `HttpOnly`, `SameSite=Strict` |

## What each check protects against

| Check | Where | Stops |
|---|---|---|
| Exact `redirect_uri` match | Authorization server | Sending the code to an attacker's address |
| PKCE (`code_challenge`, `code_verifier`) | Both | A stolen code being used by someone else |
| `state` | API | Login CSRF: logging your browser into someone else's account |
| `iss` in the callback | API | Mix-up attacks between authorization servers |
| `nonce` in the ID token | API | Replaying an ID token from another login |
| Signature, issuer, audience, expiry, `at_hash` of the ID token | API | Forged or misdirected tokens |
| `sub` from `/userinfo` equals the ID token's | API | Two tokens that describe different people |
| Code used once (`UPDATE ... WHERE used_at IS NULL`) | Authorization server | Replaying a code; a replay also cancels the refresh tokens of that code |
| Client secret, compared by hash | Authorization server | Anyone but our API using the code |
| New request id after the password | Authorization server | Session fixation |
| Same message for every sign-in failure, bcrypt always runs | Authorization server | Finding out which emails have accounts |
| Safe `returnTo` (a path on our site only) | API | Open redirect |
| `SameSite` cookies, `checkOrigin` | API | CSRF on logout |
| `X-Frame-Options`, CSP `frame-ancestors` | Authorization server | Clickjacking of the sign-in page |

## The database

```mermaid
erDiagram
    auth_user ||--o{ authorization_request : "signs in for"
    auth_user ||--o{ authorization_code : "owns"
    auth_user ||--o{ refresh_token : "owns"
    auth_user ||--o{ consent : "allows"
    oauth_client ||--o{ authorization_request : "asked by"
    oauth_client ||--o{ authorization_code : "issued to"
    oauth_client ||--o{ refresh_token : "issued to"
    oauth_client ||--o{ consent : "allowed for"
    app_user ||--o{ session : "has"

    oauth_client {
        text client_id
        text client_secret_hash
        text_array redirect_uris
        text_array allowed_scopes
    }
    auth_user {
        text id
        text email
        text password_hash
        boolean disabled
    }
    authorization_request {
        text id_hash
        text state
        text code_challenge
        text user_id
        boolean force_consent
    }
    authorization_code {
        text code_hash
        text code_challenge
        timestamptz expires_at
        timestamptz used_at
    }
    refresh_token {
        text token_hash
        text family_id
        timestamptz revoked_at
    }
    consent {
        text user_id
        text client_id
        text_array scopes
    }
    app_user {
        text id
        text issuer
        text sub
        text role
    }
    session {
        text id_hash
        text user_id
        timestamptz expires_at
        timestamptz revoked_at
    }
```

| Schema | Table | Holds |
|---|---|---|
| `oauth2` (authorization server) | `oauth_client` | The registered apps: secret hash, exact redirect addresses, allowed scopes |
| | `auth_user` | The people who can sign in: email, bcrypt hash, disabled flag |
| | `authorization_request` | A login in progress, until the person decides (10 minutes) |
| | `authorization_code` | One-time codes (60 seconds); a used code stays until it expires so a replay is noticed |
| | `refresh_token` | Refresh tokens, hash only |
| | `consent` | What each person has already allowed each app ("remember my choice") |
| `oauth2_app` (the API) | `login_attempt` | `state`, `nonce` and PKCE verifier of a login in progress (10 minutes) |
| | `app_user` | The people this app knows, found by `(issuer, sub)` and never by email; the role lives here |
| | `session` | Finished logins, only a hash of the cookie's id (8 hours) |

Request ids, codes, refresh tokens and session ids are never stored as they are: only their SHA-256 hash.

## The endpoints

**Authorization server (5005):** `GET /.well-known/openid-configuration`, `GET /jwks.json`, `GET /authorize`,
`POST /login`, `POST /signin`, `POST /register/start`, `POST /register`, `POST /consent`, `POST /token`,
`GET` or `POST /userinfo`, `GET /health`.

**API (5004, reached as `/api/...`):** `GET /auth/login`, `GET /auth/callback`, `GET /auth/me`, `POST /auth/logout`,
`GET /account`, `GET /users`. The last three need a valid session.

## Not built yet

- The `refresh_token` grant at `/token` (refresh tokens are issued and stored, but cannot be exchanged yet).
- A screen to take back a permission (for now, delete the row in `oauth2.consent`).
- Role checks: everybody who logs in is a `VIEWER`, and the Users page is open to any logged-in person.
- No rate limit on sign-in or registration, and no email is sent (so an email address is not verified).

## Where the code is

| Concern | Authorization server | API server |
|---|---|---|
| The flow | `services/service.authorize.ts`, `service.login.ts`, `service.consent.ts`, `service.token-exchange.ts`, `service.userinfo.ts` | `services/service.auth.ts`, `service.oauth-exchange.ts`, `service.oauth-provider.ts` |
| Tokens and keys | `services/service.token.ts`, `service.key.ts`, `service.pkce.ts` | `services/service.pkce.ts` |
| SQL | `repos/repo.*.ts` and `db/*.sql` | `repos/repo.*.ts` and `db/*.sql` |
| Pages | `views/view.login.ts`, `view.register.ts`, `view.consent.ts` | (React in `client/src`) |

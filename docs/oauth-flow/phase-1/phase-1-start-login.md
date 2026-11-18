# OAuth flow, phase 1: the person clicks "Log in"

**Scope of this page:** everything from the click on the login button until the browser shows the **sign-in screen** of the
authorization server. Nothing after that (the password, the consent screen, the code, the tokens) is in this phase.

| | |
|---|---|
| **Starts with** | The person clicks **Log in with the authorization server** in the React app |
| **Ends with** | The browser shows the authorization server's sign-in page |
| **Who is involved** | Browser, our API server (5004, reached as `/api/...` through Vite on 5178), the authorization server (5005), PostgreSQL |
| **Code** | `oauth2/server`: `routes/route.auth.ts`, `controllers/controller.auth.ts`, `services/service.auth.ts`, `repos/repo.login-attempt.ts`. `oauth2/authorization-server`: `services/service.authorize.ts` |

## Sequence diagram

![Phase 1 sequence diagram](phase-1-sequence-diagram.png)

The picture above is [phase-1-sequence-diagram.png](phase-1-sequence-diagram.png) (a high-resolution PNG, 5050 x 3628 pixels, on a
white background). It is drawn from the Mermaid source below, which also renders as a diagram on GitHub and in most Markdown
viewers. To change the diagram, edit the source and make the PNG again.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as API server (5004)
    participant S as Authorization server (5005)
    participant D as PostgreSQL

    Note over B: The person clicks the Log in link.<br/>It is a normal link, not a fetch call, so the whole page navigates.

    rect rgb(232, 242, 255)
    Note over B,D: A. Our API starts the login
    B->>A: GET /api/auth/login?returnTo=/account
    Note right of A: noStore, cookieParser and checkOrigin run first.<br/>Then route.auth, then controller.auth login, then service.auth startLogin.
    A->>A: Keep returnTo only if it is a path on our own site (else /account)
    opt The discovery document is not cached yet (it is kept for 5 minutes)
        A->>S: GET /.well-known/openid-configuration
        S-->>A: 200 JSON with the authorization_endpoint, token_endpoint and jwks_uri
    end
    A->>A: Make 4 random values (32 random bytes each): attempt id, state, nonce, code_verifier
    A->>A: code_challenge = BASE64URL of SHA-256 of the code_verifier
    A->>D: DELETE expired rows from login_attempt
    A->>D: INSERT login_attempt: SHA-256 of the attempt id, state, nonce, code_verifier, return_to, expires in 10 minutes
    D-->>A: saved
    A->>A: Build the authorization URL from the authorization_endpoint plus 8 query parameters
    A->>A: Add the cookie oauth_login with the attempt id
    A-->>B: 302 Found
    Note right of A: Location is the authorization URL.<br/>Set-Cookie oauth_login, Max-Age 600, Path /api/auth/callback, HttpOnly, SameSite=Lax.<br/>Cache-Control no-store.
    end

    rect rgb(238, 250, 238)
    Note over B,D: B. The browser follows the redirect to the authorization server
    B->>S: GET /authorize?response_type=code&client_id=...&redirect_uri=...&scope=...&state=...&nonce=...&code_challenge=...&code_challenge_method=S256
    S->>D: Read oauth_client and check the client_id, the exact redirect_uri and the scope
    Note right of S: Also checks response_type=code, state, PKCE S256 and nonce.<br/>A bad client or redirect_uri gets an error page, never a redirect.
    S->>D: INSERT authorization_request: SHA-256 of a request id, client, redirect_uri, scope, state, code_challenge, nonce, expires in 10 minutes
    D-->>S: saved
    S-->>B: 200 HTML sign-in page with a hidden request_id
    Note right of S: Cache-Control no-store, X-Frame-Options DENY,<br/>CSP frame-ancestors none, Referrer-Policy no-referrer.
    end

    Note over B: The sign-in screen is shown. Phase 1 is finished.
```

## Step by step

| # | Who | What happens | DB | Result |
|---|---|---|---|---|
| 1 | Browser | The person clicks the link. The browser sends `GET /api/auth/login?returnTo=/account` to `localhost:5178`, and Vite forwards it to the API | | |
| 2 | API | The request passes the global middleware, then reaches `controller.auth.login`, which calls `service.auth.startLogin` | | |
| 3 | API | `safeReturnTo` keeps the page only if it is a path on our own site. `https://evil.example`, `//evil.example`, `/\evil` and `/api/...` become `/account` | | |
| 4 | API | If the discovery document is not cached, it asks the authorization server for it. This happens **before** anything is saved, so if the authorization server is down nothing has to be cleaned up | | `200` JSON, kept for 5 minutes |
| 5 | API | Makes the random values and the PKCE challenge (table below) | | |
| 6 | API | Deletes expired attempts, then saves this one | `login_attempt`: DELETE expired, INSERT | |
| 7 | API | Builds the authorization URL (parameters below) | | |
| 8 | API | Answers with a redirect and the cookie | | `302` with `Location` and `Set-Cookie` |
| 9 | Browser | Follows the `Location` to the authorization server. This is a **front channel** call: the browser does it, not our server | | |
| 10 | Authorization server | Checks the request. Then saves it and shows its own sign-in page | `authorization_request`: INSERT | `200` HTML |

## The four random values

| Value | How it is made | Where it is kept | What it is for (used in later phases) |
|---|---|---|---|
| attempt id | 32 random bytes as base64url (43 characters) | In the cookie `oauth_login`. Only its SHA-256 hash is in the database | Finds this login again when the browser comes back |
| `state` | 32 random bytes as base64url | In `login_attempt` **and** in the authorization URL | Must come back unchanged in the callback. It proves the answer belongs to a login our own browser started (login CSRF) |
| `nonce` | 32 random bytes as base64url | In `login_attempt` **and** in the authorization URL | Must appear inside the ID token. It proves the token was made for this login (replay) |
| `code_verifier` | 32 random bytes as base64url | **Only** in `login_attempt`. It never leaves our server | Sent later to `/token`. The authorization server checks that its SHA-256 equals the `code_challenge` |
| `code_challenge` | base64url of SHA-256 of the `code_verifier` | In the authorization URL only | A stolen code is useless without the verifier (PKCE) |

## The authorization URL

The base is the `authorization_endpoint` from the discovery document, `http://localhost:5005/authorize`, plus:

| Parameter | Value | Meaning |
|---|---|---|
| `response_type` | `code` | Use the authorization code flow |
| `client_id` | `oauth2-demo-web` | Which registered app is asking |
| `redirect_uri` | `http://localhost:5178/api/auth/callback` | Where the browser comes back to. It must match the registered address exactly |
| `scope` | `openid profile email` | What the app asks to be allowed. `openid` turns on OpenID Connect |
| `state` | random | See above |
| `nonce` | random | See above |
| `code_challenge` | SHA-256 of the verifier | See above |
| `code_challenge_method` | `S256` | The only method accepted (never `plain`) |

## What is written to the database

**`oauth2_app.login_attempt`** (the API's schema), one INSERT per click:

| Column | Value |
|---|---|
| `id_hash` | SHA-256 of the attempt id (the value in the cookie) |
| `state`, `nonce` | The two random values |
| `code_verifier` | The PKCE secret |
| `return_to` | `/account` or the page the person asked for |
| `expires_at` | Now plus 10 minutes |

Expired rows are deleted first, in the same call, so the table stays small even though anybody can open this address.

**`oauth2.authorization_request`** (the authorization server's schema), one INSERT in step 10: the hash of a new request id,
the client, redirect address, scope, state, code challenge, nonce, `force_consent`, no user yet, and an expiry 10 minutes ahead.

## The two answers

**Step 8, from our API:**

```http
HTTP/1.1 302 Found
Location: http://localhost:5005/authorize?response_type=code&client_id=oauth2-demo-web&redirect_uri=http%3A%2F%2Flocalhost%3A5178%2Fapi%2Fauth%2Fcallback&scope=openid+profile+email&state=...&nonce=...&code_challenge=...&code_challenge_method=S256
Set-Cookie: oauth_login=<attempt id>; Max-Age=600; Path=/api/auth/callback; HttpOnly; SameSite=Lax
Cache-Control: no-store
```

The cookie is `SameSite=Lax`, **not** Strict, on purpose: the person comes back from another site (the authorization server),
and a browser does not send a Strict cookie on that navigation. The `Path` means the browser sends it to the callback address
and nowhere else.

**Step 10, from the authorization server:** `200` with the HTML sign-in page. It holds a hidden `request_id` (not the attempt
id: it is a different value that only the authorization server knows) and has these headers: `Cache-Control: no-store`,
`X-Frame-Options: DENY`, `Content-Security-Policy: ... frame-ancestors 'none'` and `Referrer-Policy: no-referrer`.

## When something goes wrong in this phase

| Problem | What happens |
|---|---|
| The authorization server does not answer step 4 (down, slow, bad document) | The API answers `502 {"message":"The authorization server did not answer."}`. **No cookie is set and nothing is stored** |
| `returnTo` is not a path on our site | It is silently replaced by `/account` |
| Unknown `client_id`, or a `redirect_uri` that is not an exact match | The authorization server shows an error page (`400`). It never redirects, because the address cannot be trusted |
| Bad `scope`, no `state`, no PKCE, `response_type` not `code` | The authorization server redirects back to the app's `redirect_uri` with `?error=...&state=...` |
| The person opens `/api/auth/login` with another method than GET | `405` with `Allow: GET` |

## What this phase does not do yet

The password, the consent screen, the one-time code, the token exchange, the ID token checks and the session are the next
phases. The values created here (`state`, `nonce`, `code_verifier`) and the cookie wait in the database and in the browser until
the browser comes back to `/api/auth/callback`.

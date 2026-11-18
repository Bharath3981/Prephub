# OAuth flow, phase 2: the authorization server checks the request and shows the sign-in page

**Scope of this page:** the browser sends the request to the authorization URL that phase 1 built. The authorization server
checks **every query parameter**. If anything is missing or wrong, it answers with an error. If everything is fine, it saves the
request and sends the sign-in page, and the browser draws it.

| | |
|---|---|
| **Starts with** | The browser follows the `Location` header of the `302` from phase 1 and sends `GET /authorize?...` to the authorization server |
| **Ends with** | The browser has drawn the sign-in screen (or the person has been sent away with an error) |
| **Who is involved** | Browser, authorization server (5005), PostgreSQL. Our API server is not involved in this phase |
| **Code** | `oauth2/authorization-server`: `routes/route.authorize.ts`, `controllers/controller.authorize.ts`, `services/service.authorize.ts`, `services/service.oauth-client.ts`, `repos/repo.oauth-client.ts`, `repos/repo.authorization-request.ts`, `views/view.login.ts`, `views/view.error.ts`, `utils/util.html.ts` |

Phase 1 showed this request in one short block. This page shows every check in detail.

## Sequence diagram

![Phase 2 sequence diagram](phase-2-sequence-diagram.png)

The picture above is [phase-2-sequence-diagram.png](phase-2-sequence-diagram.png) (a high-resolution PNG, 6046 x 4706 pixels, on a
white background). It is drawn from the Mermaid source below, which also renders as a diagram on GitHub and in most Markdown
viewers. To change the diagram, edit the source and make the PNG again.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant S as Authorization server (5005)
    participant D as PostgreSQL

    Note over B: Phase 1 ended with a 302. The browser now follows the Location header.
    B->>S: GET /authorize?response_type=code&client_id=...&redirect_uri=...&scope=...&state=...&nonce=...&code_challenge=...&code_challenge_method=S256
    Note right of S: noStore sets Cache-Control no-store. The router accepts GET only, any other method gets 405.<br/>Express turns the query string into values. A repeated or nested value is not one single text, so it counts as missing.

    rect rgb(255, 236, 236)
    Note over B,D: Part 1. Who is asking? Until these three checks pass, an error is NEVER a redirect
    S->>S: 1. client_id is one text of 1 to 100 characters
    S->>D: 2. SELECT oauth_client WHERE client_id matches and the app is not disabled
    D-->>S: the registered app, or no row
    S->>S: 3. redirect_uri is one text of at most 2000 characters and EXACTLY one of the registered addresses
    alt client_id missing, app unknown or switched off, or redirect_uri not registered
        S-->>B: 400 HTML error page "Cannot sign in" with one fixed message
        Note over B,S: No redirect and no database write.<br/>The address cannot be trusted, so the person is not sent anywhere.
    end
    end

    rect rgb(255, 247, 222)
    Note over B,D: Part 2. The app and its address are real, so a mistake is sent BACK to the app
    S->>S: 4. response_type is exactly code
    S->>S: 5. state is one text of 1 to 512 characters
    S->>S: 6. scope is not empty and every name in it is registered for this app
    S->>S: 7. code_challenge is 43 characters of base64url and code_challenge_method is exactly S256
    S->>S: 8. nonce is optional, but if it is present it is one text of 1 to 512 characters
    S->>S: 9. prompt is optional, each word is login, consent or none, and none must be alone
    alt a check failed, or prompt is none
        S-->>B: 302 to redirect_uri?error=...&error_description=...&state=...
        Note over B,S: The browser goes back to the app, which shows its own login page with a message.<br/>No database write.
    end
    end

    rect rgb(236, 249, 236)
    Note over B,D: Part 3. Everything is fine, so the request is kept and the sign-in page is sent
    S->>S: Make a request id, 32 random bytes as base64url
    S->>D: DELETE the expired rows from authorization_request
    S->>D: INSERT authorization_request with the SHA-256 of the request id, client_id, redirect_uri, scope, state, code_challenge, nonce, force_consent, no user yet, expires in 10 minutes
    D-->>S: saved
    S-->>B: 200 HTML sign-in page with a hidden request_id
    Note right of S: Cache-Control no-store, X-Frame-Options DENY,<br/>CSP default-src none and frame-ancestors none, Referrer-Policy no-referrer
    end

    rect rgb(232, 242, 255)
    Note over B,D: Part 4. The browser draws the page
    B->>B: Read the security headers: refuse to be framed, send no Referer, load nothing but the inline style
    B->>B: Draw the sign-in form: email, password, Sign in, and No account yet? Create one
    end

    Note over B: The sign-in screen is shown. Phase 2 is finished.
```

## The query parameters

Express reads the query string into values. A value that appears twice (`?state=a&state=b`) or is nested (`?state[x]=1`) is **not**
one single text, so the checks treat it as **missing**.

| # | Parameter | Required | Rule | If it is wrong |
|---|---|---|---|---|
| 1 | `client_id` | Yes | One text, 1 to 100 characters | Error page |
| 2 | (the app) | | There must be a registered app with this `client_id` that is not switched off (database read) | Error page |
| 3 | `redirect_uri` | Yes | One text, at most 2000 characters, and **exactly** one of the addresses registered for the app. Not "starts with", not "same host": `.../callback/` and `.../callback?x=1` are refused | Error page |
| 4 | `response_type` | Yes | Exactly `code` (the authorization code flow). `token` would put a token in the address bar | `unsupported_response_type` |
| 5 | `state` | Yes | One text, 1 to 512 characters | `invalid_request` |
| 6 | `scope` | Yes | Not empty. Every space-separated name must be in the scopes registered for the app (`openid`, `profile`, `email`) | `invalid_scope` |
| 7 | `code_challenge` | Yes | Exactly 43 characters from `A-Z a-z 0-9 - _` (the base64url of a SHA-256 hash) | `invalid_request` |
| 7 | `code_challenge_method` | Yes | Exactly `S256`. `plain` would put the secret itself in the address | `invalid_request` |
| 8 | `nonce` | No | If it is present: one text, 1 to 512 characters. An empty or repeated `nonce` is an error | `invalid_request` |
| 9 | `prompt` | No | If it is present: one text of at most 50 characters. Each word is `login`, `consent` or `none`, and `none` may not be combined with another word | `invalid_request` |
| 9 | `prompt=none` | No | Valid, but "show no page at all" cannot be done, because the server keeps no sign-in session | `login_required` |

`prompt=consent` is accepted and remembered in the saved request (`force_consent`), so the consent screen is shown in a later phase
even if the person already allowed everything. `prompt=login` is accepted and changes nothing, because the sign-in page is always
shown.

## Why the order of the checks matters

The server may only send a mistake **back to the app** (a redirect) once it **knows the app and its address are real**. So:

- Checks 1 to 3 decide whether the app can be trusted at all. If one fails, the answer is an **error page shown to the person**,
  never a redirect. Otherwise `/authorize` would be an *open redirector*: anyone could build a link that sends people to any
  address through our server.
- Only after checks 1 to 3 pass is the `redirect_uri` known to be one the app registered, so checks 4 to 9 can safely redirect to it
  with `?error=...`.

## The two kinds of error answer

**Error page (checks 1 to 3).** `400`, an HTML page titled "Cannot sign in" with one fixed sentence, for example "This application
is not registered." or "The redirect address is not registered for this application." No redirect, no database write. The text is
fixed, so nothing that came from the address is put into the page.

**Redirect error (checks 4 to 9).** `302 Found` to the app's own registered address:

```http
HTTP/1.1 302 Found
Location: http://localhost:5178/api/auth/callback?error=invalid_scope&error_description=The+scope+is+missing+or+not+allowed+for+this+application.&state=<the app's state>
```

The app's `state` is handed back unchanged when it was valid, so the app can tell the answer belongs to its own request. When the
`state` was the problem, it is left out. No database write. The browser goes back to our API's callback address, which shows the
login page with a message.

## Every case, as tested

| Request | Answer |
|---|---|
| No `client_id`, an unknown one, a switched-off app, `client_id` twice, `client_id[a]=1` | `400` error page |
| `redirect_uri` missing, with a trailing `/`, with an added `?x=1`, on another site, or repeated | `400` error page |
| `response_type=token` | `302` with `error=unsupported_response_type` |
| No `state`, or `state` repeated | `302` with `error=invalid_request` (and no `state`, because there is none to give back) |
| `scope` missing, or `openid admin` (`admin` is not registered) | `302` with `error=invalid_scope` |
| No `code_challenge`, one that is too short, no `code_challenge_method`, or `plain` | `302` with `error=invalid_request` |
| `nonce` empty or repeated | `302` with `error=invalid_request` |
| `prompt=select_account`, `banana`, `none consent`, `login&prompt=consent` (repeated), empty, or `prompt[a]=1` | `302` with `error=invalid_request` |
| `prompt=none` | `302` with `error=login_required` |
| `POST /authorize` or any method other than GET | `405` with `Allow: GET` |
| A good request, with or without `nonce`, `prompt=login`, `prompt=consent` | `200` sign-in page, and one row in `authorization_request` |

## What is written to the database

Only a good request writes anything. One row in **`oauth2.authorization_request`**, after the expired rows are deleted:

| Column | Value |
|---|---|
| `id_hash` | SHA-256 of the new request id. The id itself (32 random bytes, 43 characters) is **not** stored, so a leak of the table cannot be used to carry on someone's login |
| `client_id` | The registered app |
| `redirect_uri` | The address, already checked as an exact match |
| `scope` | The scope text |
| `state` | The app's `state`, kept to hand back unchanged in a later phase |
| `code_challenge` | The PKCE challenge, kept to check the `code_verifier` at `/token` |
| `nonce` | The `nonce`, or empty. It goes into the ID token later |
| `force_consent` | `true` only when the request had `prompt=consent` |
| `user_id` | Empty. Nobody has signed in yet |
| `expires_at` | Now plus 10 minutes |

Why the request is kept: the browser will only carry the random request id in a hidden form field. When the form comes back, the
server reads the client, the redirect address, the scope, the `state` and the challenge **from this row**, never from the form. A
form can be edited, the server's own copy cannot.

## The answer and what the browser does with it

`200 OK`, an HTML page with these headers:

| Header | Why |
|---|---|
| `Cache-Control: no-store` | The page holds a one-time request id, so it must not be stored |
| `X-Frame-Options: DENY` and `Content-Security-Policy: ... frame-ancestors 'none'` | Nobody may show this page inside a frame of their own (clickjacking). The browser refuses to draw it in a frame |
| `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'` | The page can load nothing from anywhere: no scripts, images or fonts. Only its own inline style. So the browser makes **no further requests** to draw it |
| `Referrer-Policy: no-referrer` | The address of this page contains `state`, `nonce` and the challenge. It is not passed to any other site |

The page shows the heading "Sign in", the app's name (escaped, so it can never run as HTML), an email field, a password field, a
**Sign in** button, and a **No account yet? Create one** button. The **Sign in** form posts to `/login`, and the other button posts
to `/register/start`. Both forms carry the same hidden `request_id`, which is the value that was just saved (as a hash).

## What this phase does not do yet

It does not check the password and does not show the consent screen. The next phase starts when the person types an email and a
password and presses **Sign in**: the browser sends `POST /login`.

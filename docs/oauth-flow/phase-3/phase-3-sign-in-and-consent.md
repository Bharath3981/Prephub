# OAuth flow, phase 3: the person signs in, and decides what the app may do

**Scope of this page:** the person presses **Sign in** on the page from phase 2. It has two flows:

- **Flow A, invalid credentials.** The email or password is wrong. The authorization server answers with the sign-in page again,
  with an error message.
- **Flow B, valid credentials.** The password is right. The server shows the **consent page**. When the person approves, a second
  call (`POST /consent`) makes the one-time code, remembers the choice if the person asked for it, and redirects the browser back
  to the app.

| | |
|---|---|
| **Starts with** | The browser sends `POST /login` (the person pressed **Sign in**) |
| **Flow A ends with** | The sign-in page, with "Invalid email or password." |
| **Flow B ends with** | A `302` whose `Location` header is the app's callback address with the code. The browser follows it |
| **Who is involved** | Browser, authorization server (5005), PostgreSQL. Flow B ends by reaching our API server (5004) |
| **Code** | `oauth2/authorization-server`: `controllers/controller.login.ts`, `controller.consent.ts`, `services/service.login.ts`, `service.password.ts`, `service.consent.ts`, `service.authorization-code.ts`, `repos/repo.user.ts`, `repo.authorization-request.ts`, `repo.consent.ts`, `repo.authorization-code.ts`, `views/view.login.ts`, `view.consent.ts` |

The request id in the hidden field of the sign-in page (saved in phase 2) is what ties these calls to the request that was checked.

---

## Flow A: invalid credentials

![Flow A, invalid credentials](phase-3a-sequence-invalid-credentials.png)

The picture above is [phase-3a-sequence-invalid-credentials.png](phase-3a-sequence-invalid-credentials.png). It is drawn from the
Mermaid source below, which also renders on GitHub and in most Markdown viewers.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant S as Authorization server (5005)
    participant D as PostgreSQL

    Note over B: The sign-in page is shown. The person types an email and a WRONG password and presses Sign in.
    B->>S: POST /login with the form fields request_id, email and password
    Note right of S: noStore sets Cache-Control no-store. The form parser reads the body, limit 10 KB.<br/>The router accepts POST only, any other method gets 405.

    rect rgb(255, 247, 222)
    Note over B,D: Part 1. Read the form
    S->>S: request_id is one text of at most 100 characters
    S->>S: email is one text of at most 254 characters
    S->>S: password is one text of at most 128 characters. It is never trimmed or changed.
    Note right of S: A missing, empty, repeated or oversized field counts as missing.
    end

    rect rgb(255, 236, 236)
    Note over B,D: Part 2. Find the request and the app. An error here is a plain error page, and no password is looked at
    S->>D: SELECT authorization_request WHERE id_hash is the SHA-256 of request_id and it has not expired
    D-->>S: the saved request (client_id, scope, state, ...) or no row
    S->>D: SELECT oauth_client WHERE client_id is the one in the request and the app is not disabled
    D-->>S: the registered app or no row
    alt request unknown or expired, or the app is switched off
        S-->>B: 400 HTML error page "This sign-in has expired. Please go back to the application and start again."
    end
    end

    rect rgb(232, 242, 255)
    Note over B,D: Part 3. Check the email and the password
    S->>D: SELECT auth_user WHERE email is the trimmed, lower case email
    D-->>S: the person with the bcrypt hash, or no row
    S->>S: bcrypt compare of the password with the hash. When there is no such person it compares with a dummy hash, so the time is the same.
    S->>S: Refuse if there is no such person, or the password is wrong, or the person is disabled
    end

    alt the credentials are invalid
        S-->>B: 401 HTML sign-in page with the SAME request_id, the message "Invalid email or password.", and the email filled in
        Note right of S: One message for every reason. The password is never put back into the page.<br/>Nothing is written to the database, and the request stays valid until it expires.
    end

    rect rgb(236, 249, 236)
    Note over B,D: Part 4. The browser draws the page again
    B->>B: Draw the form with the red message above it, the email already typed, and the cursor in the password field
    end

    Note over B: The person can try again with the same request id. Nothing changed in the database.
```

### What happens, step by step

| # | Who | What happens | DB | Answer |
|---|---|---|---|---|
| 1 | Browser | `POST /login`, form-encoded, with `request_id`, `email`, `password` | | |
| 2 | Server | The form parser reads the body (at most 10 KB). Each field must be **one single text** of the allowed length, or it counts as missing | | |
| 3 | Server | Finds the saved request from phase 2 by the SHA-256 of `request_id` | `authorization_request` SELECT | |
| 4 | Server | Takes the `client_id` **from the saved request**, never from the form, and checks the app is registered and not switched off | `oauth_client` SELECT | |
| 5 | Server | If the request is unknown or older than 10 minutes, or the app is gone: an error page and nothing else | | `400` error page |
| 6 | Server | Reads the person by email (trimmed and lower case) | `auth_user` SELECT | |
| 7 | Server | bcrypt compares the password with the stored hash (cost 12, about 0.4 seconds) | | |
| 8 | Server | No such person, wrong password, or a disabled person: **one** answer for all three | | `401` sign-in page |
| 9 | Browser | Draws the page: the error message, the email still typed, the password empty | | |

### Why the answer is the same for every failure

If the message, the status or the time differed, a caller could find out which emails have an account. So:

- Unknown email, wrong password and a **disabled** person all give the same `401` page and the same text.
- When no person was found, the server still runs bcrypt against a dummy hash made with the same cost, so an unknown email takes as
  long as a wrong password (about 0.4 seconds each).
- The page is built with the **same request id**, so the person can try again without starting over.
- The email is put back into the field (escaped). The password is never put back.

### The cases of flow A

| What the form sent | Answer |
|---|---|
| Right email, wrong password | `401` sign-in page, "Invalid email or password." |
| An email with no account | The same `401` page |
| A disabled person with the **right** password | The same `401` page |
| The right email in other capitals or with spaces | Treated as the same email, so the password decides |
| No password, or no email, or an email sent twice | `401` sign-in page (the missing field counts as wrong) |
| An unknown, expired or missing `request_id` | `400` error page: "This sign-in has expired..." |
| The app switched off while the person was typing | `400` error page |
| A body that is not a form (for example JSON) | `400` error page, because the fields are empty |
| A method other than POST | `405` with `Allow: POST` |

There is **no rate limit** on this endpoint, by design for this example, so only the slow bcrypt compare limits password guessing.

---

## Flow B: valid credentials, consent, and the redirect back to the app

![Flow B, valid credentials](phase-3b-sequence-valid-credentials.png)

The picture above is [phase-3b-sequence-valid-credentials.png](phase-3b-sequence-valid-credentials.png). It is drawn from the
Mermaid source below.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant S as Authorization server (5005)
    participant D as PostgreSQL
    participant A as API server (5004)

    Note over B: The sign-in page is shown. The person types the RIGHT email and password and presses Sign in.

    rect rgb(255, 247, 222)
    Note over B,D: Part 1. The same checks as in flow A, and this time they all pass
    B->>S: POST /login with request_id, email and password
    S->>D: SELECT authorization_request by the SHA-256 of request_id, not expired
    D-->>S: the saved request
    S->>D: SELECT oauth_client by the client_id of the request, not disabled
    D-->>S: the registered app
    S->>D: SELECT auth_user WHERE email is the trimmed, lower case email
    D-->>S: the person with the bcrypt hash
    S->>S: bcrypt compare succeeds and the person is not disabled
    end

    rect rgb(236, 249, 236)
    Note over B,D: Part 2. Signed in. Attach the person to the request, then decide whether to ask for consent
    S->>D: UPDATE authorization_request SET user_id and a NEW id_hash, WHERE the old id_hash matches, it has not expired and no user is attached yet
    D-->>S: 1 row changed, so the request has a new id
    Note right of S: The old request id is dead. Nobody who saw it earlier can carry on with the signed-in request.
    S->>D: SELECT consent WHERE user_id and client_id match and the stored scopes contain every requested scope
    D-->>S: covered, or no row
    alt Consent was remembered earlier, and the request did not have prompt=consent
        Note over B,S: The consent screen is skipped. The password was still checked, so this is not a way around the login.
        S->>D: DELETE authorization_request RETURNING it, then INSERT authorization_code
        S-->>B: 302 Found, Location is the app's callback address with code, state and iss
    else The person has not allowed this yet, or the request needs the screen
        S-->>B: 200 HTML consent page with the NEW request_id
        Note right of S: Signed in as the name and email, what the app wants to do,<br/>a Remember box ticked by default, and the buttons Deny and Allow.
    end
    end

    rect rgb(252, 236, 244)
    Note over B,D: Part 3. The person decides. This part runs when the consent page was shown
    Note over B: The person reads the page, leaves Remember ticked, and presses Allow.
    B->>S: POST /consent with request_id, decision=allow and remember=on
    S->>D: SELECT authorization_request. It must exist and a person must be attached to it
    D-->>S: the request with its person
    S->>S: decision must be allow or deny. remember counts only when it is exactly on
    S->>D: DELETE authorization_request WHERE the id matches, a person is attached and it has not expired, RETURNING the request
    D-->>S: the request, taken for good. A second click would get nothing
    alt decision is deny
        S-->>B: 302 Found, Location is the callback address with error=access_denied and the app's state
        Note over B,S: No code is made, nothing is remembered, and an earlier Allow stays as it was.
    else decision is allow
        S->>D: SELECT oauth_client. The app must still exist and not be switched off
        opt The Remember box was ticked
            S->>D: UPSERT consent for this person and app, adding the allowed scopes to the old ones
            D-->>S: remembered
        end
        S->>S: Make the one-time code, 32 random bytes as base64url
        S->>D: DELETE the expired rows from authorization_code
        S->>D: INSERT authorization_code with the SHA-256 of the code, client_id, redirect_uri, user_id, scope, code_challenge, nonce, expires in 60 seconds
        D-->>S: saved
        S->>S: Build the redirect URL: the redirect_uri plus code, state and iss
        S-->>B: 302 Found, and the Location header is the redirect URL
        Note right of S: Cache-Control no-store. The state is handed back unchanged, so the app can check it.
    end
    end

    rect rgb(232, 242, 255)
    Note over B,A: Part 4. The browser follows the Location header
    B->>A: GET /api/auth/callback?code=...&state=...&iss=...
    Note right of A: The browser also sends the oauth_login cookie from phase 1. The API takes over here, in phase 4.
    end

    Note over B: The browser has left the authorization server and is back at the app. Phase 3 is finished.
```

### What happens, step by step

| # | Who | What happens | DB | Answer |
|---|---|---|---|---|
| 1 | Browser | `POST /login` with the right email and password | | |
| 2 | Server | The same reading and checks as flow A: request, app, person, bcrypt. All pass | `authorization_request`, `oauth_client`, `auth_user` SELECT | |
| 3 | Server | Attaches the person to the request and gives the request a **new id**, in one statement, only if it is still valid and nobody has signed in for it | `authorization_request` UPDATE (`user_id`, new `id_hash`) | |
| 4 | Server | Asks whether this person already allowed this app everything it asks for now | `consent` SELECT | |
| 5a | Server | **Not allowed before:** sends the consent page | | `200` consent page |
| 5b | Server | **Allowed before (and no `prompt=consent`):** skips the page, takes the request, makes the code, and redirects at once (see below) | `authorization_request` DELETE, `authorization_code` INSERT | `302` |
| 6 | Browser | Draws the consent page. The person presses **Allow** (or **Deny**) | | |
| 7 | Browser | `POST /consent` with `request_id` (the **new** one), `decision` and `remember` | | |
| 8 | Server | The request must exist **and** have a person attached, so nobody can skip the password by posting here. `decision` must be `allow` or `deny` | `authorization_request` SELECT | `400` error page if not |
| 9 | Server | Takes the request and deletes it in one statement. A second click, or two at once, gets nothing | `authorization_request` DELETE ... RETURNING | |
| 10 | Server | **Deny:** redirects with `error=access_denied` and the app's `state`. No code, nothing remembered | | `302` |
| 11 | Server | **Allow:** checks the app is still registered | `oauth_client` SELECT | |
| 12 | Server | If the **Remember** box was ticked: saves the choice | `consent` UPSERT | |
| 13 | Server | Makes the one-time code and saves only its hash | `authorization_code` DELETE expired, INSERT | |
| 14 | Server | Builds the redirect URL and sends it in the `Location` header | | `302 Found` |
| 15 | Browser | Follows the `Location` header: `GET` to the callback address of our API | | Phase 4 starts |

### The consent page

`200`, with the same security headers as the sign-in page (`no-store`, no framing, no outside content, no referrer). It shows:

- **Signed in as** the person's name and email, so the person can see which account is being used.
- **What the app wants to do**, one line per scope: `openid` is "Confirm who you are", `profile` is "Your name", `email` is "Your
  email address".
- **A checkbox, "Remember my choice for this application"**, ticked by default.
- **Deny** and **Allow** buttons. Both post to `/consent` with a hidden `request_id`, which is the **new** id from step 3.

### The remember checkbox

The browser sends `remember=on` **only when the box is ticked**. An unticked box sends nothing. The server treats the choice as
"remember" only when the value is exactly `on`; `off`, `yes` or any other text means no.

**What is stored.** One row in `oauth2.consent` for the pair (person, app), holding the list of scopes the person has allowed. When
the person allows more later, the new scopes are **added** to the same row (it is an upsert, so there is never a second row for the
same pair).

**What it changes at the next login.** After the password is checked (step 4), the server asks whether **every** scope the app asks
for is already in the list.

| Situation at the next login | Consent page shown? |
|---|---|
| Everything the app asks for was allowed and remembered | **No.** The server issues the code at once (step 5b) |
| The app asks for a scope that was never allowed (for example `profile` was missing) | Yes, and Allow with Remember adds it |
| The request has `prompt=consent` | Yes, always |
| The person pressed **Allow** with the box unticked | Yes, nothing was saved |
| The person pressed **Deny** | Yes, and a Deny is never saved. It does not undo an earlier Allow either |

The **password is still checked every time.** Remembered consent only spares the "Allow?" question. It is not a login, and this
server keeps no sign-in session.

### The redirect URL and the `Location` header

When the person allows (or the consent was remembered), the server answers:

```http
HTTP/1.1 302 Found
Location: http://localhost:5178/api/auth/callback?code=<43 characters>&state=<the app's state>&iss=http://localhost:5005
Cache-Control: no-store
```

| Part | Meaning |
|---|---|
| `http://localhost:5178/api/auth/callback` | The registered `redirect_uri` that was checked in phase 2. It is read from the saved request, **never** from the form |
| `code` | The one-time code. 32 random bytes as base64url. Valid for 60 seconds and usable once. Only its SHA-256 hash is in the database |
| `state` | The app's own random value from phase 1, handed back **unchanged**, so the app can check the answer belongs to its own request |
| `iss` | The authorization server's address, so an app that talks to several servers can check who answered (RFC 9207) |

**On a Deny** the same kind of `302` goes to the same address, but with `error=access_denied&error_description=...&state=...` and no `code`.

The browser follows the header by itself: it makes a new `GET` to that address. Because it is a redirect after a `POST`, the code
never travels in a request body. The address belongs to **our API server** (the browser reaches it through Vite on 5178), which
takes over in phase 4.

---

## What is written to the database in phase 3

| Flow | Step | Table | Write |
|---|---|---|---|
| A | | none | Nothing. A wrong password changes nothing |
| B | 3 | `oauth2.authorization_request` | UPDATE: attach the person, give the request a new id |
| B | 9 | `oauth2.authorization_request` | DELETE ... RETURNING: the request is used once |
| B | 12 | `oauth2.consent` | UPSERT, only if **Remember** was ticked: `(user_id, client_id, scopes, granted_at)` |
| B | 13 | `oauth2.authorization_code` | INSERT: hash of the code, `client_id`, `redirect_uri`, `user_id`, `scope`, `code_challenge`, `nonce`, expires in 60 seconds, not used yet |

The code row carries the PKCE `code_challenge` and the `nonce` from the saved request. They are checked later, at `/token`.

## When something goes wrong in flow B

| Problem | What happens |
|---|---|
| The consent form is posted for a request nobody signed in for | `400` error page: "You have to sign in first..." No code |
| `decision` is missing or is not `allow` or `deny` | `400` error page: "The answer was not valid..." The request is **not** used up |
| The request id is unknown or older than 10 minutes | `400` error page: "This sign-in has expired..." |
| **Allow** is pressed twice, or two tabs press it at once | One gets the code. The others get a `400` error page, because the request was already taken |
| The old request id (from before the sign-in) is used again | `400` error page, because it was replaced in step 3 |
| The app is switched off while the person is deciding | `400` error page. No code |

## What this phase does not do yet

The code has not been used. In phase 4 the browser arrives at our API's callback address, the API checks `state` and the issuer,
trades the code for tokens (with the client secret and the PKCE verifier), validates the ID token, creates the person's record and
the session, and sends the browser to the page it asked for.

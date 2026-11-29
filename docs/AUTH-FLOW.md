# PrepHub login, session and token flow

Everything below was read from the code (not from memory). Mermaid diagrams render on GitHub and in VS Code.

## The three things that exist

| | Access token | Refresh token | Session (database row) |
|---|---|---|---|
| **What it is** | JWT, HS256, issuer `prephub`, payload `sub` (user id), `sid` (session id), `role` | 32 random bytes (base64url), **opaque**, not a JWT | `Session` row plus `RefreshToken` rows |
| **Lifetime** | **15 min** (`ACCESS_TOKEN_TTL_MINUTES`) | **7 days** (`REFRESH_TOKEN_TTL_DAYS`) | `expiresAt` = login time + 7 days, **never extended** |
| **Cookie** | `access_token`, path `/` | `refresh_token`, path `/api/v1/auth` (sent only to auth endpoints) | none |
| **Stored on server** | no (stateless signature) | only its **SHA-256 hash** | yes, with `revokedAt`, `lastUsedAt`, IP, user agent |
| **Sent** | with every request | only to `/api/v1/auth/*` | |
| **Cookie flags** | `httpOnly`, `SameSite=Lax`, `Secure` in production | same | |

Files: [service.auth.ts](../apps/api/src/services/service.auth.ts), [middleware.auth.ts](../apps/api/src/middlewares/middleware.auth.ts),
[util.tokens.ts](../apps/api/src/utils/util.tokens.ts), [util.cookies.ts](../apps/api/src/utils/util.cookies.ts),
[repo.session.ts](../apps/api/src/repos/repo.session.ts), [client.ts](../apps/web/src/lib/api/client.ts),
[proxy.ts](../apps/web/src/proxy.ts), [session-gate.tsx](../apps/web/src/components/auth/session-gate.tsx).

## 1. Login

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser (login form)
    participant W as Next.js web app (/api/* rewrite)
    participant A as Express API
    participant D as PostgreSQL

    B->>W: POST /api/v1/auth/login {email, password}
    W->>A: forwarded (same origin for the browser, no CORS)
    A->>A: validate(LoginRequestSchema) with Zod
    A->>D: find user by email (with role)
    alt unknown email
        A->>A: bcrypt.compare against a dummy hash (same timing)
        A-->>B: 401 "Invalid email or password" + audit auth.login_failed
    else account locked (5 fails, 15 min)
        A-->>B: 429 "Too many failed attempts"
    else wrong password or disabled account
        A->>D: failedLoginCount + 1 (lock at 5)
        A-->>B: 401 "Invalid email or password" (same text always)
    else password ok and ACTIVE
        A->>A: refreshToken = randomBytes(32)
        A->>D: one transaction: reset failures, create Session (expiresAt = now + 7d) + RefreshToken(hash)
        A->>A: accessToken = JWT{sub, sid, role} signed, exp 15 min
        A-->>B: 200 {user} + Set-Cookie access_token (15 min) + Set-Cookie refresh_token (7 d, path /api/v1/auth)
        B->>B: queryClient.setQueryData(session) then router.replace(next)
    end
```

## 2. Every normal request (how the request is validated)

The `protect` middleware runs before the controller on every protected route.

```mermaid
flowchart TD
    R[Request arrives with cookies] --> C{access_token cookie present?}
    C -- no --> E1[401 Authentication required]
    C -- yes --> V["verifyAccessToken: signature, alg pinned to HS256, issuer, exp"]
    V -- expired --> E2[401 TOKEN_EXPIRED]
    V -- bad signature / issuer / alg --> E3[401 Invalid access token]
    V -- valid --> S["DB: session where id = sid, revokedAt is null, expiresAt in the future, with user, role, permissions"]
    S -- not found, or userId differs, or user not ACTIVE --> E4[401 Session is no longer valid]
    S -- found --> P[req.auth = user, role, permissions from the DATABASE]
    P --> Z{"authorize(permission): has every required key?"}
    Z -- no --> F[403 Forbidden + audit auth.forbidden]
    Z -- yes --> H[validate body with Zod, then controller]
```

Two details worth saying in an interview:

- **The JWT is checked first, then the database is checked on every request.** The signature proves the token is ours
  and not expired; the session lookup is what makes **logout and revocation immediate** (a JWT alone cannot be revoked).
- **Permissions come from the database each time, not from the token.** Change a role and the next request already
  reflects it. The token only carries `sub`, `sid` and `role` as a hint.

## 3. The access token expires (every 15 minutes)

```mermaid
sequenceDiagram
    autonumber
    participant UI as Admin page (TanStack Query)
    participant F as apiFetch (browser)
    participant A as Express API
    participant D as PostgreSQL

    UI->>F: apiFetch("/api/v1/entries")
    F->>A: GET (access cookie expired or gone)
    A-->>F: 401 (TOKEN_EXPIRED, or "Authentication required" when the cookie already vanished)
    Note over F: path is not login/refresh/logout, so try a silent refresh
    F->>F: refreshSession(): ONE shared in-flight promise
    F->>A: POST /api/v1/auth/refresh (browser attaches refresh_token cookie)
    A->>D: find RefreshToken by sha256(token) with session and user
    A->>D: rotate in one transaction (mark old used, create new, lastUsedAt)
    A-->>F: 200 + new access_token + new refresh_token cookies
    F->>A: retry the ORIGINAL request ONCE
    A-->>F: 200 data
    F-->>UI: data (the user never noticed)
```

- Several requests failing together share **one** refresh (a module-level promise). Without that, the second refresh
  would present an already-used token and the API would treat it as theft.
- If the refresh fails, the original 401 reaches the caller. `fetchSession()` turns that into "signed out" and the
  admin shell sends the visitor to `/login?next=...`.
- Because the access **cookie** has the same 15-minute `maxAge` as the JWT, the browser normally drops it on time, so
  the server usually sees "cookie missing" rather than "token expired". Both are 401 and both are handled the same way.

## 4. The refresh token endpoint: every outcome

```mermaid
flowchart TD
    S[POST /api/v1/auth/refresh] --> C{refresh_token cookie?}
    C -- no --> E0[401 Refresh token missing]
    C -- yes --> L["find RefreshToken by sha256(cookie)"]
    L -- not found --> E1[401 Invalid refresh token]
    L -- found --> U{usedAt set? token already rotated}
    U -- "used less than 10 s ago (two tabs raced)" --> E2["401 just used, use the newest. Session NOT revoked"]
    U -- "used more than 10 s ago" --> T["REVOKE the whole session + audit auth.token_reuse_detected, 401 (theft assumed)"]
    U -- not used --> X{"session revoked, or session.expiresAt passed, or token expired?"}
    X -- yes --> E3[401 Session expired]
    X -- no --> A{user ACTIVE?}
    A -- no --> E4[401 Session is no longer valid]
    A -- yes --> R["rotate: compare-and-set usedAt where usedAt is null"]
    R -- "lost the race" --> E2
    R -- won --> OK["new refresh token (expiry = min(now + 7d, session.expiresAt)) + new access JWT, 200"]
    E0 & E1 & E2 & T & E3 & E4 --> CL[Controller clears BOTH cookies]
```

## 5. The refresh token expires (or is revoked)

- **When:** the session's hard `expiresAt` was set at login to login + 7 days, and every rotation is capped at that
  value (`newExpiresAt = min(now + 7d, session.expiresAt)`). The code comment calls it "sliding", but the cap means it is
  effectively an **absolute 7 days from login**: even a user who is active every day has to sign in again on day 7.
- **What happens:** `POST /auth/refresh` returns 401 "Session expired", the controller clears both cookies, `apiFetch`
  gets `false` from `refreshSession()`, `fetchSession` returns `null`, and the admin shell calls
  `router.replace("/login?next=<current page>")`.
- **Other ways to lose the session sooner:** logout, "revoke this session" from the sessions list, token reuse
  detected (theft), user disabled.

## 6. Page load and `/admin` (the web side)

```mermaid
flowchart TD
    N[Browser opens /admin/...] --> P{"proxy.ts: access_token cookie exists?"}
    P -- yes --> SH["Admin shell renders, AuthProvider calls /api/v1/auth/me (5 min staleTime)"]
    P -- no --> RL["redirect to /login?next=/admin/..."]
    RL --> SG["SessionGate: fetchSession() -> /me"]
    SG --> M["/me gives 401, apiFetch silently POSTs /auth/refresh"]
    M -- ok --> BACK["new cookies, router.replace(next)"]
    M -- fails --> FORM[show the login form]
    SH --> ME{"/me ok?"}
    ME -- "401 even after a refresh" --> RL
    ME -- ok --> UI["pages render, RequirePermission hides what the user cannot do"]
```

- `proxy.ts` only checks that the **cookie exists**. It cannot verify it and cannot renew it (the refresh cookie is
  not sent outside `/api/v1/auth`). It is a convenience; **the API is the security boundary**.
- `RequirePermission` hides UI. The API's `authorize` is what actually refuses.

## 7. Where each check happens

| Check | Where | When | Failure |
|---|---|---|---|
| Cookie exists | `proxy.ts` | each `/admin` navigation | redirect to `/login` |
| JWT signature, expiry, issuer, alg | `verifyAccessToken` | **every** API request | 401 |
| Session still valid, user ACTIVE | `findActiveSessionWithUser` | **every** API request | 401 |
| Permission | `authorize(...)` | routes that need one | 403 |
| Refresh token (hash lookup, used, expired, reuse) | `authService.refresh` | only when the access token failed | 401 and cookies cleared |

## 8. The Node.js (Express) side in order

`requestId` -> `httpLogger` -> `securityHeaders` (helmet) -> `corsPolicy` -> `express.json` (100 kb) -> `cookieParser` ->
`routes` (`protect` -> `authorize` -> `validate` -> controller -> service -> repo -> Prisma) -> `notFoundHandler` -> `errorHandler`.

```mermaid
flowchart LR
    RQ[request] --> MW["requestId, logger, helmet, cors, json, cookieParser"]
    MW --> RT[route.auth.ts]
    RT --> PR[protect]
    PR --> CT[controller.auth.ts]
    CT --> SV[service.auth.ts]
    SV --> RP[repo.session.ts / repo.user.ts]
    RP --> DB[(PostgreSQL)]
    SV --> AU[service.audit.ts]
    CT --> CK[util.cookies.ts set or clear]
```

## Not in the code (checked)

- **No per-IP rate limiter** on login: only the per-account lock (5 failures, 15 minutes). The environment file and
  `CLAUDE.md` mention Redis for rate limits, but no limiter is wired into `app.ts`.
- **Server-side calls from Next.js** (for example the `revalidatePublicSite` Server Action) forward the caller's
  cookies but do not refresh; if the access token has expired they fail and the caller handles it.


## 9. Admin API example: `GET /api/v1/management/users`

```mermaid
sequenceDiagram
    autonumber
    participant UI as Users page (TanStack Query)
    participant F as apiFetch
    participant N as Next.js rewrite
    participant P as protect
    participant Z as authorize / validate
    participant D as PostgreSQL

    UI->>F: useQuery(["users", page, status, search])
    F->>N: GET /api/v1/management/users?page=1 (browser adds Cookie)
    N->>P: forwarded to Express
    P->>P: cookie? verify JWT (sig, alg, iss, exp)
    P->>D: session active, user ACTIVE, permissions
    alt access token expired
        P-->>F: 401
        F->>N: POST /api/v1/auth/refresh (refresh cookie)
        alt refresh ok
            N-->>F: 200 + new cookies
            F->>N: repeat the GET once
        else refresh expired or revoked
            N-->>F: 401 + cookies cleared
            F-->>UI: error (then /login on next navigation)
        end
    end
    P->>Z: req.auth
    Z->>Z: authorize("user.manage"), validate(query)
    Z->>D: findMany + count (one transaction)
    D-->>F: rows
    F-->>UI: 200 users + meta
```

### The layers a request passes (outside to inside)

```mermaid
flowchart TB
    A["1. Browser: cookie attached, UI hides what you cannot use"]
    B["2. Next.js: rewrite forward (proxy.ts only for /admin pages)"]
    C["3. Express base: requestId, helmet, cors, json, cookies"]
    D["4. protect: JWT valid + session active + user ACTIVE"]
    E["5. authorize: has user.manage"]
    F["6. validate: Zod on query, params, body"]
    G["7. controller, service, repo (Prisma)"]
    H["8. mapper: only safe fields"]
    A --> B --> C --> D --> E --> F --> G --> H
```

**In the browser**
1. `/admin/users` loads. `proxy.ts` only checks that the `access_token` cookie exists. `AuthProvider` has the user from `/auth/me`; `RequirePermission permission="user.manage"` shows or hides the page (UI only).
2. TanStack Query runs `useQuery(["users", page, status, search])`, which calls `apiFetch("/api/v1/management/users?page=1&limit=20...")`: a `GET` to the web app's own origin. The browser **adds the `Cookie: access_token=...` header by itself**.

**In the Next.js server**
3. The `/api/*` rewrite forwards the request (and its `Cookie` header) to Express. `proxy.ts` does not run for `/api`. No validation here.

**In Express**
4. `requestId`, `httpLogger`, `helmet`, `cors`, `express.json`, `cookieParser` (this puts the cookie in `req.cookies.access_token`).
5. The router chain reaches `userManagementRouter`, where `use("/api/v1/management/users", protect)` runs first.
6. **`protect` (authentication, who are you):**
   1. No `access_token` cookie: **401** "Authentication required".
   2. `verifyAccessToken`: signature with `ACCESS_TOKEN_SECRET`, algorithm pinned to HS256, issuer `prephub`, `exp`. Expired: **401 `TOKEN_EXPIRED`**. Any other problem: **401** "Invalid access token".
   3. **Database:** the session `sid` must exist, not be revoked, not be past its 7-day `expiresAt`, belong to `sub`, and the user must be `ACTIVE`. Otherwise **401** "Session is no longer valid".
   4. `req.auth` is filled with the user, role and **permissions read from the database**.
7. **`authorize("user.manage")` (authorization, may you):** permission missing: an `auth.forbidden` audit row and **403**. Even read-only user routes need it, because emails are personal data.
8. **`validate(ListUsersRequestSchema)`:** `page` 1 or more (default 1), `limit` 1 to 100 (default 20), `status` ACTIVE or DISABLED, `roleId` a UUID, `search` 1 to 100 characters, body and params must be empty. Failure: **422** with the issues.
9. `controller.list` calls `service.list`, which calls `repo.list`: one Prisma transaction with `findMany` (filters, order by `createdAt`, `skip` and `take`) and `count`.
10. `toUserManagement` maps each row to `id, email, name, status, role, lastLoginAt, activeSessions, createdAt`. The password hash is never returned.
11. **200** `{ success, data: { users }, meta: { page, limit, total, totalPages } }`. Reads are not written to the audit log.

**Back in the browser**
12. TanStack Query caches the result for 15 seconds and the table renders.

**When the access token has expired (step 6 fails)**
13. The API returns 401. `apiFetch` sees a 401 on a path that is not login, refresh or logout, so it calls `POST /api/v1/auth/refresh` once (shared by all parallel requests). The browser attaches the refresh cookie because the path matches.
14. The API rotates the refresh token and returns new cookies. `apiFetch` **repeats the same GET once**, steps 4 to 11 now pass, and TanStack Query only sees the final 200. The user notices nothing.

**When the refresh token has expired or was revoked (the refresh in step 13 fails)**
15. `/auth/refresh` returns 401 and **clears both cookies**. `refreshSession()` is false, so `apiFetch` does **not** retry and throws the 401.
16. The users query ends in error (4xx errors are not retried) and the page shows the error block. The cookies are now gone, so the next navigation to `/admin/...` is redirected by `proxy.ts` to `/login?next=...`. The Guard also sends the visitor to `/login` as soon as the session query reports no user (`router.replace`).
17. The login page's `SessionGate` tries `/auth/me`, then a refresh, which fails again, so the form is shown. After a correct login the user returns to `next`.

## 10. Login at code level: file and line for every step

Line numbers are from 2026-10-14; if a file changes, search for the function name instead.

**Browser (apps/web)**

| # | What happens | File:line |
|---|---|---|
| 1 | Login page reads `?next=` and checks it with `safeNext` | `src/app/(auth)/login/page.tsx:13` |
| 2 | `SessionGate` tries a silent renew first (`fetchSession`) | `src/components/auth/session-gate.tsx:17-32` |
| 3 | Form is wired to the Zod schema | `src/components/auth/login-form.tsx:28`, schema `src/lib/schemas.ts:9-12` |
| 4 | Submit runs only when the schema passes | `src/components/auth/login-form.tsx:30` |
| 5 | POST to the login endpoint | `src/components/auth/login-form.tsx:33` |
| 6 | `fetch` is built and sent (cookies attach by themselves) | `src/lib/api/client.ts:43-52` |
| 7 | A 401 on login is NOT refreshed (`NO_REFRESH_RETRY`) | `src/lib/api/client.ts:30-36, 53` |

**Next.js server**

| # | What happens | File:line |
|---|---|---|
| 8 | `/api/*` is forwarded to Express (no validation, `proxy.ts` not involved) | `apps/web/next.config.ts:39` |

**Express (apps/api/src)**

| # | What happens | File:line |
|---|---|---|
| 9 | Request id, then logger | `app.ts:17-18`, `middlewares/middleware.request-id.ts:8-12` |
| 10 | helmet, CORS, JSON body (100 kb), cookie parser | `app.ts:24-27`, `middlewares/middleware.security.ts:6, 13-18` |
| 11 | All routers mounted; auth router is second | `app.ts:29`, `routes/route.index.ts:20` |
| 12 | Route: validate, then controller | `routes/route.auth.ts:9` |
| 13 | Zod check: failure goes to a 422, success replaces `req.body` | `middlewares/middleware.validate.ts:24-38`, schema `dtos/dto.auth.ts:3-18` |
| 14 | Controller calls the service with the cleaned body and request context | `controllers/controller.auth.ts:26`, `utils/util.request-context.ts:9-13` |
| 15 | Find the user (with role and permissions) | `services/service.auth.ts:32`, `repos/repo.user.ts:4-8` |
| 16 | Unknown email: bcrypt against a dummy hash, then generic 401 | `service.auth.ts:45-48, 17-20, 34-43` |
| 17 | Account locked: audit and 429 | `service.auth.ts:50-59`, `errors/error.app.ts:60-64` |
| 18 | Compare the password | `service.auth.ts:61` |
| 19 | Disabled account: same generic 401 | `service.auth.ts:64` |
| 20 | Wrong password: count, lock at 5 for 15 minutes, 401 | `service.auth.ts:66-75, 13-14`, `repos/repo.user.ts:12-13` |
| 21 | Refresh token: 32 random bytes | `service.auth.ts:77`, `utils/util.tokens.ts:23` |
| 22 | Session and refresh-token hash in one transaction | `service.auth.ts:78-84`, `repos/repo.session.ts:15-34`, hash `utils/util.tokens.ts:26-27` |
| 23 | Audit row `auth.login` | `service.auth.ts:86-92`, `services/service.audit.ts:27-45` |
| 24 | Access token: JWT HS256, 15 min, issuer prephub | `service.auth.ts:96`, `utils/util.tokens.ts:15-20` |
| 25 | Cookies are set (flags, then access, then refresh) | `controllers/controller.auth.ts:27`, `utils/util.cookies.ts:8-12, 19-23, 24-28` |
| 26 | JSON body: only the safe user fields | `controller.auth.ts:28`, `mappers/mapper.auth.ts:5-11` |
| 27 | Any thrown error becomes JSON with a request id | `utils/util.async-handler.ts:16`, `middlewares/middleware.error.ts:35-40, 54-58`, `app.ts:33` |

**Back in the browser**

| # | What happens | File:line |
|---|---|---|
| 28 | Error responses are turned into an exception | `apps/web/src/lib/api/client.ts:57` |
| 29 | User cached, then navigate to `next` | `login-form.tsx:34-35` |
| 30 | 401 and 429 messages | `login-form.tsx:36-40` |
| 31 | Next navigation to `/admin`: cookie exists? | `apps/web/src/proxy.ts:15` |
| 32 | Admin shell loads the user from `/auth/me` | `apps/web/src/lib/auth/auth-context.tsx:22-34` |
| 33 | Server side of `/auth/me`: `protect` then `authenticate` | `routes/route.auth.ts:10`, `middlewares/middleware.auth.ts:13-25`, `services/service.auth.ts:108-131` |

## 11. RBAC: roles, permissions, and how to add them

**The idea in one sentence:** permissions are defined **in code**, roles are **rows in the database** that bundle permissions, a user has **one role**, and every route asks "does this user's role hold permission X?" (never "is this user an ADMIN?").

**The four pieces**
| Piece | Where it lives | File:line |
|---|---|---|
| **Permission** (a key such as `user.manage`) | A list in code, copied into the `Permission` table by the seed | `apps/api/src/config/permissions.ts:6-25`, `prisma/seed-essentials.ts:12-13`, model `prisma/schema.prisma` (`model Permission`) |
| **Role** (a named bundle, e.g. EDITOR) | `Role` table; `isSystem` marks built-in ones | `schema.prisma` (`model Role`), built-in definitions `permissions.ts:32-55` |
| **User to role** | `User.roleId` (one role per user) | `schema.prisma` (`model User`) |
| **Check** | `protect` then `authorize("key")` on the route | `middlewares/middleware.auth.ts:13-25, 32-54, 61-80` |

**How a request is checked (step by step)**
1. `protect` proves who you are (JWT plus database session) and loads `req.auth.permissions` **from the database** (`services/service.auth.ts:117-130`: user, role, role's permission keys). A role change therefore applies on the **next request**, not after the token expires.
2. `authorize("user.manage")` runs on the route (for example `routes/route.user.management.ts:20`). It compares the required keys with `req.auth.permissions` (`middleware.auth.ts:42`).
3. Missing: an `auth.forbidden` audit row (`middleware.auth.ts:44-50`) and **403**. Present: the request continues to `validate` and the controller.
4. `authorizeAny("a","b")` passes when the user holds **at least one** (`middleware.auth.ts:61-80`). The roles list uses it for `user.manage` or `role.manage` (`routes/route.role.management.ts:23-25`).
5. The admin UI repeats the check only to **hide** things: `NAV` items carry `permission` or `anyOf` (`apps/web/src/lib/admin/nav.ts:19-43`) and pages use `RequirePermission` (`users-page.tsx:35`). The API is the real guard.

**Built-in roles** (`permissions.ts:32-55`): ADMIN gets every key in the list; EDITOR gets content permissions only (no delete, no users, no settings); VIEWER gets `admin.access` and `user.view` (opens the console and sees the user list, changes nothing). The seed **only adds** permissions to built-in roles (`seed-essentials.ts:19-24`); built-in roles cannot be deleted or lose permissions (`services/service.role.ts:82-84, 105`).

**Safety rules (privilege escalation)**
- You can only **grant** permissions you hold yourself (`service.role.ts:30-36, 81`).
- You can only **assign** a role whose permissions you all hold (`service.user-admin.ts:34-42`).
- You cannot manage a user who has more permissions than you (`service.user-admin.ts:23-27`) or act on your own account (`29-31`).
- A role that still has users cannot be deleted (`service.role.ts:106-108`).
- Every change writes an audit row (`role.created`, `role.updated`, `role.deleted`).

**How to create a new ROLE (no code change, runtime)**
1. Sign in as a user with `role.manage` (ADMIN has it) and open **Admin > Roles**, or call the API.
2. `POST /api/v1/management/roles` with `{ "name": "USER_VIEWER", "description": "...", "permissionKeys": ["admin.access", "user.view"] }` (`routes/route.role.management.ts:28`).
3. Checks run: `protect`, `authorize("role.manage")`, Zod (`dtos/dto.role.management.ts:41-50`: name 3 to 30 characters of letters, digits and underscore, upper-cased; at least one key; keys look like `area.action`), then `assertKnownPermissions` (`service.role.ts:20-28`) and `assertCanGrant` (`service.role.ts:31-36`).
4. `repo.role.create` connects the keys (`repos/repo.role.ts:21-27`) and the audit row `role.created` is written (`service.role.ts:56-63`).
5. Assign it: **Admin > Users** (invite with that role, or change the role) which calls `POST` or `PATCH /api/v1/management/users` (`service.user-admin.ts:61`, `assertCanAssign`).

**How to create a new PERMISSION (needs a code change and a deploy)**
A permission is something the code can **enforce**, so it must exist in code first. Example: a person who may only **see** users, not change them.
1. **Add the key** in `apps/api/src/config/permissions.ts` (the list at lines 6-25): `"user.view": "View the user list",`. The key must match `^[a-z]+\.[a-z_]+$` (letters, one dot, letters).
2. **Use it on the routes** that should accept it, in `routes/route.user.management.ts`: change the read routes (lines 20 and 22) from `authorize("user.manage")` to `authorizeAny("user.manage", "user.view")`. Leave create, update, disable, enable and revoke on `authorize("user.manage")`.
3. **Run the seed** (`yarn db:seed` or the essentials seed): `seed-essentials.ts:12-13` upserts the new row into the `Permission` table. ADMIN receives it automatically because its list is `ALL_PERMISSIONS` (`permissions.ts:38`). Other roles do not get it until you add it.
4. **Create or edit a role** with the new key (the admin Roles screen reads the permission list from `GET /api/v1/management/permissions`, so `user.view` appears there by itself).
5. **Frontend:** `nav.ts:31` make Users `anyOf: ["user.manage", "user.view"]`; `users-page.tsx:35` use `anyOf` in `RequirePermission`; hide invite, role change and disable buttons unless `can("user.manage")`.
6. **Dependent calls:** the users page also loads the roles list (`users-page.tsx`), which accepts only `user.manage` or `role.manage`. A `user.view`-only person would get a 403 there. PrepHub does **not** widen the roles route (least privilege); the page simply skips that query unless `can("user.manage")`.
7. **Test:** log in as a `USER_VIEWER`: list works (200), `POST /management/users` returns 403 and writes `auth.forbidden` to the audit log.

**Order matters:** code and seed first (the key must exist), then the role, then the user. A role cannot contain a key the database does not know (`assertKnownPermissions` returns a 422).

**Common mistakes**
- Checking the role **name** in code instead of a permission.
- Adding a key to the role but never to the route (nothing enforces it).
- Forgetting the seed (the key is unknown, 422 on role save).
- Only hiding the button in the UI.
- Letting a role editor grant permissions they do not hold.

### Implemented in PrepHub (2026-10-14): `user.view`

Changed: `config/permissions.ts` (new key), `routes/route.user.management.ts` (list and get use `authorizeAny("user.manage", "user.view")`),
`web/src/lib/admin/nav.ts` (Users menu `anyOf`), `web/src/components/admin/people/users-page.tsx` (page `anyOf`; invite, role change,
disable and the Actions column only with `user.manage`; the roles query only with `user.manage`). Seed run: 19 permissions, ADMIN holds the new key.

Tested against the running API with a temporary role `TMP_USER_VIEWER` (`admin.access`, `user.view`) and a temporary user (both deleted afterwards):

| Call as the viewer | Result |
|---|---|
| `GET /management/users`, with `search`, and `GET /management/users/:id` | 200 |
| `POST /management/users`, `PATCH /:id`, `POST /:id/disable`, `POST /:id/revoke-sessions` | 403 (audit `auth.forbidden`, missing `user.manage`) |
| `GET /management/roles`, `POST /management/roles` | 403 |
| Same list call without a cookie | 401 |
| Role with an unknown key (`user.vieww`) | 422 "unknown permission(s)" |
| Admin (`user.manage`) lists users | 200 (unchanged) |

The page itself was type-checked but not clicked through in a browser.

### View and manage permissions for every module (2026-10-14)

Every module with something to change now has a `<module>.view` and a `<module>.manage` key:
`category`, `section`, `entry`, `tag`, `user`, `role`, `settings` (`audit` and `jobs` are read-only, so they only have `.view`; `import.run` is
not used by any route yet). The finer keys (`category.create`, `entry.publish`, ...) stay, so you can still give someone a small slice.

Two rules, written once in `expandPermissions` (`apps/api/src/config/permissions.ts`) and applied when a user is loaded
(`service.auth.ts` `authenticate`, `mapper.auth.ts`):

1. `<module>.manage` includes every other key of that module (view, create, edit, delete, publish).
2. Any change key of a module includes `<module>.view` (you cannot edit what you may not see).

Roles in the database keep only what was ticked; `/auth/me` and `req.auth.permissions` carry the expanded set, so route checks and UI
`can()` calls did not need to change for the write keys.

| Area | Read needs | Change needs |
|---|---|---|
| Categories, sections | `category.view`, `section.view` | `*.create`, `*.edit`, `*.delete` (or `*.manage`) |
| Entries | `entry.view` | `entry.create`, `entry.edit`, `entry.delete`, `entry.publish` (or `entry.manage`) |
| Tags | `tag.view` | `tag.manage` |
| Users | `user.view` | `user.manage` |
| Roles | `role.view` (or `user.manage`, to pick a role) | `role.manage` |
| Settings | `settings.view` | `settings.manage` |

**Behaviour change:** reading categories, sections, entries and tags used to need only `admin.access`. It now needs the matching `.view`
(or a change key of that module). `admin.access` only opens the console. Built-in EDITOR keeps working because its change keys imply the
views; a custom role that had only `admin.access` must be given the view keys it needs.

Tested (temporary roles and users, removed afterwards): `admin.access` only gets 403 on categories, entries and settings;
`category.manage` lists and creates categories (201) but gets 403 on sections and entries; `entry.view` lists entries (200),
cannot create (403); `settings.view` reads settings (200), cannot patch (403); `entry.edit` alone can list entries (view implied)
but not tags (403).

---

## 12. Log in with Google (OAuth 2.0 and OpenID Connect)

OAuth 2.0 **authorization code flow with PKCE**; OpenID Connect adds the **ID token** that says who logged in. Google only
proves identity. The session afterwards is the normal PrepHub one (same cookies, same RBAC, revocable).

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as PrepHub API (via /api on the web app)
    participant G as Google
    B->>A: GET /api/v1/auth/google?next=/admin
    A-->>B: 302 to Google + signed cookie google_login (state, nonce, verifier, next)
    B->>G: client_id, redirect_uri, scope, state, nonce, code_challenge
    G-->>B: sign in, then 302 to /api/v1/auth/google/callback?code&state
    B->>A: callback (cookie attached because SameSite=Lax)
    A->>A: cookie valid? state equal?
    A->>G: code + code_verifier + client_secret
    G-->>A: ID token
    A->>A: signature, iss, aud, exp, nonce, then find the user
    A-->>B: 302 to next + access_token and refresh_token cookies
```

| Value | Stops |
|---|---|
| `state` | A forged callback logging this browser into someone else's login (CSRF) |
| PKCE verifier | A stolen code being traded by someone else |
| `nonce` | An old ID token being replayed |
| `aud` check | A token issued to another app being accepted |
| `next` checked against `WEB_URL` | Open redirect |

**Which account** (`services/service.google-auth.ts`):

1. A user whose `googleSubject` equals the token's `sub`.
2. Otherwise the email must be verified **and** owned by Google (`@gmail.com` or a Workspace `hd`).
3. A user with that email, active and with no other Google account linked: save `sub` (`auth.google_linked`).
4. No user with that email: **sign up**. Create one with the `MEMBER` role (`auth.google_signup`).
5. Anything else is refused.

Anyone on the internet can get `MEMBER`, so it only holds `admin.access`, `category.view`, `section.view`, `entry.view`
and `tag.view`: the admin console with content (drafts included) and tags, read only. No users, roles, settings or audit
log, and no changes. The role service refuses to give it more. To trust a person, an Admin changes their role. A `MEMBER`
also counts as signed in, so they can read categories whose visibility is `AUTHENTICATED`. Because `admin.access` no
longer implies staff, the cache-purging Server Action (`app/actions.ts`) now requires a permission that changes something.

Password lockout does not block Google login (it protects against password guessing only); disabling a user blocks both.

Code: `route/controller/service.google-auth.ts`, `adapters/adapter.google.ts`; session creation is shared with password
login (`startSession` in `service.auth.ts`).

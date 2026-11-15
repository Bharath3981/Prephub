# JWT login example (Postgres users and sessions)

A small full-stack project to learn login with JWT. Both projects are TypeScript (strict mode).
The users and the sessions are **real**: they live in the PrepHub Postgres database (`prephub`), in the existing `"User"`,
`"Role"` and `"Session"` tables. The JWT itself is the next step; for now the session id travels in a header.

```
jwt-auth/
├── server/   Express + pg (port 5003), organised by layer; every file name starts with its layer prefix
│   └── src/
│       ├── server.ts            starts the server (checks the database, listens)
│       ├── app.ts               the Express app: the checks every request goes through, then the routes
│       ├── routes/              route.index.ts, route.login.ts, route.register.ts, route.account.ts, route.user.ts
│       ├── controllers/         controller.login.ts, controller.register.ts, controller.account.ts, controller.user.ts
│       ├── services/            service.login.ts, service.register.ts, service.account.ts, service.user.ts
│       ├── repos/               repo.client.ts (the pool), repo.user.ts, repo.session.ts
│       ├── dtos/                dto.common.ts, dto.login.ts, dto.register.ts, dto.account.ts, dto.user.ts
│       ├── mappers/             mapper.user.ts, mapper.login.ts, mapper.register.ts
│       ├── middlewares/         middleware.no-store.ts, .origin.ts, .content-type.ts, .body.ts, .validate.ts,
│       │                        .method-not-allowed.ts, .session.ts, .error.ts
│       ├── errors/              error.app.ts (AppError and its subclasses)
│       ├── utils/               util.input.ts, util.http.ts
│       └── config/              env.ts, env.schema.ts
└── client/   React + React Router (port 5177), proxies /api to the server
              src/main.tsx, App.tsx, api.ts, types.ts, auth/, components/, pages/
```

### The layers

| Layer | Job | Must not |
|---|---|---|
| Route | URL, HTTP method, which middleware and controller | contain logic |
| Controller | Read the request, call the service, send the answer (through a mapper) | contain business rules or SQL |
| Service | The rules (check the password, create a session). Takes plain values, throws an `AppError` | know about `req` or `res` |
| Repo | SQL. The only code that touches Postgres | contain rules |
| Mapper | Turns repo data into response data (the password hash is left behind here) | |
| Middleware | Code that runs before a route (session check) or turns errors into answers | |

### How the layers connect

Every file simply **imports what it uses**, so you can follow the code by following the imports:

```
app.ts  ->  routes  ->  controllers  ->  services  ->  repos (SQL) and utils
```

- `app.ts` imports `route.index.ts`, which imports the three route files.
- Each route file imports its controller (and the middlewares that guard the route).
- Each controller imports its service (and a mapper for the answer).
- Each service imports the repos (and the utils) it needs.

Routes are written one line each, with nothing hidden:

```ts
loginRouter.post("/login", validateBody(loginSchema), loginController.login);   // POST /api/auth/login
loginRouter.all("/login", methodNotAllowed(["POST"]));                           // any other method on /login: 405
```

Controllers and the session middleware are `async`, and Express does not catch errors from async functions, so each one
does `try { ... } catch (error) { next(error); }`. `next(error)` sends the error to `errorHandler` (`middleware.error.ts`),
which turns it into the HTTP answer. A normal (not async) middleware can simply `throw`.

## Run it

You need the Postgres container running (`tbn-postgres-1`) and `apps/api/.env`, which holds the `DATABASE_URL`.
The server loads that file directly (`--env-file=../../../api/.env`), so the password is not copied anywhere.

The server also needs its own secret, in a git-ignored `server/.env`. Create it once:

```bash
cd apps/NodeExamples/jwt-auth/server && cp .env.example .env
```

Then put a random value after `EXAMPLE_JWT_SECRET=` (generate one with `openssl rand -base64 48`). The server checks every setting at
start-up (see `src/config/env.schema.ts`) and refuses to start if the secret is missing or weak. All the settings of this
example start with `EXAMPLE_`, so they never clash with the PrepHub API's names (`PORT`, `ACCESS_TOKEN_SECRET`, ...) that
come in through `apps/api/.env`.

Two terminals:

```bash
cd apps/NodeExamples/jwt-auth/server && yarn install && yarn dev
```

```bash
cd apps/NodeExamples/jwt-auth/client && yarn install && yarn dev
```

Open http://localhost:5177 and log in with a PrepHub account (an `ACTIVE` user in the `"User"` table).

Check the types in either project with `yarn typecheck` (the client's `yarn build` runs it first). The server runs with `tsx`,
which executes the TypeScript directly, so there is no build step for it.

## Pages

| Route | Who can open it |
|---|---|
| `/` Home, `/home-one`, `/home-two` | Everybody (public) |
| `/login` | Everybody |
| `/register` | Everybody (creates a real VIEWER account, then goes to `/login` with the email filled in) |
| `/account` | Logged-in users only (the user's information and the session id) |
| `/users` | Logged-in users only (the users from the database) |

Opening `/account` or `/users` while logged out redirects to `/login`, and after login you go back to the page you wanted.

## REST API

| Method and path | What it does |
|---|---|
| `POST /api/auth/login` `{ email, password }` | **Real.** Finds the user, checks the bcrypt password, creates a `"Session"` row (valid 30 days), returns the user. Every failure gives the same `401`. It sets two httpOnly cookies: the access JWT (10 minutes) and a random refresh token (7 idle days; only its SHA-256 hash is stored in `"RefreshToken"`). The tokens are never in the body. |
| `POST /api/auth/refresh` (no body) | **Real.** Trades the refresh cookie (the browser sends it only to `/api/auth`) for a new access token AND a new refresh token. Each refresh token works once (`services/service.refresh.ts`): the old one gets `usedAt`. A used token that comes back means a copy exists, so the whole session is revoked. Any failure gives `401` and clears the cookies. Needs the CSRF token (see below). |
| `GET /api/auth/me` | **Real, private.** Who is logged in, according to the access cookie: `{ user, sessionId }`. The client asks this when the page loads. |
| `POST /api/auth/logout` (no body) | **Real, private.** Needs the CSRF token. Sets `revokedAt` on the session of the cookie and clears the cookies. |
| `GET /api/users` | **Real, private.** Lists the users (never the password hash). `middleware.session.ts` checks the access JWT from the cookie, then that its session is active (not revoked, not expired, user still `ACTIVE`), and updates `lastUsedAt`. |
| `POST /api/auth/forgot-password` | Dummy |
| `POST /api/auth/change-password` | Dummy (an example should not change real passwords) |

```bash
curl -X POST http://localhost:5003/api/auth/login -H "Content-Type: application/json" -d '{"email":"you@example.com","password":"..."}'
```

```bash
curl http://localhost:5003/api/users -H "Cookie: __Host-access_token=<the value from the Set-Cookie header of the login>"
```

## Registering a user: `POST /api/auth/register`

Body: `{ "name", "email", "password" }`. Public (nobody is logged in yet). It inserts a row into the PrepHub `"User"` table.

| Rule | Where |
|---|---|
| Name 1 to 100 characters; email valid, trimmed and lowercased; **password not empty (no minimum length), at most 72 bytes** (bcrypt ignores the rest), and not equal to the email or the name | `dtos/dto.register.ts` (zod), checked before the controller |
| Any other field, such as `role`, is refused (`400 "Unknown field."`): nobody picks their own role | `.strict()` on the schema |
| The password is hashed with bcrypt (cost 12); only the hash is stored | `services/service.register.ts` |
| The new user gets the role `VIEWER`, status `ACTIVE` | `services/service.register.ts`, `repos/repo.user.ts` |
| A duplicate email is refused by the database itself in one statement (`INSERT ... ON CONFLICT (email) DO NOTHING`), so two requests at the same moment cannot both succeed | `repos/repo.user.ts` `create` |

| Answer | When |
|---|---|
| `201` `{ "message": "Registered", "user": { id, name, email, role } }` | The user was created (no password, no hash in the answer) |
| `400` with a list of fields | A rule above was broken |
| `409` `"An account with this email already exists."` | The email is taken (this also tells a caller that the email is registered: a common trade-off) |
| `403`, `413`, `415`, `405` | The shared checks (see the next section) |

**Important:** the example writes to PrepHub's real `"User"` table, so a registered user is a real PrepHub account with the
`VIEWER` role that can also sign in to PrepHub. There is no rate limit yet, and bcrypt is slow on purpose, so keep this example
on your own machine. Remove a test user with `DELETE FROM "User" WHERE email = '...'` (its sessions are deleted with it).

## Checks and error codes

Every `/api` request goes through these checks in `app.ts`, in this order (the cheap header checks first, so a bad request is
refused before its body is read). The login route then validates the body with a zod schema (`dtos/dto.login.ts`).

| Order | Check | Where | Answer |
|---|---|---|---|
| 1 | Answers are never cached | `middleware.no-store.ts` | `Cache-Control: no-store` on every response |
| 2 | Origin: a changing request (POST, PUT, PATCH, DELETE) must come from an allowed origin, and not be marked cross-site by the browser | `middleware.origin.ts` | `403` |
| 3 | A request with a body must be `application/json` | `middleware.content-type.ts` | `415` |
| 4 | Body size (10 KB) and valid JSON | `middleware.body.ts` | `413`, `400` |
| 5 | The body has the right fields (login: `email`, `password`) | `middleware.validate.ts` with `loginSchema` | `400` with a list of fields |
| 6 | The credentials are right | `service.login.ts` | `401`, one message for every failure |

Other answers: `405` (a wrong method on a path that exists, with an `Allow` header), `404` (no such path), `500` (unexpected, with a
generic message; the details are only logged).

A validation answer looks like this, and never contains the value that was sent:

```json
{ "message": "Validation failed.", "errors": [ { "field": "email", "message": "Email is not valid." } ] }
```

The allowed origins come from `EXAMPLE_ALLOWED_ORIGINS` (default `http://localhost:5177`; see `.env.example`). The match is exact:
`http://127.0.0.1:5177` is a different origin from `http://localhost:5177`.

## How the flow works

1. **Login:** the server reads the user by email, compares the password with the stored bcrypt hash, and inserts a `"Session"` row.
   If the email is unknown it still runs a bcrypt compare against a dummy hash, so the timing does not reveal which emails exist.
2. **The browser keeps nothing it can read.** The tokens are httpOnly cookies. On page load the client asks `GET /api/auth/me` who is logged in (see `client/src/auth/AuthContext.tsx`); a reload therefore does not log you out.
3. **Private API calls** carry the cookies by themselves. The server checks the JWT, then looks the session up on every request, so ending a session takes effect at once.
4. **When the access token ends** (10 minutes), the client (`client/src/api.ts`) gets a `401`, calls `/api/auth/refresh` once (all calls that fail together share that one refresh), and repeats the call. If the refresh fails too, the user is logged out.
5. **Logout** sets `revokedAt` and clears the cookies. The row stays as a record. A request that still gets `401` after a refresh makes the client log out locally too.

## What this example does and does not touch

- It **reads** `"User"` and `"Role"`, and **writes only** `"Session"` (insert on login, `lastUsedAt` and `revokedAt` updates).
- It does **not** change `failedLoginCount`, `lockedUntil` or `lastLoginAt`. It does refuse a locked or disabled account.
  Because it does not count failures, this example has **no brute-force protection**: use it on your own machine only.
- Dates in these tables are `timestamp without time zone` holding UTC (Prisma's choice), so "is it in the future" is decided
  in SQL against `now() AT TIME ZONE 'UTC'`, not by comparing JavaScript dates.
- Test sessions you create are real rows in `prephub`. Delete them with `DELETE FROM "Session" WHERE id = '...'`.

## What comes next

- **Sign a JWT** that carries the session id, and send it in an httpOnly cookie, so the browser sends it by itself.
- A **verify middleware** that checks the JWT signature and expiry, then the session row.
- Short-lived access tokens with the `"RefreshToken"` table (rotation and reuse detection).
- Real **forgot password** and **change password** using `"PasswordResetToken"`.

## CSRF token

A website that is not ours can make a visitor's browser send a request to our API, and the browser adds our cookies by itself. Two layers already stop that: `SameSite=Strict` on the cookies and `middleware.origin.ts`. The CSRF token is a third one, and it covers `POST /api/auth/refresh` and `POST /api/auth/logout` (and any future private POST, PUT, PATCH or DELETE route should add `requireCsrf` too).

- Login and every refresh set a third cookie, `__Host-csrf_token`. It is **not** httpOnly: our page's JavaScript must read it.
- `client/src/api.ts` copies it into the `X-CSRF-Token` header on every call that changes something.
- `middlewares/middleware.csrf.ts` accepts the request only if the header equals the cookie **and** the token is one we signed (`createCsrfToken` and `isValidCsrfToken` in `service.token.ts`: `random.hmac`). Otherwise `403`.
- An evil page can neither read our cookie nor set our header, and cannot invent a signed token, even if it plants a cookie.
- Login and register are not covered: nobody is logged in yet, and the origin check guards them.


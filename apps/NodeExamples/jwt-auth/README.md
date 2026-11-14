# JWT login example (Postgres users and sessions)

A small full-stack project to learn login with JWT. Both projects are TypeScript (strict mode).
The users and the sessions are **real**: they live in the PrepHub Postgres database (`prephub`), in the existing `"User"`,
`"Role"` and `"Session"` tables. The JWT itself is the next step; for now the session id travels in a header.

```
jwt-auth/
├── server/   Express + pg (port 5003)
│             src/server.ts       routes
│             src/db.ts           the one connection pool
│             src/userRepo.ts     SQL on "User" and "Role"
│             src/sessionRepo.ts  SQL on "Session"
└── client/   React + React Router (port 5177), proxies /api to the server
              src/main.tsx, App.tsx, api.ts, types.ts, auth/, components/, pages/
```

## Run it

You need the Postgres container running (`tbn-postgres-1`) and `apps/api/.env`, which holds the `DATABASE_URL`.
The server loads that file directly (`--env-file=../../../api/.env`), so the password is not copied anywhere.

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
| `/account` | Logged-in users only (the user's information and the session id) |
| `/users` | Logged-in users only (the users from the database) |

Opening `/account` or `/users` while logged out redirects to `/login`, and after login you go back to the page you wanted.

## REST API

| Method and path | What it does |
|---|---|
| `POST /api/auth/login` `{ email, password }` | **Real.** Finds the user, checks the bcrypt password, creates a `"Session"` row (valid 7 days), returns the user and the `sessionId`. Every failure gives the same `401`. |
| `POST /api/auth/logout` `{ sessionId }` | **Real.** Sets `revokedAt` on that session row. |
| `GET /api/users` header `X-Session-Id` | **Real.** Lists the users (never the password hash). Needs an active session (not revoked, not expired, user still `ACTIVE`), and updates `lastUsedAt`. |
| `POST /api/auth/forgot-password` | Dummy |
| `POST /api/auth/change-password` | Dummy (an example should not change real passwords) |

```bash
curl -X POST http://localhost:5003/api/auth/login -H "Content-Type: application/json" -d '{"email":"you@example.com","password":"..."}'
```

```bash
curl http://localhost:5003/api/users -H "X-Session-Id: <the sessionId from the login>"
```

## How the flow works

1. **Login:** the server reads the user by email, compares the password with the stored bcrypt hash, and inserts a `"Session"` row.
   If the email is unknown it still runs a bcrypt compare against a dummy hash, so the timing does not reveal which emails exist.
2. **The browser keeps the user and `sessionId`** in `localStorage` (see `client/src/auth/AuthContext.tsx`) so a reload does not log you out.
3. **Private API calls** send `X-Session-Id`. The server looks the session up on every request, so ending a session takes effect at once.
4. **Logout** sets `revokedAt`. The row stays as a record. A request that gets `401` makes the client log out locally too.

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

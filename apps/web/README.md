# PrepHub web

The website and admin console for PrepHub. Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4.
It is an independent app: it only talks to the API over HTTP and keeps its own copy of the API types.

## Run it

```bash
# 1. the API must be running (from the repo root): yarn api:dev   (http://localhost:5001)
# 2. give the web app something to show (optional, idempotent):
cd apps/api && yarn db:seed:demo
# 3. the web app
cd apps/web
cp .env.example .env.local     # API_URL, SITE_URL
yarn install
yarn dev                       # http://localhost:3000
```

From the repo root: `yarn web:dev`. Checks: `yarn typecheck`, `yarn lint`, `yarn build`.

Sign in at `/login` with the admin from `apps/api/.env` (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

## How it is built

| Part | How |
|---|---|
| Public pages (`/`, `/[category]/...`, `/questions`, `/tags`, `/search`) | Server Components fetch the API on the server, cached for 60 s (ISR) and purged on demand by tag |
| Admin (`/admin/...`) | Client components with TanStack Query; the menu comes from the user's permissions |
| Talking to the API | Same-origin proxy: `/api/*` is rewritten to `API_URL` (no CORS, first-party httpOnly cookies) |
| Server fetches | `src/lib/api/server.ts` (cached, `server-only`) |
| Browser fetches | `src/lib/api/client.ts` (silent token refresh, one refresh at a time) |
| Route protection | `src/middleware.ts` guards `/admin`; the API is the real authority |
| After an admin saves | a Server Action (`src/app/actions.ts`) purges the cached public pages |

Folders: `src/app` (routes), `src/components/{ui,public,admin,auth}`, `src/lib` (api, auth, admin helpers), `src/hooks`.

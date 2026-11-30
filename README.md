# PrepHub

An interview-preparation knowledge hub, built step by step as a learning project. All pages are data
(headless-CMS style): content lives in PostgreSQL as **Category → Section → Entry**, is served by a public
read-only **Delivery API**, edited through an authenticated **Management API**, and shown by a **Next.js**
website with an admin console.

- **API** (`apps/api`): Express 4, TypeScript (strict, ES modules), Prisma 6, PostgreSQL, JWT in httpOnly cookies, Swagger.
- **Web** (`apps/web`): Next.js 15 (App Router), React 19, Tailwind CSS 4, TanStack Query.
- The two apps are **independent** (own `package.json` and `yarn.lock`, nothing shared). Use **yarn**, not npm.

The repository ships with **demo content**: 13 topics (JavaScript, TypeScript, Node.js, React, Next.js, REST APIs, JWT & Authentication,
Databases, Caching/Redis/Rate Limits, AWS/Queues/Cron, Docker & Environment Configs, Project and Scenario Questions, Coding
Round and Machine Coding), each with interview questions and, for most, an ordered course (about 610 entries, 371 tags). It is created by a seed script, so a fresh database ends up with
exactly the same data as the original.

---

## Run it locally (with all the data)

### 1. Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | 22.x (developed on 22.13.1) | `node -v` |
| Yarn (classic) | 1.22 | `yarn -v` |
| PostgreSQL | 15 or newer, running on `localhost:5432` | `psql --version` |
| Git | any | `git --version` |

Redis and Docker are **not** needed to run the app right now.

> macOS: port 5000 is used by AirPlay, which is why the API uses **5001**.

### 2. Get the code

```bash
git clone https://github.com/Bharath3981/Prephub.git
cd Prephub
```

(The code is on the `main` branch.)

### 3. Create the database user (the database itself is created for you)

Use your own PostgreSQL server. Create a dedicated user that is allowed to create databases (change the password):

```bash
psql -U postgres -h localhost
```

```sql
CREATE USER prephub WITH PASSWORD 'choose-a-password' CREATEDB;
\q
```

`yarn db:deploy` (step 5) creates the database named in `DATABASE_URL` if it does not exist. If you prefer to create it yourself
(or the user cannot have `CREATEDB`), run `CREATE DATABASE prephub OWNER prephub;` here instead.

No local PostgreSQL? Start one in Docker instead:

```bash
docker run -d --name prephub-postgres -e POSTGRES_USER=prephub -e POSTGRES_PASSWORD=choose-a-password \
  -e POSTGRES_DB=prephub -p 5432:5432 postgres:16
```

### 4. Configure the API

```bash
cd apps/api
cp .env.example .env
```

Edit `apps/api/.env`:

| Variable | What to put |
|---|---|
| `DATABASE_URL` | `postgresql://prephub:choose-a-password@localhost:5432/prephub` |
| `ACCESS_TOKEN_SECRET` | a random string of 32+ characters: run `openssl rand -hex 32` |
| `SEED_ADMIN_EMAIL` | the email of the first admin (default `admin@prephub.local`) |
| `SEED_ADMIN_PASSWORD` | the first admin's password, **at least 12 characters**, your choice |
| `CORS_ORIGINS`, `WEB_URL` | the web address, `http://localhost:3000` by default |
| `PORT` | `5001` (default) |

The seed admin password is read **only** by the seed script; `.env` is git-ignored, never commit it.

### 5. Install, migrate and load the data

Still in `apps/api`:

```bash
yarn install
yarn db:generate      # generate the Prisma client
yarn db:deploy        # create the database if missing, then create all tables (migrations)
yarn db:import        # load ALL the data from apps/api/prisma/data (plus roles and the first admin)
```

(`yarn db:setup` runs `db:deploy` and `db:import` together.)

`yarn db:import` loads the saved snapshot in `apps/api/prisma/data/` (13 topics, 28 sections, 666 entries, 371 tags, site
settings) **and** the essentials a database needs before anyone can log in: the permissions, the ADMIN and EDITOR roles,
and the first admin account from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. So **migrate + import is all you need**; there
is no separate seed step. It is **safe to run again** (rows are matched by slug and updated, never duplicated) and never
touches other users, sessions or the audit log. You should see `{ categories: 13, sections: 28, entries: 666, tags: 371, settings: 0 }`.

> `yarn db:seed:demo` is an alternative that rebuilds the **starter content from code** (`prisma/seed-content/*.ts`). It resets
> the entries it defines to their original text, so do not run it after you have edited content in the console.

If Yarn complains about the Node engine version, add `--ignore-engines` to the install command.

### 6. Configure the web app

```bash
cd ../web
cp .env.example .env.local
yarn install
```

`apps/web/.env.local` needs only two values (defaults work if you kept the ports):

```
API_URL=http://localhost:5001      # where the API runs (the web app proxies /api/* to it)
SITE_URL=http://localhost:3000     # the public address of the site
```

### 7. Start both apps

Open **two terminals** in the repository root.

```bash
yarn api:dev      # terminal 1: API on http://localhost:5001
```

```bash
yarn web:dev      # terminal 2: website on http://localhost:3000
```

(They are shortcuts for `yarn --cwd apps/api dev` and `yarn --cwd apps/web dev`.)

### 8. Open it

| What | Address |
|---|---|
| Website | http://localhost:3000 |
| Interview questions (filter by topic, difficulty, tag) | http://localhost:3000/questions |
| Admin console login | http://localhost:3000/login |
| API health check | http://localhost:5001/health |
| API documentation (Swagger) | http://localhost:5001/api-docs |

Log in with the **`SEED_ADMIN_EMAIL`** and **`SEED_ADMIN_PASSWORD`** from `apps/api/.env`, then use **/admin** to
manage content, tags, users, roles, settings, the audit log and background jobs.

---

## Everyday commands

From the repository root:

| Command | What it does |
|---|---|
| `yarn api:dev` | Start the API with auto-reload |
| `yarn web:dev` | Start the website with hot reload |
| `yarn web:test` | Web tests (Jest + React Testing Library) |
| `yarn api:test` | API tests; they use their own database, `<your database>_test`, which they create and empty ([docs/TEST-PLAN.md](docs/TEST-PLAN.md)) |

In `apps/api`:

| Command | What it does |
|---|---|
| `yarn db:setup` | New machine in one command: `db:deploy` then `db:import` |
| `yarn db:deploy` | Create the database if missing, then apply the migrations (new machine or server) |
| `yarn db:migrate -- --name <what-changed>` | Create and apply a new migration while developing |
| `yarn db:seed` | Only the essentials: permissions, roles, first admin (already included in `db:import`) |
| `yarn db:seed:demo` | Starter content built from code (`prisma/seed-content`) |
| `yarn db:export` | Save the database content to `prisma/data/*.json` (commit these files) |
| `yarn db:import` | Load the saved content plus the essentials (`--prune` also deletes content that is not in the files) |
| `yarn db:studio` | Browse the database in the browser (Prisma Studio) |
| `yarn db:status` | Show which migrations are applied |
| `yarn typecheck` | TypeScript check |

In `apps/web`: `yarn typecheck`, `yarn lint`, `yarn build` (production build), `yarn start` (run the build).

### Start again from an empty database

This **deletes all data** in the `prephub` database:

```bash
cd apps/api
yarn prisma migrate reset --force --skip-seed
yarn db:import
```

---

## Good to know

- **Forgot-password emails** are not really sent in development: the email provider writes the link to the
  **API terminal**. To also show the link on the **web page** with a copy icon, set `SHOW_RESET_LINK=true` in
  `apps/api/.env` and restart the API. Local development only: anyone who knows an email could reset that password,
  so the API refuses to start with it when `NODE_ENV=production`.
- **Invite links** are shown on screen: after **Admin > Users > Invite user > Create user**, a window shows the one-use link
  (valid 72 hours) with a copy icon, so you can send it yourself.
- **Different ports?** If the web app runs on another port (for example 3001), update `CORS_ORIGINS` and `WEB_URL` in
  `apps/api/.env` and `SITE_URL` in `apps/web/.env.local`, then restart both apps.
- **New route folder not found** in `next dev`? Restart `yarn web:dev`; the route table can be stale after adding folders.
- **Changed content in the admin console** appears on the public site within seconds (the site purges its cache on save);
  otherwise public pages refresh every 60 seconds.
- **Admin user created from the console** gets an invite link (shown on screen, see above) and chooses their own password.

## Log in with Google (optional)

Anyone with a Gmail or Google Workspace address can log in with Google. A new person gets an account with the `MEMBER`
role: they can open the admin console and **view** content (drafts included) and tags, but cannot change anything or see
users or the audit log. An Admin can change their role, or disable the user to block them.

1. In [Google Cloud Console](https://console.cloud.google.com/) open **APIs & Services > Credentials** and create (or reuse)
   an **OAuth client ID** of type **Web application**.
2. Add this **Authorized redirect URI**: `http://localhost:3000/api/v1/auth/google/callback` (your `WEB_URL` plus the path).
3. While the consent screen is in **Testing**, add your Google address as a test user.
4. Put the two values in `apps/api/.env` and restart the API:

   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```

5. Press **Continue with Google** on the login page. To edit content, give your Google address a staff role
   (**Admin > Users**). Open the site as `localhost`, not `127.0.0.1`, so the cookies match the redirect URI.

The first Google login links an existing user to their Google account. Refused logins show a
short message; the exact reason is in **Admin > Audit log** (`auth.google_login_failed`).
How it works: [docs/AUTH-FLOW.md](docs/AUTH-FLOW.md#12-log-in-with-google-oauth-20-and-openid-connect).

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `EADDRINUSE` / port already in use | Another process uses 5001 or 3000: stop it, or change `PORT` (API) / run `yarn web:dev -p 3001` (and update the variables above) |
| `password authentication failed` / cannot connect | Check `DATABASE_URL` (user, password, port, database name) and that PostgreSQL is running |
| `Invalid environment` on API start | A required variable in `apps/api/.env` is missing or too short (the message names it; `ACCESS_TOKEN_SECRET` needs 32+ characters, the seed password 12+) |
| Website shows "Something went wrong" | The API is not running or not reachable at `API_URL`: start `yarn api:dev` and check http://localhost:5001/health |
| Empty site, no topics | The content was not loaded: run `yarn db:import` in `apps/api` |
| `Database ... does not exist` | `yarn db:deploy` creates it (the user needs `CREATEDB`); otherwise create it by hand. Names with capitals need quotes in psql/DBeaver: `"MyDb"` |
| `The tables do not exist yet` on import | Run `yarn db:deploy` first |
| API still shows old data after changing `DATABASE_URL` | Restart `yarn api:dev`: it does not reload when `.env` changes |
| Cannot log in | Run `yarn db:import` (it creates the admin) and use the email and password from `apps/api/.env` |
| Prisma client errors after pulling changes | Run `yarn db:generate` and `yarn db:deploy` in `apps/api` |
| Stale pages or missing chunk 404s in dev | Stop the web server, delete `apps/web/.next`, start it again |

## Project layout

```
apps/
  api/    Express API: src/{routes,controllers,services,repos,dtos,mappers,middlewares}, prisma/ (schema, migrations, seeds)
  web/    Next.js app: src/app (routes), src/components, src/lib
labs/     Next.js navigation and rendering labs (next-lab, next-classic): runnable, independent apps for learning
docs/     DESIGN.md (architecture), API.md (endpoints), PROGRESS.md (what is done and what is next), interview-questions.md
```

The saved content snapshot is in `apps/api/prisma/data/` (one JSON file per topic, plus tags and settings). The starter
content code is in `apps/api/prisma/seed-content/` (one file per topic).

### Keeping the data in git

After you add or change content in the admin console, save it to files and commit them:

```bash
cd apps/api
yarn db:export        # rewrites prisma/data/*.json (identical files if nothing changed)
git add prisma/data && git commit -m "Update content snapshot"
```

What is saved: categories, sections, entries (with tags and related links), tags and site settings. What is **not**
saved on purpose: users and password hashes, sessions and tokens, and the audit log (runtime data and secrets).

## More documentation

- [docs/DESIGN.md](docs/DESIGN.md): architecture and decisions
- [docs/API.md](docs/API.md): the endpoint plan
- [docs/PROGRESS.md](docs/PROGRESS.md): what is built, what is deferred, known gaps
- `/api-docs` on the running API: interactive Swagger UI

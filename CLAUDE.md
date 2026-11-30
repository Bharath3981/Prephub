# PrepHub

Interview-prep knowledge hub, built step by step as a learning project. Headless-CMS
style: all pages are data. Full design: [docs/DESIGN.md](docs/DESIGN.md).
What is done and what is left: [docs/PROGRESS.md](docs/PROGRESS.md) (keep it updated).

## Working mode

The owner is learning while building. For each step: explain the concept briefly, build
it in small runnable pieces, then ask a few interview questions on it. Prefer clarity over
cleverness; apply a design pattern only where it solves a real problem. See the
`prephub-teaching-mode` skill.

## Stack and conventions

- `apps/api` (Express + TypeScript) and `apps/web` (Next.js App Router + TypeScript) are
  **independent apps with their own `package.json` and `yarn.lock`**; no workspaces and no
  shared packages (the web app is deployed separately and keeps its own API types). Use
  `yarn`, never npm.
- 100% TypeScript, strict mode. ES module syntax (`import`/`export`), never `require`.
- API code is organised by layer with prefixed file names: `routes/route.x.ts`,
  `controllers/controller.x.ts`, `services/service.x.ts`, `repos/repo.x.ts`,
  `dtos/dto.x.ts`, `mappers/mapper.x.ts`, `middlewares/middleware.x.ts`. Request/response
  types are Zod schemas with `z.infer` in `dtos/`. Never return Prisma entities from
  controllers. Every endpoint is documented in Swagger (`/api-docs`, generated from the Zod
  DTOs; groups Public, Auth, Admin). See the `prephub-api-module` and `prephub-dto` skills.
- Web app (`apps/web`): Next.js 15 App Router. Public pages = Server Components with ISR; admin = client
  components with TanStack Query; `/api/*` is proxied to the API (same origin). See the `prephub-web` skill.
  Run: `yarn api:dev` then `yarn web:dev`; demo content: `yarn --cwd apps/api db:seed:demo`.
- Tests: `yarn web:test` and `yarn api:test` (see `docs/TEST-PLAN.md`). Change admin code together with its test; a new
  management route also goes in `apps/api/test/permissions.test.ts`. API tests wipe `<database>_test` only.
- PostgreSQL via Prisma; Redis for cache/rate limits; JWT in httpOnly cookies.
- No Docker until the Docker phase; run Postgres/Redis locally.

## Decisions

- Content model: Category → Section → Entry, all stored in the database. Entry kinds:
  `concept`, `question`, `example`.
- Two APIs, built later: Delivery (public, read-only, published content) and Management
  (authenticated CRUD, audited). They use different DTOs.
- RBAC checks permissions, never role names. Permissions are defined in code; roles and
  role→permission mapping are in the database. Roles: Guest (no account), Member, Viewer, Editor, Admin.
- Staff accounts are created by an Admin. "Log in with Google" signs up unknown users as `MEMBER`, a built-in role
  anyone can get: view permissions on content only, never people data, audit log or changes. No learner features yet.
- Audit log is append-only and written asynchronously through a queue.

## Local environment

- Postgres is the server on `localhost:5432` (shared with other projects, runs in Docker
  container `tbn-postgres-1`). PrepHub has its own database `prephub` and user `prephub`
  (`DATABASE_URL` in `apps/api/.env`). Prisma 6.19.3 (pinned); migrations in
  `apps/api/prisma/migrations`; scripts: `yarn db:migrate`, `db:deploy`, `db:studio`.
- Port 5000 is taken by macOS AirPlay; use 5001 for the API.
- Node is 22.13.1; some packages want >=22.15 (Yarn errors on engine mismatch), so pin
  versions that work or add `--install.ignore-engines true` in a `.yarnrc`.
- Search uses a Postgres GENERATED tsvector column (`Entry.searchVector`) with a GIN index. Its
  expression is mirrored in `schema.prisma` via `@default(dbgenerated(...))` (copied from
  `prisma db pull --print`), otherwise every `migrate dev` wants to drop the "default".
  Never run `prisma migrate dev` twice in a row inside a script: it can wait for a migration name.
- Admin safety rules (Phase 6): never hand out or edit permissions you do not hold; no acting on yourself or on
  someone with more permissions; built-in roles only gain permissions; changes that could remove the last
  user manager run under a Postgres advisory lock (`pg_advisory_xact_lock`). The seed only ADDS permissions
  to built-in roles. Never `prisma migrate dev` without `--name` and `< /dev/null` in scripts.
- Pin `typescript` and `@types/node` to exact versions; newer minors have broken builds
  in a past project.

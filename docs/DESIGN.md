# PrepHub — Design

A data-driven interview-prep knowledge hub, built as a headless-CMS-style system.
Categories, sections and entries are **content in the database**, not code. Adding a new
page (for example "Artificial Intelligence") is done from the admin console, with no
deploy.

## 1. Content model (three levels, all data)

| Level | Meaning | Examples |
|---|---|---|
| **Category** | A main page, one per technology | JavaScript, React, Docker, AWS |
| **Section** | A tab inside a category; its `kind` decides the layout | Concepts, Interview Questions, Real-world Examples |
| **Entry** | One piece of content: Markdown, tags, difficulty, order | "What is a closure?" |

- Entry `kind` (fixed, small set): `concept`, `question`, `example`. A kind has its own
  Zod schema for kind-specific metadata and its own React renderer (a registry maps
  `kind` → schema + renderer, so adding a kind is one registry entry).
- Every level has `status` (`draft` | `published`), a stored `order`, and a unique `slug`.
- Tags are cross-cutting (`event-loop`, `caching`) and link entries across categories.
- Entries can link to each other (a question links to its concept).
- Keep to three levels; split long content into more entries.
- Reserved slugs that a category can never take: `admin`, `login`, `api`, `search`,
  `questions`, `tags`, `forgot-password`, `reset-password`.

### Category access

Each category has `visibility`: `public` | `authenticated` | `roles` (with a list of
allowed roles) | `draft`. The Delivery API enforces this on every request.

## 2. Two APIs: Management and Delivery

(Implemented later; the DTOs are defined when each is built.)

| | **Delivery API** | **Management API** |
|---|---|---|
| Purpose | Read published content for the public site | Create/edit/delete content, users, roles, settings |
| Base path | `/api/v1/delivery` | `/api/v1/management` (+ `/api/v1/auth`) |
| Auth | None for public content (respects category visibility) | Required; permission-checked |
| Content | Published only | Includes drafts |
| Methods | `GET` only | Full CRUD |
| DTOs | Slim, render-ready delivery DTOs | Full management DTOs (include status, audit info) |
| Caching | Redis cache + Next.js ISR; on-demand revalidation on change | No caching of writes |
| Rate limit | Per IP, generous | Per user/IP, stricter |
| Audit | Not audited (read-only) | Every write audited |

Delivery and Management return **different DTOs for the same entity** (never return
Prisma models directly; they would leak fields such as password hashes and draft state).

## 3. API code layout and TypeScript types (DTOs, requests, responses)

The API is 100% TypeScript. **There is no shared package between API and web**: the web
app is deployed separately and keeps its own types for the API responses it consumes
(copied or generated later, e.g. from an OpenAPI spec).

`apps/api/src` is organised **by layer**, one folder per layer, and every file name starts
with the layer prefix:

```
src/
  routes/        route.<name>.ts        URL -> middleware chain -> controller
  controllers/   controller.<name>.ts   HTTP in/out only
  services/      service.<name>.ts      business rules, domain events
  repos/         repo.<name>.ts         only code that touches Prisma
  dtos/          dto.<name>.ts          Zod schemas + inferred request/response types
  mappers/       mapper.<name>.ts       entity -> response DTO
  middlewares/   middleware.<name>.ts   auth, validate, rate limit, errors
  adapters/      adapter.<name>.ts      queue and email behind interfaces (Strategy/Adapter)
  jobs/          job.<name>.ts          background job handlers (the worker side)
  errors/        error.<name>.ts        AppError and its subclasses
  utils/         util.<name>.ts         small helpers (asyncHandler)
  types/         *.d.ts                 type augmentations (Express Request.id)
  openapi/       openapi.<name>.ts      Swagger registration per feature
  config/        env.ts, permissions.ts, reserved-slugs.ts, entry-kinds.ts (kind registry)                 validated environment
  app.ts  server.ts
```

Examples: `route.category.ts`, `controller.category.ts`, `service.category.ts`,
`repo.category.ts`, `dto.category.ts`, `mapper.category.ts`. `route.index.ts` registers
every route file.

Type rules:
- **Zod schemas are the source of truth**; types come from `z.infer`.
- Requests are split into `params`, `query` and `body`, each validated separately.
- Response envelope (all endpoints): success `{ success: true, data, meta? }`, error
  `{ success: false, error: { code, message, details?, requestId } }` (see `dto.common.ts`).
- Management and Delivery use different DTOs, named with a suffix:
  `dto.category.management.ts` and `dto.category.delivery.ts`.
- Mappers convert repository entities to response DTOs; controllers never return raw
  Prisma entities.
- **Response DTOs are Zod schemas too** (with the type from `z.infer`), so Swagger can
  describe them. The OpenAPI document is generated from the same schemas
  (`@asteasolutions/zod-to-openapi`); see `src/openapi/` and `docs/API.md`.
- Handlers are typed so `req.body` and `res.json` are checked by the compiler. No `any`.
- Naming: `<Action><Entity>Request`, `<Entity>Response`, `<Entity>ListResponse`,
  `<Entity>Entity` (repo layer).

## 4. Roles and permissions (RBAC)

Check **permissions**, never role names (`can('entry.edit')`, not `role === 'admin'`).

| Layer | Stored where | Example |
|---|---|---|
| Permissions (what the code can enforce) | Defined in code, seeded into DB | `category.create`, `entry.edit`, `user.manage`, `role.manage`, `audit.view` |
| Roles (bundles of permissions) | Database | Editor, Admin |
| Category access | Field on each category | `public`, `authenticated`, `roles`, `draft` |

Each user has exactly one role in v1 (`User.roleId`; a many-to-many `UserRole` can replace it
later if needed). Starting roles: **Guest** (no account, public read-only), **Editor** (create/edit content,
imports), **Admin** (everything an Editor can, plus users, roles, settings, audit, jobs).
Staff accounts are created by an Admin. Anyone can also sign up with Google; that creates a **Member** (read-only view of content
and tags in the admin console). There are no learner features yet.

Safeguards: only Admins hold `role.manage`/`user.manage`; an Editor can never grant
themselves a role; the last Admin cannot be deleted or disabled; built-in roles cannot be
deleted or stripped of permissions; Markdown is sanitized before rendering (XSS); reserved
slugs are blocked; every change to users/roles/pages/settings is audited.

Staged delivery: v1 seeds the tables and checks permissions in code. The role/permission editor API
is built (Phase 6); per-category access editing (the `ROLES` visibility) is still to do.

## 5. Screens

Public layout: header (logo, Topics, Search, theme, Login) + content + footer.
Staff layout: header (logo, ⌘K search, notifications, theme, user menu) + collapsible
sidebar generated from a permission-filtered config (and from the categories table).

### Public (Delivery API, SEO-friendly, ISR)
- `/` — home: hero, featured category cards, search
- `/[category]` — category home with its sections as tabs
- `/[category]/[section]` — entry list, filter by tag/difficulty
- `/[category]/[section]/[entry]` — entry detail
- `/questions` — every interview question across categories, with filters
- `/tags/[tag]`, `/search?q=`, `/about`, `/privacy`, `/terms`

### Auth
- `/login`, `/forgot-password`, `/reset-password?token=` (no public registration)

### Staff (Management API)
- `/admin/categories` — create/edit/reorder pages, visibility and access
- `/admin/content` — sections and entries (Markdown editor, draft/publish)
- `/admin/imports` — upload Markdown/JSON; job status and errors
- `/admin/users` — create staff, assign roles, disable
- `/admin/roles` — roles and permissions (v2)
- `/admin/settings` — site settings
- `/admin/audit` — audit log viewer
- `/admin/jobs` — queue and worker health

## 6. Authentication plan

- bcrypt password hashing; Zod validation at the edge.
- Access token (JWT, ~15 min) + refresh token (~7 days) in httpOnly, secure, SameSite
  cookies (never localStorage).
- Refresh-token rotation; hash stored server side; reuse of an old token revokes the
  session.
- Logout deletes the session so the token stops working immediately.
- API: `protect` then `authorize(permission)` middleware. Next.js `middleware.ts` handles
  redirects; the API remains the real authority.
- Redis-backed rate limits on login; lockout after repeated failures; generic errors;
  single-use short-lived reset tokens.
- Sessions table (device, IP, last used) so sessions can be listed and revoked.

## 7. Audit log (append-only)

Fields: `id, createdAt, actorId, actorRole, action, entityType, entityId, before, after,
ip, userAgent, requestId, outcome`.

- Logged: all Management API writes and auth events (login, failed login, reset, revoke).
- Written asynchronously: services emit a domain event, a listener enqueues it, a worker
  persists it. An audit failure never breaks the user action.
- Admins view it at `/admin/audit` (filter by user, action, date, entity).
- The app's DB user has insert + select only on this table.

## 8. Design patterns (only where they solve a real problem)

Backend: layered (controller → service → repository), Repository, Dependency Injection,
Factory (module wiring), Strategy (queue driver BullMQ/SQS, email provider, cache store),
Adapter (SQS/SES/S3 behind our interfaces), Chain of Responsibility (middleware),
Observer/event emitter (audit, cache invalidation, revalidation), Command (queue jobs),
Singleton (Prisma/Redis/logger), Unit of Work (transactions), Decorator (cache/retry),
Template method (base worker), DTO + Mapper, typed `AppError`.

Frontend: feature-based folders, container/presentational, custom hooks, Provider
(context), compound components, route guards, registry (`kind` → renderer), data-driven
UI (menus/forms from config), TanStack Query for caching and optimistic updates.

## 9. Interview concepts covered

JavaScript/TypeScript (ES modules, async, generics), Node.js (event loop, streams, errors),
REST, JWT, RBAC, Prisma + PostgreSQL, Redis caching and rate limiting, cron, SQS + workers
(imports, emails, audit writes, revalidation), Next.js (SSR/SSG/ISR, Server vs Client
Components, dynamic routes, middleware, on-demand revalidation), React, Docker, AWS,
environment configs.

## 10. Build order

0. Foundation: project layout, TypeScript, config, errors
1. Database + Prisma (content model, RBAC tables, audit-log table)
2. Auth (sessions, permissions) + audit events
3. Management API (categories, sections, entries) — then Delivery API
4. Next.js public pages (dynamic routes) on the Delivery API
5. Admin console on the Management API
6. Caching, rate limits, revalidation
7. Cron + queue workers (imports, emails, audit)
8. Docker, then AWS

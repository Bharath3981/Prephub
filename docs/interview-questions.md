# Interview questions (collected while building PrepHub)

Questions asked at the end of each build step, with short model answers. Later these
become seed content for the app (JavaScript / Node.js categories).

Format: **Q** the question, **A** a short answer you could say in an interview.

---

## Step 0 (before 0.1): Setup concepts

**Q1. What is the difference between `import` and `require`, and when is each resolved?**
A. `require` is CommonJS: it runs synchronously at the point it is called, so it can sit
anywhere in the code. `import` is the ES module standard: imports are declared statically
at the top and resolved before the code runs, which enables tree-shaking and top-level
`await`.

**Q2. What does `"type": "module"` do?**
A. It tells Node to treat `.js` files in that package as ES modules, so `import`/`export`
work. Without it, Node treats `.js` files as CommonJS.

**Q3. Why can't you use `__dirname` in an ES module, and what replaces it?**
A. `__dirname` is a CommonJS wrapper variable that ES modules don't get. Use
`import.meta.url` (for example `fileURLToPath(import.meta.url)` and `path.dirname`), or
`import.meta.dirname` on newer Node versions.

**Q4. Why isn't a TypeScript type enough to validate an incoming request body?**
A. Types exist only at compile time and disappear at runtime, so they can't check what a
client actually sends. A runtime validator such as Zod checks the real data.

**Q5. What does `z.infer` give you, and why is it better than writing the interface by hand?**
A. It derives the TypeScript type from the Zod schema, so there is one definition for both
runtime validation and compile-time types, and they can never drift apart.

**Q6. Why return a response DTO instead of the database row?**
A. A raw row can leak fields such as password hashes, draft state or internal ids, and ties
the API shape to the database. A DTO exposes only what the client should see, and a mapper
keeps the two decoupled.

---

## Step 0.1: Project foundation

**Q1. Why do TypeScript ES-module imports end in `.js`, even though the source is `.ts`?**
A. Node runs the compiled JavaScript and needs exact file names in ES modules. TypeScript
doesn't rewrite import paths, so I write the `.js` path that will exist at runtime.

**Q2. Why does `createApp()` return the app instead of calling `listen` itself?**
A. Separating building the app from starting it means tests can use the app without
opening a port, and the same app can be started in different ways.

**Q3. What happens if a required environment variable is missing, and why validate at startup?**
A. I validate config once at startup so a missing variable stops the app immediately with a
clear message, instead of failing later inside a request. It also gives typed values in one
place.

**Q4. Why separate routes, controllers, services and repos?**
A. Each layer has a single responsibility, so I can change the database or the web
framework without touching the business rules, reuse services from workers, and test them
in isolation.

**Q5. In `controller.health.ts` the response is typed `Response<ApiSuccess<HealthResponse>>`.
What does the compiler catch if you change the shape?**
A. It reports a type error at compile time if the object passed to `res.json` doesn't match
`ApiSuccess<HealthResponse>`, so the handler can't drift from the agreed response shape.

---

## Step 0.2: Error handling

**Q1. What is the difference between operational and programmer errors, and why show one
kind of message to the client but not the other?**
A. Operational errors are expected situations like bad input or a missing record, so I
return a specific status and message. Programmer errors are bugs, so I log the details and
return a generic 500 to avoid leaking internals.

**Q2. Why do we need `asyncHandler` in Express 4?**
A. Express 4 doesn't handle rejected promises from async handlers, so the error is lost and
the request hangs. The wrapper catches the rejection and passes it to `next` so the global
error handler responds.

**Q3. How does Express know a function is an error handler, and why must it be registered last?**
A. An error handler has four parameters `(err, req, res, next)`, and that's how Express
identifies it. It must be registered last because Express only forwards errors to error
handlers defined after the point where the error happened.

**Q4. Why shut the process down on `uncaughtException` instead of carrying on?**
A. After an uncaught exception the process is in an unknown state and may corrupt data, so
I log it, finish in-flight requests, exit, and let a supervisor restart a clean process.

---

## Step 0.3: Request validation

**Q1. TypeScript already types `req.body`, so why also validate with Zod?**
A. TypeScript types disappear at runtime and can't check data coming from a client. Zod
validates the actual request, and `z.infer` gives me the matching type so the handler can
trust it.

**Q2. Query strings arrive as text. How does the schema handle `?page=2`?**
A. Query values are always strings, so the schema converts them with `z.coerce` and
validates the result. Without that, I'd get string concatenation and wrong comparisons
instead of numbers. (Trap: `z.coerce.boolean()` turns `"false"` into `true`.)

**Q3. What attack does `.strict()` prevent?**
A. Mass assignment, where a client adds fields like `role: admin` that get written to the
database. I reject unknown keys and only use fields I explicitly allow.

**Q4. Why is validation a middleware and not a check in each handler?**
A. A middleware removes repeated checks, gives one consistent error format, keeps handlers
focused on the logic with already-validated typed input, and fits the pipeline of auth,
permission, validation and controller (chain of responsibility).

---

## Step 0.4: Logging and security basics

**Q1. Why log structured JSON with a request id instead of `console.log` text? What would
you search for in a production incident?**
A. Structured JSON logs can be filtered and aggregated by field, and a request id ties
together every log line for one request, so I can trace a single user's failure end to end.
In an incident I'd search by `requestId`, filter `level=error` or status 5xx, and check
`responseTime` for slow endpoints.

**Q2. Why do we redact the `authorization` and `cookie` headers in logs?**
A. Those headers contain credentials. If they're logged, anyone with log access could
replay a token and impersonate the user, so logs must never contain secrets.

**Q3. What problem does CORS solve, and why an allowlist instead of `*`? Does CORS stop
`curl` or another server from calling the API?**
A. CORS lets a browser page read responses from another origin only when the API allows it.
I allowlist my web app instead of using `*` (which also can't be combined with cookies),
but it's browser-enforced only, so it doesn't replace authentication: curl and other
servers can still call the API.

**Q4. Name two things the security headers protect against, and why limit the JSON body size?**
A. Helmet's headers protect against things like MIME sniffing (`nosniff`), clickjacking
(`X-Frame-Options`) and XSS impact (`Content-Security-Policy`). The body limit stops huge
payloads from exhausting memory or blocking the event loop, and returns 413.

---

## Step 1.1: Prisma and the database

**Q1. What are the three parts of Prisma (schema, migrations, client), and what does each do?**
A. The schema describes the tables and relations. Migrations are versioned SQL files
generated from schema changes, so every environment reaches the same structure. The client
is a generated, typed query library, so a misspelled field fails at compile time.

**Q2. What is the difference between `prisma migrate dev` and `prisma migrate deploy`?**
A. `migrate dev` is for development: it creates a new migration from schema changes, applies
it, may reset the database on drift and regenerates the client. `migrate deploy` only applies
existing migrations, never creates or resets anything, so it is safe in CI and production.

**Q3. Why create the Prisma client once (a singleton) instead of per request?**
A. Each client holds its own connection pool. Creating one per request would open new
connections every time and quickly exhaust the database's connection limit.

**Q4. What is the difference between a liveness check (`/health`) and a readiness check
(`/health/ready`)?**
A. Liveness says the process is running; if it fails the orchestrator restarts it. Readiness
says the instance can actually serve traffic (the database is reachable); if it fails the load
balancer stops sending requests but does not restart it. Checking the database in liveness
could cause restart loops during a database outage.

**Q5. Why does only the repo layer import Prisma?**
A. It keeps database access in one place, so services hold business rules and are easy to
test with a fake repo, and swapping or changing the ORM only touches the repos.

---

## Step 1.2: Content model (relations)

**Q1. Section has `categoryId`. What is that column called, and what does
`onDelete: Cascade` do?**
A. It is a foreign key pointing at the parent row's primary key. With `onDelete: Cascade`,
deleting a category automatically deletes its sections (and their entries), so no orphan rows
are left behind.

**Q2. Why is the unique constraint on Section `[categoryId, slug]` and not on `slug` alone?**
A. A slug only needs to be unique within its parent. A compound unique lets "javascript/
interview-questions" and "react/interview-questions" coexist, while two sections in the same
category cannot share a slug.

**Q3. How does a database model a many-to-many relation like Entry and Tag?**
A. With a join table holding pairs of foreign keys (one row per entry-tag link). Prisma can
create it implicitly (`_EntryToTag`) or you can model it explicitly when the link needs its
own columns, such as a created date or an order.

**Q4. Entry stores a copy of the section's `kind`. Why, and what is the cost?**
A. It is denormalisation: "all questions across categories" can filter on one indexed column
without joining Section. The cost is that the copy must be kept equal to section.kind, which
the service layer enforces.

**Q5. Why add `@@index([kind, status])` and `@@index([sectionId, order])`?**
A. Indexes are chosen from the queries you run: the first serves the cross-category question
list filtered by kind and published status, the second serves "entries of a section in order".
Indexes speed up reads but slow writes and use space, so we only add the ones with a query.

---

## Step 1.3: Users, roles, permissions and sessions

**Q1. Why check permissions in code instead of role names?**
A. Roles change (an admin can create or rename them) while permissions are what the code
actually enforces. `can('entry.edit')` keeps working when roles are reshuffled; hardcoding
`role === 'admin'` breaks the moment a new role needs the same ability.

**Q2. Why store refresh tokens (and reset tokens) as hashes?**
A. If the database leaks, plain tokens would let attackers log in as users. Storing a SHA-256
hash means the leaked rows are useless; the real token only lives in the user's cookie. A fast
hash is fine because the tokens are long random values, unlike passwords.

**Q3. Explain refresh-token rotation and reuse detection.**
A. Every refresh issues a new refresh token and marks the old one used. If a used token is
presented again, either the user or an attacker holds a stolen copy, so we revoke the whole
session and force a new login.

**Q4. `User.roleId` uses `onDelete: Restrict` but `Session.userId` uses `Cascade`. Why?**
A. A role in use must not vanish and leave users without permissions, so deleting it is
refused until users are moved. Sessions are meaningless without their user, so they are
deleted with the user.

**Q5. How do you protect against brute-force logins?**
A. Count failed attempts per account (`failedLoginCount`), lock the account for a period
(`lockedUntil`), rate limit the login endpoint by IP, and return a generic error so attackers
can't tell whether the email exists.

---

## Step 1.4: Audit log and seed

**Q1. Why does `AuditLog.actorId` have no foreign key to User?**
A. Audit history must outlive users. A foreign key would either block deleting a user or
cascade away their history. A plain column plus a snapshot of email and role keeps the record
intact and meaningful after the user is gone.

**Q2. How do you make an audit log append-only, and why enforce it in the database?**
A. A trigger (or revoked privileges) rejects UPDATE and DELETE. Enforcing it in the database
means a bug, a careless script or a compromised admin account in the app cannot rewrite
history; application-level rules alone can be bypassed.

**Q3. What does it mean for a seed script to be idempotent, and how did we achieve it?**
A. Running it many times gives the same result as running it once. We use upserts for
permissions and roles, and create the admin only if the email does not exist yet.

**Q4. Why does the seed read the admin password from an environment variable instead of
hardcoding a default?**
A. A default password in the repo is public and gets forgotten in production, which is a
classic breach. Reading it from the environment keeps secrets out of version control, and the
seed enforces a minimum length.

**Q5. Why are permissions defined in code while roles live in the database?**
A. Only code can enforce a permission, so the list of permissions must match what the code
checks and changes with deploys. Which permissions a role bundles is an administrative
decision that should change at runtime without a deploy.

**Q6. Why bcrypt with a cost factor for passwords?**
A. Bcrypt is deliberately slow and salted, so a leaked hash is expensive to brute-force and
identical passwords produce different hashes. The cost factor (12 here) can be raised as
hardware gets faster.

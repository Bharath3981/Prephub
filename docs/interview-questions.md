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

---

## Step 2.1: Login with JWT and cookies

**Q1. Why two tokens (access and refresh) instead of one long-lived token?**
A. The access token is sent with every request, so it is exposed more often; keeping it
short-lived (15 minutes) limits the damage if it leaks. The refresh token is long-lived but only
sent to the auth endpoints and is stored hashed server side, so it can be revoked and rotated.

**Q2. What is in a JWT, and why must you not put secrets in it?**
A. Three base64url parts: header, payload and signature. The signature proves the server issued
it and the payload was not changed, but the payload is only encoded, not encrypted, so anyone
can read it. Only put ids and non-sensitive claims (user id, session id, role).

**Q3. Why store tokens in httpOnly cookies instead of localStorage?**
A. JavaScript cannot read an httpOnly cookie, so an XSS bug cannot steal the tokens. localStorage
is readable by any script on the page. Cookies need CSRF care, handled with `SameSite` (and CSRF
tokens where needed). `Secure` limits them to HTTPS in production.

**Q4. Why return the same error for an unknown email and a wrong password, and compare against
a dummy hash when the email does not exist?**
A. Different messages or response times let an attacker discover which emails have accounts
(user enumeration). A generic message plus doing the same bcrypt work in both cases makes the
two cases indistinguishable.

**Q5. How does the lockout work, and what is its downside?**
A. Five wrong passwords lock the account for 15 minutes, which makes online guessing impractical.
The downside is that an attacker can deliberately lock a real user out (denial of service), so
the lock is short and should be paired with per-IP rate limiting.

**Q6. Why is the refresh cookie restricted to `Path=/api/v1/auth`?**
A. The browser only sends it to the auth endpoints, not on every API call, which reduces how
often the long-lived credential is exposed.

---

## Step 2.2: protect, authorize and /auth/me

**Q1. What is the difference between 401 and 403, and which middleware produces each?**
A. 401 means "I don't know who you are" (missing, invalid or expired credentials); `protect`
produces it. 403 means "I know who you are, but you may not do this"; `authorize` produces it.

**Q2. A JWT is already signed, so why does `protect` also check the session in the database?**
A. A JWT can't be revoked: it is valid until it expires. Checking the session means logout, a
revoked session or a disabled user takes effect immediately instead of up to 15 minutes later.
The cost is one query per request, which can be cached (for example in Redis) with a short TTL.

**Q3. What is the "alg: none" attack and how do you prevent it?**
A. An attacker edits the token header to say no signature is needed, hoping the library accepts
it. Prevent it by pinning the allowed algorithms when verifying (`algorithms: ["HS256"]`) so any
other algorithm is rejected.

**Q4. Why does the API return a distinct `TOKEN_EXPIRED` code for an expired access token?**
A. The client can tell "expired, call refresh and retry" apart from "invalid, send the user to
login". Without it, every 401 looks the same.

**Q5. Why does `authorize` take permission keys and not role names, and how do typos get caught?**
A. Permissions are what the code enforces; roles are editable bundles. The keys are typed from
the permission list, so `authorize("entry.eidt")` fails to compile.

**Q6. Why audit a 403?**
A. Repeated forbidden attempts can show a compromised or curious account probing for access, so
they are security events worth recording with who, what and where.

---

## Step 2.3: Refresh rotation, logout and sessions

**Q1. If the access token is stolen, why can't the attacker keep going after 15 minutes?**
A. Renewing needs the refresh token, a different secret that is httpOnly, only sent to the
auth endpoints and rotated. The attacker only has the access token, so after it expires they are
locked out. The damage window is minutes instead of the session's lifetime.

**Q2. How does the browser send the refresh token if JavaScript cannot read it?**
A. The cookie is attached automatically by the browser to matching requests. The frontend just
calls `POST /auth/refresh` with `credentials: "include"` (or `withCredentials`), and the cookie's
`Path` makes the browser send it only to `/api/v1/auth/*`.

**Q3. What is refresh-token reuse detection, and what does the server do when it fires?**
A. Each refresh burns the old token. If a burned token is presented again, two parties hold the
same token, so the server revokes the whole session (and logs an audit event), forcing a fresh
login with the password.

**Q4. Two tabs refresh at the same instant with the same token. How do we avoid a double
rotation, and why the 10 second grace window?**
A. Burning the token is an atomic compare-and-set (`UPDATE ... WHERE usedAt IS NULL`), so exactly
one request wins. The loser is rejected, but if the token was used within a few seconds it is
treated as a harmless race and the session is not revoked; later reuse is treated as theft.

**Q5. Why must logout revoke the session on the server, not just delete the cookies?**
A. Deleting cookies only affects that browser. A stolen copy of the tokens would keep working.
Revoking the session makes every token for it invalid immediately.

**Q6. Why can a user only revoke their own sessions, and what status do we return for someone
else's session id?**
A. Otherwise one user could log others out (broken access control / IDOR). The lookup includes
the user id, and a miss returns 404, so ids of other users' sessions are not revealed.

---

## Step 2.4: Password reset, change password and the first queue

**Q1. Why does "forgot password" return the same response for an email that exists and one that
doesn't?**
A. Different answers let an attacker discover which emails have accounts (enumeration). The
endpoint always answers the same generic message, and the work happens in a background job so
response time doesn't reveal anything either.

**Q2. How should a password-reset token be designed?**
A. Long random value, stored only as a hash, single-use, short-lived (30 minutes), and only one
live token per user. Reuse, expiry and unknown tokens all give the same error.

**Q3. What must happen to existing sessions after a password reset, and why?**
A. They must all be revoked. If the account was compromised, the attacker's sessions would
otherwise survive the reset. A change-password keeps only the current session.

**Q4. Why send the email from a queue and worker instead of inside the request?**
A. Sending is slow and can fail, so doing it in the request makes the response slow and
timing-dependent (leaking whether the email exists), and a failure would break the request. A
queue returns immediately and the worker retries with backoff, moving permanent failures to a
dead-letter queue.

**Q5. What are the limits of our in-memory queue, and what replaces it?**
A. Jobs are lost if the process dies, there is no separate worker process, and it can't scale
across instances. A durable queue such as SQS or BullMQ (Redis) fixes this; only the adapter
changes because callers depend on the `JobQueue` interface.

**Q6. Why cap passwords at 72 bytes, and why return 400 instead of 401 for a wrong current
password?**
A. bcrypt ignores everything after 72 bytes, so longer passwords would be silently truncated; we
reject them. A 401 would make the web app think the access token is bad and try to refresh,
while the session is fine.

---

## Step 3.1: Management API for categories (CRUD)

**Q1. Why PATCH for editing and not PUT?**
A. PUT replaces the whole resource, so the client must send every field and omitted fields are
reset. PATCH changes only the fields sent. A category edit usually touches one or two fields, so
PATCH is safer and smaller. (Both are idempotent when applied with the same body.)

**Q2. A duplicate slug returns 409. Why 409 and not 400 or 422, and why not rely on a
"check then insert" in code?**
A. 409 Conflict means the request is valid but clashes with the current state. A check-then-insert
races: two requests can pass the check and both insert. The unique constraint in the database is
the real guard; the repo translates its error (P2002) into the 409.

**Q3. Why does deleting a category with sections return 409 unless `?cascade=true`?**
A. The schema cascades deletes to sections and entries, so one call could wipe a lot of content.
Requiring an explicit flag turns an accident into a deliberate action, and the audit log records
how many sections were removed.

**Q4. Why validate rules like "published needs visibility != DRAFT" in the service, on the result
of applying the patch?**
A. It depends on several fields, and on a PATCH the other fields come from the database, not from
the request. Checking only the incoming body would let a patch create an invalid combination.
Zod handles the shape; the service handles business rules.

**Q5. How do offset pagination and the `meta` block work, and what is a weakness of offset
pagination?**
A. `skip = (page - 1) * limit`, `take = limit`, plus a count for `totalPages`. Weakness: on big or
changing tables it gets slow (the database still walks the skipped rows) and rows can shift between
pages; cursor (keyset) pagination avoids both.

**Q6. Why store only the changed fields as before/after in the audit log?**
A. It shows exactly what changed, keeps rows small, and avoids copying sensitive or irrelevant
fields. Full snapshots are only used for create and delete.

---

## Step 3.2: Management API for sections (nested resources)

**Q1. Why are sections listed and created under `/categories/{categoryId}/sections` but edited
under `/sections/{id}`?**
A. Listing and creating depend on the parent (the category), so the parent id belongs in the URL.
Once a section exists, its own id identifies it uniquely, so `/sections/{id}` is shorter and
avoids repeating a parent that could be wrong. The parent in a nested URL must be checked (404 if
it does not exist).

**Q2. Why is the section slug unique per category and not globally, and how is that enforced?**
A. URLs are category plus section, so "javascript/concepts" and "react/concepts" must both be
possible. A compound unique constraint on `(categoryId, slug)` enforces it in the database, and the
repo turns the violation into a 409.

**Q3. Why can't a section's `kind` change once it has entries?**
A. Each entry keeps a denormalised copy of its section's kind. Changing the section's kind would
leave the copies wrong. The service enforces the invariant the database cannot, and allows the
change while the section is empty.

**Q4. When reordering sections, why must the id list be exactly that category's sections?**
A. Positions are the index in the list. A missing id would leave a gap or a duplicate position, and
an id from another category would modify data outside the URL's scope (a broken access control
risk). The service checks both and returns 422.

**Q5. Why does `protect` skip the lookup if `req.auth` is already set?**
A. Both routers mount `protect` on overlapping URL prefixes, so it can run twice for one request.
Skipping when authentication already happened avoids a second database query and is safe because
only our middleware ever sets `req.auth`.

**Q6. The section list is not paginated while the category list is. Is that a good choice?**
A. It is a deliberate trade-off: a category has a small, bounded number of sections that the
admin UI shows together, and they are ordered. Unbounded collections (categories, entries) need
pagination so one request cannot return an arbitrarily large response.

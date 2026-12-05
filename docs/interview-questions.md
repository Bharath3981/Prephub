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

---

## Step 3.3: Entries, tags, Markdown and publishing

**Q1. What is stored XSS, and how do you safely render Markdown written by editors?**
A. Stored XSS is a malicious script saved in the database that runs in every visitor's browser.
Markdown allows raw HTML, so converting it is not enough: the HTML goes through a sanitizer with an
allowlist (only known tags, attributes and URL schemes), so `<script>`, event handlers and
`javascript:` links are removed. Allowlists beat blocklists because you cannot list every attack.

**Q2. Why return a summary DTO in lists and a detail DTO for one entry?**
A. Lists would otherwise carry every Markdown body (up to 50 KB each), wasting bandwidth and
database reads. The list query omits the big columns, and the detail endpoint returns everything.

**Q3. Why can't a client set `kind` or `status` on an entry, and what happens if it tries?**
A. `kind` is copied from the section so the denormalised copy stays consistent, and `status` only
changes through publish and unpublish, which need their own permission and are audited. The
schema is `.strict()`, so extra fields get a 422 instead of being silently ignored.

**Q4. How does the kind registry work, and why validate `meta` in the service?**
A. A map from kind to Zod schema (`ENTRY_META_SCHEMAS`). The entry's kind comes from its section,
not the request body, so Zod can't know which schema applies; the service looks it up and parses.
Adding a kind is one registry entry.

**Q5. Why are publish and unpublish idempotent, and why keep the first `publishedAt`?**
A. Repeating a request (a retry, a double click) should not fail or change state. Keeping the first
publication date preserves "when did this first go live" even after an unpublish and republish.

**Q6. On update, tags are cleared and re-added in a transaction. Why replace the whole set
instead of adding and removing individually?**
A. The client sends the desired final list, which is simple and idempotent. Doing the clear and the
re-add in one transaction means a failure can't leave the entry with no tags.

**Q7. Why store a body length in the audit log instead of the body?**
A. Bodies are large and change often, which would bloat the log, and may contain content that
shouldn't be duplicated. The length plus the changed fields shows that and what changed.

---

## Step 3.4: Tag management (merge, prune, counting)

**Q1. Why does merging two tags run in a single transaction?**
A. A merge has several steps: link every entry of the source tag to the target, then delete the
source. If it failed halfway, entries could lose a tag or both tags could be half-changed.
A transaction makes it all-or-nothing, so a failure leaves both tags untouched.

**Q2. An entry already has both the source and the target tag when they are merged. Why is that
not a problem?**
A. The link between an entry and a tag is a row in the join table. Connecting a link that already
exists changes nothing, so the entry ends with the target tag once, never a duplicate.

**Q3. How do you list tags with how many entries use each, and sort by that count?**
A. Count the related rows with an aggregate (`_count` over the relation in Prisma, `COUNT` with a
join in SQL), and order by that count. Filtering for unused tags uses `entries: { none: {} }`
(`NOT EXISTS` in SQL). The database does the counting, not application code.

**Q4. Tag names and slugs are both unique. Why is the slug derived from the name instead of being
sent by the client, and what happens on rename?**
A. A derived slug can never disagree with its name and is always valid. Renaming recomputes it; if
the new slug belongs to another tag the database rejects it (409), which is the cue to merge.

**Q5. Why does deleting a used tag need `?force=true`, and why offer a merge as the alternative?**
A. Deleting silently removes the tag from every entry that uses it, which loses information. The
flag makes that deliberate. A merge keeps the information by moving entries to a better tag.

**Q6. What does the VIEWER role in the test show about permission-based access control?**
A. A new role made only of data (the `admin.access` permission) could open the admin console but
got a 403 on create. No code changed, because routes check permissions, not role names.

---

## Step 4.1: Delivery API (public, read-only)

**Q1. Why are the Management and Delivery APIs separate, with different DTOs?**
A. They serve different audiences and have different rules: Management needs authentication,
permissions, drafts and audit; Delivery is public, read-only, shows published content only, and
can be cached aggressively. Separate DTOs mean a public response can never accidentally include
drafts, internal ids or audit fields, and each API can evolve and scale on its own.

**Q2. Why does a draft or restricted category return 404 and not 403?**
A. A 403 confirms the resource exists but is off limits, which leaks information (for example
unreleased content). Returning the same 404 as for a missing resource reveals nothing.

**Q3. How do you guarantee every public query only returns visible content?**
A. The visibility rule (published, and a visibility that allows the viewer) lives in one place and
every query starts from it. Because content is nested, the rule is applied through the relations:
an entry is visible only if its section and its category are. Related entries and counts use the
same filters, so nothing leaks through a link or a number.

**Q4. What is optional authentication, and how does it differ from `protect`?**
A. `optionalAuth` uses a valid token to widen what is shown but treats a missing, expired or invalid
token as a guest, so public pages never fail with 401. `protect` requires a valid token and
answers 401 otherwise.

**Q5. Explain Cache-Control, Vary and ETag for these endpoints.**
A. For guests the response is `public, max-age=60`: browsers and CDNs may reuse it for a minute.
`Vary: Cookie` tells caches the response depends on the cookie. Logged-in responses are
`private, no-store` so a shared cache never serves a logged-in view to a guest. The ETag lets the
client revalidate, and an unchanged resource returns 304 Not Modified with no body.

**Q6. Why is `bodyHtml` produced and sanitized on the server rather than sending Markdown?**
A. The sanitizer runs in one trusted place, so a client cannot forget it or render it unsafely, and
every client gets the same safe output. The cost is CPU per request, which caching or storing the
rendered HTML can remove later.

---

## Step 4.2: Questions, public tags and full-text search

**Q1. Why is `LIKE '%word%'` a poor way to implement search, and what does Postgres full-text
search give you?**
A. A leading wildcard cannot use an ordinary index, so every row is scanned, and it has no
ranking, no understanding of word forms and no phrase or exclusion syntax. Full-text search
converts text to a `tsvector` of normalised words (lowercased, stop words dropped, stemmed), uses
a GIN index to find matches fast, ranks results by weight and frequency, and can produce highlighted
snippets.

**Q2. What is stemming, and how did we see it work?**
A. Reducing words to a common root so different forms match: "closure" and "closures" both become
`closur`, and "running" matches "run" and "runs". Searching for the singular found entries that
only contained the plural.

**Q3. How do weights A, B and C affect the ranking?**
A. Each part of the document is tagged with a weight when the vector is built: title A, summary B,
body C. The ranking function counts a match in a heavier part for more, so an entry with the word
in its title ranks above one that only mentions it in the body.

**Q4. What is a GENERATED column, and why use one for the search vector?**
A. A column whose value Postgres computes from other columns and keeps up to date. The search
vector can never be stale, no application code has to maintain it, and edits to title, summary or
body are searchable immediately (we saw that in the test).

**Q5. How is user-typed search text kept safe?**
A. Two ways. The text is a bound parameter, never concatenated into SQL, so it cannot inject SQL.
And `websearch_to_tsquery` parses any input (quotes, OR, minus, punctuation) without ever raising a
syntax error. The result snippet is HTML-escaped before the highlight markers become `<mark>`.

**Q6. Why does search find ids first and then filter them through the visibility rule, instead of
repeating the visibility conditions in the SQL?**
A. A duplicated rule would eventually drift apart from the original and leak drafts. Finding
candidates with SQL and filtering them through the one Prisma visibility filter keeps a single
source of truth. The trade-off is that candidates are capped, so totals are approximate for very
broad queries.

**Q7. Why must a tag count only visible entries, and why is the sorting done in code?**
A. A count (or an ordering by a count) that includes hidden entries leaks how many drafts exist.
Prisma can only order by the total relation count, which includes hidden rows, so the visible counts
are computed and sorted in the application. That is fine for hundreds of tags; for many thousands a
SQL aggregate would be used.

---

## Step 6.1: User management

**Q1. Why does an admin never choose a new user's password, and how does the invitation work?**
A. The admin would know the password, and passwords sent around by people end up in chat and email.
The account is created with a random password nobody knows, and an emailed single-use, expiring
link (the same machinery as password reset) lets the new user choose their own.

**Q2. What is privilege escalation, and how do the rules stop it?**
A. Gaining permissions you were not given. Someone who can manage users could make themselves admin
by assigning the admin role. The rule is that you can only assign a role, or act on a user, whose
permissions are all ones you hold yourself.

**Q3. Why can't you disable yourself or change your own role?**
A. It prevents accidental lock-out and self-promotion. The ban is on the action against your own
account, while renaming yourself or logging yourself out everywhere is fine.

**Q4. Disabling a user also ends their sessions. Why does it take effect immediately, even though
a JWT is valid for 15 minutes?**
A. `protect` checks the session in the database on every request, and disabling revokes all of the
user's sessions in the same transaction as the status change. The JWT alone would keep working
until it expires; the session check is what makes revocation immediate.

**Q5. What race does the "last user manager" guard handle, and how does the advisory lock fix it?**
A. Two managers disabling each other at the same moment both see "another manager exists" and both
commit, leaving none. `pg_advisory_xact_lock` makes those transactions queue: the second one runs
after the first committed, sees zero managers left, and is rolled back. In the test, exactly one of
two simultaneous disables succeeded.

**Q6. Why can users only be disabled, not deleted?**
A. History (the audit log, content authorship) points at users. Disabling keeps the record and
makes the account unusable, and it is reversible.

---

## Step 6.2: Roles and permissions editor

**Q1. Why are permissions defined in code but roles editable in the database?**
A. Only code can enforce a permission, so the list changes with deployments and is seeded into a
table. Which permissions a role bundles is an administrative decision that should change without a
deploy. A role is just data, and routes check permissions, never role names.

**Q2. How can a role edit take effect on a logged-in user's very next request?**
A. Permissions are loaded from the database on every request (with the session check), not stored
in the token. In the test a user lost and regained `tag.manage` with no re-login.

**Q3. Why can built-in roles only gain permissions, and why does the seed use `connect` and not `set`?**
A. Built-in roles are the baseline the system and its documentation rely on (ADMIN must keep every
permission). `set` would overwrite an admin's extensions each time the seed runs, so the seed only
adds missing permissions.

**Q4. Why can `user.manage` OR `role.manage` read the role list, and how is that expressed?**
A. Whoever creates users must see the roles to pick one, and whoever edits roles must see them too.
`authorizeAny` passes when the user holds at least one of the permissions, while writes still need
`role.manage`.

**Q5. Why is deleting a role in use refused instead of cascading?**
A. Deleting would leave users without a role (or delete users). The database foreign key uses
`Restrict`, and the service returns a clear 409 with the count so an admin can move them first.

---

## Step 6.3: Audit-log viewer and queue health

**Q1. What is cursor (keyset) pagination, and why is it used for the audit log?**
A. Instead of page numbers the client sends the position of the last row seen (timestamp and id),
and the query asks for rows strictly after it. The database seeks through an index, so page 5000 is
as fast as page 1, and rows added while paging don't cause repeats or skips (the test added events
mid-walk: no duplicates). Offset pagination gets slower the deeper it goes and shifts as data changes.

**Q2. Why is the sort `createdAt` then `id`, and why fetch one row more than the limit?**
A. Timestamps can be equal, so the id is a tie-breaker that makes the order total and the cursor
unambiguous. The extra row tells whether another page exists without counting the whole table.

**Q3. What is the cost of cursor pagination?**
A. No total count and no jumping to page N, only next. For a log browsed newest-first that is fine.

**Q4. Why does the jobs page not show job payloads?**
A. Payloads contain personal data such as email addresses, and a page for operators needs counters,
the last error and timing, not the data. Dead letters list only the job name, attempts and error.

---

## Step 6.4: Site settings

**Q1. How are settings stored, and why is a new setting just one registry entry?**
A. The registry in code defines each key's schema, default and visibility; the table stores only
values an admin changed, and a missing row means the default. Adding a setting needs no migration.

**Q2. How do you stop a private setting leaking through the public API?**
A. Every setting is marked public or not in the registry, and the public endpoint returns only those
marked public. A test confirmed a private note never appears there.

**Q3. Why is a settings update all-or-nothing, and what does `null` mean?**
A. All values are validated first and written in one transaction, so a bad value in the same request
cannot leave half the changes applied. `null` deletes the stored row, restoring the default.

---

## Phase 8: The Next.js web app

**Q1. Server Components vs Client Components: what is the difference, and where did you use each?**
A. Server Components (the default) run only on the server: they can call the API or database directly, their
code and dependencies are never sent to the browser, and they cannot use state, effects or event handlers.
Client Components (`"use client"`) are also hydrated in the browser. The public pages are Server Components
(data, SEO, little JavaScript); the admin console, forms and the live search box are Client Components.

**Q2. Explain SSR, SSG and ISR, and which this site uses.**
A. SSR renders on every request; SSG renders once at build time; ISR is static content refreshed in the
background after a time (`revalidate = 60`) or on demand (`revalidateTag`). The public pages use ISR: fast
and cacheable, and an editor's change shows within seconds because saving triggers an on-demand purge.

**Q3. How does on-demand revalidation work here, and why must the Server Action check the caller?**
A. Fetches are tagged (`"content"`); after an admin saves, a Server Action calls `revalidateTag`, which marks
the cached pages stale. A Server Action is a public HTTP endpoint anyone can POST to, so it first asks the
API (with the caller's cookies) whether they are a signed-in staff member.

**Q4. Why proxy `/api/*` through Next.js instead of calling the API directly from the browser?**
A. Same origin means no CORS configuration and the API's httpOnly cookies become first-party cookies of the
site, so SameSite rules just work. The browser never learns the API's address, and the web app can be
deployed separately by changing one environment variable.

**Q5. What can `middleware.ts` do for authentication here, and what can't it?**
A. It runs before the request on the server and can redirect when the access cookie is missing, avoiding a
flash of admin UI. It cannot verify the token (that is the API's job on every call) and it cannot renew it,
because the refresh cookie is restricted to `/api/v1/auth` and never reaches it. So it is a convenience, not
the security boundary.

**Q6. Describe the silent token refresh, and why only one refresh may run at a time.**
A. When a call returns 401, the client asks `/auth/refresh` (the browser attaches the refresh cookie) and
retries once. Refresh tokens rotate, and a reused token is treated as theft, so if five parallel requests all
refreshed, four would be "reuse" and the session would be revoked. Concurrent callers share one in-flight promise.

**Q7. How do you prevent an open redirect on the login page's `?next=`?**
A. The value comes from the URL, so anyone can craft a link. Only a path on the same site is accepted: it must
start with a single `/` (not `//host` or `/\host`), otherwise a safe default is used.

**Q8. Why is `dangerouslySetInnerHTML` acceptable for the entry body, and where would it not be?**
A. The HTML comes from the API, which converts Markdown and sanitizes it with an allowlist (no scripts, handlers
or `javascript:` links), and the same sanitizer is used for the admin preview. Injecting HTML from any source
that is not sanitized in one trusted place would be an XSS hole.

**Q9. Why did 404 pages return status 200 at first, and how was it fixed?**
A. A `loading.tsx` makes the page stream: the response status is sent before the data is fetched, so
`notFound()` cannot change it afterwards. Search engines need a real 404, so public routes have no
`loading.tsx` and the status is decided before anything is flushed.

**Q10. What does TanStack Query give you over `useEffect` + `useState` for fetching?**
A. Caching and deduplication, background refetching, loading and error states, retries, and invalidation: after
a mutation you mark the affected keys stale and every screen showing them refetches. It also provides
pagination helpers such as `useInfiniteQuery` (used for the cursor-paged audit log).

**Q11. Controlled vs uncontrolled inputs: which does react-hook-form use, and why?**
A. It registers inputs as uncontrolled and reads values from the DOM on submit, so typing does not re-render the
whole form on every keystroke. Components that need React-managed values (the tags input, the permission
checkboxes) use `Controller`.

**Q12. How does the debounced live search avoid hammering the API, and why is the URL the source of truth?**
A. The input is local state (instant), and `useDebouncedValue` updates the URL only after typing pauses, which
re-renders the server component once with the new results. Keeping the query in the URL makes results
shareable, bookmarkable and compatible with the back button.

**Q13. How does the admin menu know what to show, and does hiding a link secure anything?**
A. The menu is data: each item names the permission it needs and is filtered by the signed-in user's
permissions. Hiding a link is only convenience; the API rejects every unauthorised call regardless.

**Q14. What does Next.js's request memoization do in the entry page?**
A. `generateMetadata` and the page both call the same `fetch`; within one render Next.js deduplicates identical
requests, so the API is called once, not twice.

---

## Next.js walkthrough, Step 1: Architecture

**Q1. Why does the website proxy `/api/*` to the API with a rewrite instead of calling the API from the browser?**
A. The browser then sees one origin: no CORS configuration, and the API's httpOnly cookies become first-party cookies of the
website, so login works with default SameSite rules. The API's address is also hidden from the browser and lives in one
environment variable (`API_URL`).

**Q2. There are two helpers, `serverFetch` and `apiFetch`. When is each used, and why can't one replace the other?**
A. `serverFetch` runs on the server (Server Components, server actions), calls `API_URL` directly and uses Next.js's data cache
(tags, revalidate); it can read cookies from the incoming request. `apiFetch` runs in the browser, calls `/api/...` through the
rewrite, carries the browser's cookies automatically, and performs the silent token refresh. Server code has no browser
cookies or `window`, and browser code must not hold server-only configuration or rely on the server's cache.

**Q3. In `next build` the route `/[category]/[section]` is dynamic (ƒ) while `/[category]` is SSG (●). Why, and does dynamic mean "not cached"?**
A. The section page reads `searchParams` (filters and paging), which depends on the request, so it renders per request. The
category page has no request data and exports `generateStaticParams`, so it is cached and refreshed (ISR). Dynamic does not
mean uncached: `serverFetch` still serves the API data from the Data Cache, so rendering is cheap.

**Q4. Walk through what happens when an admin saves an entry, until a reader sees the change.**
A. The editor sends a PATCH with `apiFetch`; on success `useAdminMutation` invalidates the admin query keys and calls the Server
Action `revalidatePublicSite()`, which verifies the caller's session and permission with the API, then runs
`revalidateTag("content")`. The tagged cached API responses are stale, so the next visitor's request refetches them and the
public page shows the change within seconds, instead of waiting for the 60 s revalidate window.

---

## Next.js walkthrough, Step 2a: next.config.ts

**Q1. When is `next.config.ts` read, where does it run, and what happens if you edit it while `next dev` is running?**
A. It is read once when the Next.js server starts, in Node.js (it is never sent to the browser). Edits are not picked up by
the running server (Next detects the change and may ask for or perform a restart in some versions, but treat a manual restart
as required), and the same applies to environment variables it reads, such as `API_URL`.

**Q2. What is the difference between a redirect and a rewrite? Which does this project use for `/api/*`, and why?**
A. A redirect makes the browser request a different URL (the address bar changes). A rewrite serves another destination under the
same URL, so the browser cannot tell. PrepHub uses a rewrite so the browser sees one origin: no CORS and first-party cookies.

**Q3. Why does the config have extra rewrite rules for Swagger, and what happens without them?**
A. `/api/:path*` forwards all API calls. Swagger UI is served by the API at `/api-docs/` with relative asset URLs
(`./swagger-ui.css`). Next.js strips trailing slashes, so the page is shown at `/api-docs` and the browser asks for
`/swagger-ui.css` on the website, which 404s: the HTML loads (status 200) but the page stays blank. A rewrite per root-level
Swagger file fixes it. It also shows why a proxied page must be tested in a browser, not only with `curl`.

**Q4. Name two limits of proxying through a Next.js rewrite.**
A. An extra hop for every call, and it only supports ordinary request/response HTTP with a proxy timeout (no WebSocket
upgrades or very long streams). Also, the API sees the Next.js server as the caller, so the real client IP comes from
`X-Forwarded-For` and must be trusted explicitly (`trust proxy`) for rate limiting.

---

## Next.js walkthrough, Step 2b: rewrites and redirects in depth

**Q1. A permanent and a temporary redirect: which status codes does Next.js use, and why prefer temporary while testing?**
A. `permanent: true` sends 308 and `permanent: false` sends 307 (both preserve the HTTP method, unlike the old 301/302 behaviour;
`statusCode` lets you choose 301/302). Browsers and search engines cache permanent redirects aggressively, so a wrong one is hard
to undo; use 307 until the rule is final.

**Q2. In what order are headers, redirects, middleware, the three rewrite phases and the filesystem evaluated?**
A. headers, then redirects, then middleware, then `beforeFiles` rewrites, then filesystem routes (public files, app/pages),
then `afterFiles` rewrites, then dynamic routes, then `fallback` rewrites. So a redirect or a `beforeFiles` rewrite can override a
real page, while an `afterFiles` rewrite loses to it, and a `fallback` rewrite runs only when nothing else matched.

**Q3. How would you redirect `/old/:slug` to `/new/:slug` only for visitors who have a `beta` cookie?**
A. A redirect rule with `source: "/old/:slug"`, `destination: "/new/:slug"`, `permanent: false` and
`has: [{ type: "cookie", key: "beta" }]` (use `missing` for the opposite). The `:slug` parameter is copied into the destination.

**Q4. When do you use `redirects()` in the config, middleware, `redirect()` and `router.replace()`?**
A. Config for static, known URL moves (cheapest, evaluated first). Middleware for per-request decisions on cookies or headers
before rendering (the admin guard). `redirect()`/`permanentRedirect()` inside Server Components or actions after looking up data
or finishing a mutation. `router.replace()` in Client Components after a browser-side event such as a successful login.

**Q5. What is the difference in SEO and behaviour between a rewrite and a permanent redirect?**
A. A permanent redirect tells search engines the page moved, transfers ranking signals and changes the browser URL. A rewrite
leaves the URL as it is and tells crawlers nothing: the visitor and the crawler both see the original URL with the other content.

**Q6. If the `/api/*` rewrite were changed to a redirect to the API's address, what would break and why?**
A. The browser would receive a 307 and call the API origin itself. That makes CORS mandatory, exposes the API address, adds a round
trip to every call, and, most importantly, a default `fetch` (same-origin credentials) sends no cookies to the redirected
cross-origin URL and does not store `Set-Cookie` from it, so login and the httpOnly session cookies stop working unless every
call uses `credentials: "include"` with credentialed CORS. Server Components would keep working because they call the API
server-side. A redirect is acceptable for a plain navigation such as the Swagger page.

---

## Next.js walkthrough, Step 3: template.tsx with Cache Components

**Q1. With `cacheComponents: true`, what is the use of a `template.tsx`, if a revisited page can get its old state back?**
A. A template still gives a fresh instance the first time a route is visited (or when it is no longer among the pages Next.js
keeps hidden). That is what you want for state that should start empty on each new page (a form, a feedback widget), for an effect
that runs once per new page, for an enter animation that replays when the DOM is recreated, and for a new Suspense boundary per new
page. What it no longer guarantees is "always reset on going back": with Cache Components Next.js keeps up to 3 visited routes
hidden (React Activity) and restores them, so the old state and the old instance come back. Measured in PrepHub's demo: template
counter 3 on Tab A, Tab B first visit 0 (new instance), back to Tab A 3 with the original instance and created time.

**Q2. When do you pick a layout and when a template?**
A. Layout by default: it persists across navigation, keeps state, scroll and open menus, and is cheaper. Template only for "fresh on
first visit" behaviour (reset, animate, log). Do not rely on a template remount for correctness; if a hard reset is required,
change a `key` yourself (for example key the component on `usePathname()`).

**Q3. Why can an effect in a template run again when you go back to a page, even though the page was not recreated?**
A. Activity hides a page instead of unmounting it, and when the page becomes visible again React re-runs its effects (hiding
cleans them up). So a "mounted at" timestamp set in `useEffect` changes on restore; to tell a new copy from a restored one, store
an identity once (a `useRef` guard plus state) and compare it.

**Q4. How does a template behave across nested segments?**
A. A template remounts when the segment one level below it changes; navigating deeper does not remount a higher template. In the
nested demo, moving `nested/a` to `nested/b` reset the level-2 template but the level-1 template kept its count and instance.

---

## Next.js walkthrough, Step 3: App Router vs Pages Router

**Q1. What are the App Router and the Pages Router, and what is the difference?**
A. The Pages Router (`pages/`, the original) makes every file a route and every component a Client Component (rendered on the
server for the first HTML, then hydrated); data comes from `getServerSideProps`, `getStaticProps` and `getStaticPaths`, there is
one `_app.tsx` wrapper, and API endpoints live in `pages/api`. The App Router (`app/`, Next.js 13+, recommended) makes every
folder a route segment with special files (`page`, `layout`, `template`, `loading`, `error`, `not-found`, `route`), components are
Server Components by default (`"use client"` opts in), data is fetched with plain `async`/`await` in the component, layouts nest and
persist, Suspense enables streaming, mutations use Server Actions and endpoints use `route.ts`. The App Router sends less JavaScript
because Server Components' code never reaches the browser. PrepHub uses the App Router.

Folder structures for a small blog (home, about, dynamic post, API endpoint, custom error pages):

Pages Router (each file is a route; shared components live outside `pages/`):
```text
my-app/
├─ pages/
│  ├─ _app.tsx              wraps every page (global layout, providers, global CSS)
│  ├─ _document.tsx         custom <html> and <body> (server only)
│  ├─ index.tsx             /
│  ├─ about.tsx             /about
│  ├─ 404.tsx               custom not-found page
│  ├─ 500.tsx               custom server-error page
│  ├─ blog/
│  │  ├─ index.tsx          /blog
│  │  └─ [slug].tsx         /blog/my-post   (dynamic; data via getStaticProps / getServerSideProps)
│  ├─ shop/
│  │  └─ [...parts].tsx     /shop/a/b/c     (catch-all)
│  └─ api/
│     ├─ hello.ts           /api/hello      (API route)
│     └─ posts/[id].ts      /api/posts/42
├─ components/              your shared components (not routes)
├─ lib/                     helpers, API clients
├─ styles/                  globals.css, modules
├─ public/                  static files, served from /
├─ middleware.ts            runs before requests (renamed proxy.ts in Next.js 16)
├─ next.config.ts
├─ tsconfig.json
└─ package.json
```

App Router (each folder is a route; only `page.tsx` and `route.ts` make it reachable, so files can be colocated):
```text
my-app/
├─ app/
│  ├─ layout.tsx            root layout: <html> and <body> (required)
│  ├─ page.tsx              /
│  ├─ loading.tsx           fallback while the segment loads
│  ├─ error.tsx             error boundary (Client Component)
│  ├─ not-found.tsx         custom 404
│  ├─ globals.css
│  ├─ about/
│  │  └─ page.tsx           /about
│  ├─ blog/
│  │  ├─ layout.tsx         layout shared by every /blog page
│  │  ├─ page.tsx           /blog
│  │  └─ [slug]/
│  │     └─ page.tsx        /blog/my-post
│  ├─ shop/
│  │  └─ [...parts]/
│  │     └─ page.tsx        /shop/a/b/c
│  ├─ (marketing)/          route group: no URL segment, just organisation
│  │  └─ pricing/page.tsx   /pricing
│  ├─ _components/          private folder: never a route
│  └─ api/
│     └─ hello/
│        └─ route.ts        /api/hello      (Route Handler)
├─ components/              shared components (can live outside app/ too)
├─ lib/
├─ public/
├─ proxy.ts                 request interception (Next.js 16; middleware.ts before)
├─ next.config.ts
├─ tsconfig.json
└─ package.json
```

**Q2. In the Pages Router, which function fetches data on every request, and what replaces it in the App Router?**
A. `getServerSideProps` returns props for the page. In the App Router the Server Component is `async` and fetches directly (for
example reading `cookies()`); with Cache Components on, request-time data like that sits inside `<Suspense>`.

**Q3. Why does the App Router send less JavaScript to the browser?**
A. Server Components render on the server and only their output (the RSC payload) is sent, so their code and their dependencies are
not in the bundle. Only components marked `"use client"` (and what they import) are shipped and hydrated.

**Q4. Where would you put a sidebar that must stay on screen between pages in each router?**
A. App Router: a nested `layout.tsx`, which persists across navigation (state and scroll kept). Pages Router: a shared layout
component wrapped around the page in `_app.tsx` (or the per-page `getLayout` pattern), so you build the persistence by hand.

**Q5. How do you migrate from the Pages Router to the App Router?**
A. Gradually, because both can coexist: add new routes in `app/`, move shared logic to plain modules, replace
`getServerSideProps`/`getStaticProps` with async Server Components, replace `_app`/`_document` with the root `layout.tsx`,
`next/head` with the Metadata API and `next/router` with `next/navigation`, then remove the page from `pages/`. The same URL cannot
exist in both routers (the build reports a conflict).

**Q6. Is the Pages Router deprecated?**
A. No. It is still supported and many production codebases use it; the App Router is the recommended direction for new projects.

**Q7. Route groups `(x)`, private folders `_x`, parallel routes `@slot`, intercepting routes: what are they for?**
A. Route group `(x)`: organises routes, shares a layout with some routes only, or defines several root layouts, without adding a URL
segment (`(marketing)/about` is `/about`); different root layouts cause a full page load on navigation and two groups must not
resolve to the same URL. Private folder `_x`: opts the folder and its children out of routing, so components and helpers can sit in
`app/`. Parallel route `@slot`: renders several pages in one layout at once (slots arrive as props next to `children`), each with
its own loading, error and navigation state; a slot is not a URL segment; on a hard navigation (refresh) unmatched slots render
`default.tsx` or 404. On a refresh Next.js picks one file per slot, never two: the slot's matching `page.tsx`, otherwise
`default.tsx` (a fallback for an unmatched slot, not a loading step; loading comes from `loading.tsx` or Suspense). Example: with
`@team/settings/page.tsx` and no `@analytics/settings`, a refresh on `/settings` renders `@team/settings/page.tsx` and
`@analytics/default.tsx`, while a soft click to `/settings` keeps `@analytics/page.tsx`. Live demo: `/examples/nextjs/parallel-routes`. Intercepting route `(.)`, `(..)`, `(..)(..)`, `(...)`: shows another route inside the current layout while
the URL changes (counted in route segments, slots excluded); a refresh or shared link renders the full page. Together, parallel plus
intercepting routes give URL-addressable modals: `@modal/(.)photo/[id]` for the modal, `photo/[id]` for the full page.

---

## Log in with Google (OAuth 2.0 and OpenID Connect)

**Q1. What is the difference between OAuth 2.0 and OpenID Connect?**
A. OAuth 2.0 is delegated authorization: it gives an app an access token to call an API for the user. OpenID Connect is an
identity layer on top: the `openid` scope returns a signed ID token that tells the app who logged in.

**Q2. Why use the authorization code flow instead of getting tokens straight in the browser?**
A. Only a short-lived, one-time code passes through the browser. The tokens are fetched server to server with the client
secret and PKCE verifier, so they do not appear in the address bar, history or page scripts.

**Q3. What do `state`, `nonce` and PKCE each protect against?**
A. `state` ties the callback to the browser that started the login (CSRF). `nonce` ties the ID token to this login (replay).
PKCE ties the code to whoever started the flow, so an intercepted code is useless.

**Q4. Why link accounts by `sub` and not by email?**
A. `sub` never changes and is never reused; an email can be renamed or handed to another person. Email is used only once, to
link, and only when Google is authoritative for the address.

**Q5. Why issue your own session after Google login instead of using Google's tokens?**
A. The app controls lifetime, permissions and revocation, and every other endpoint stays the same whatever the login method.
Google's tokens are meant for Google's APIs (access token) or for the one-time identity proof (ID token).

**Q6. What changes when anyone can sign up with Google?**
A. Being logged in no longer means being trusted. New accounts need a least-privilege default role, protected endpoints
must check a permission and not only a session, and anything shown to "signed-in users" is effectively open to anyone.

---

## Testing step 1: Jest and React Testing Library

**Q1. What does React Testing Library encourage you to test, and why find elements by role instead of by class name?**
A. What the user can see and do, not component internals. Roles and accessible names survive refactoring and styling
changes, and a test that cannot find an element by role often points to an accessibility problem.

**Q2. What is the difference between `getBy`, `queryBy` and `findBy`?**
A. `getBy` returns the element or throws at once. `queryBy` returns `null` when it is missing, so it is the one for
asserting absence. `findBy` returns a promise and retries until the element appears or it times out.

**Q3. How can a test that checks "this page is hidden" pass for the wrong reason, and how do you prevent it?**
A. While data is still loading the page is hidden for everyone. First wait for something that only appears after loading
(the "no access" message), then assert that the page is absent.

**Q4. Why fake `fetch` instead of mocking `apiFetch` or `useAuth`? What does it cost?**
A. Faking only the network boundary keeps the real request code, error mapping, caching and permission logic under test.
The cost is more setup per test, and the fake replies can drift from the real API, so the API needs its own tests.

---

## Testing steps 2 to 5: testing the screens

**Q1. When do you use fake timers, and what goes wrong without cleaning them up?**
A. For code that waits (debounce, toasts, polling): the test moves the clock instead of sleeping. Switch back to real
timers afterwards, or later tests that rely on real waiting hang or fail.

**Q2. What does `userEvent` give you that `fireEvent` does not?**
A. It behaves like a person: focus, key and pointer events in order, and it refuses to click disabled elements.
`fireEvent` dispatches one raw event.

**Q3. How do you test that something does NOT happen, for example that no request is sent for an invalid form?**
A. First wait for a positive sign that the action was handled (the error message), then assert the request count is zero.

**Q4. Why is a high coverage number not proof of good tests?**
A. Coverage shows that lines ran, not that results were checked. Breaking a rule on purpose (mutation testing) shows
whether a test notices.

---

## Testing steps 6 and 7: testing the API

**Q1. Unit test with a fake database, or integration test with a real one? Why a real one here?**
A. Unit tests are faster and isolate logic. The risks here are in constraints, transactions, locks and queries, which a
fake would not reproduce, so the tests use Postgres.

**Q2. How do you keep tests that share a database independent?**
A. Reset the data before each test or group, create what each test needs, run them one at a time (or give each worker
its own database), and refuse to run against anything but a test database.

**Q3. How do you test that every endpoint is protected, including ones added later?**
A. A table of endpoints and required permissions, run for signed-out, wrong-permission and right-permission callers,
plus a test that compares the table with the app's real route list.

**Q4. How do you test a race condition, and what is the limit of such a test?**
A. Send the requests at the same time and assert the invariant (at least one manager remains), repeated a few times. A
pass cannot prove there is no race; it catches a missing guard with good probability.

---

## Testing step 8: coverage and CI

**Q1. Why make deployment depend on the tests?**
A. So a failing check stops the release automatically instead of relying on someone remembering to run the tests.

**Q2. What is the point of `it.failing`, and its risk?**
A. It records a known bug with the correct expectation while the suite stays green, and reports when the bug is fixed.
The risk is that the bug is forgotten, so keep a visible list.

---

## Fixing the bugs the tests found

**Q1. A PATCH replaced a whole JSON column and deleted data the form did not know about. How do you prevent that?**
A. Update only what the client owns: merge on the server and keep unknown keys, or give them their own column or
endpoint. Do not rely on every client sending everything back.

**Q2. The "last administrator" rule was enforced on user changes but not on role changes. What is the lesson?**
A. An invariant must be checked on every path that can break it, ideally in one shared function, inside the same
transaction and lock as the change.

**Q3. Why take the lock before reading whether the role has the permission?**
A. A value read before the lock can be stale: another transaction may change it in between (check-then-act). Read
after the lock so the decision uses the latest committed data.

---

## AWS

The AWS deployment questions and answers are in [AWS-INTERVIEW-QUESTIONS.md](AWS-INTERVIEW-QUESTIONS.md).

## AWS CDK Step 1: ECS cluster (skipped)

1. **`synth`, `diff`, `deploy`?** Synth turns the code into a CloudFormation template; diff compares it with what is
   deployed; deploy applies it.
2. **Why does CDK need bootstrapping and Terraform not?** CDK needs a bucket, a repository and IAM roles that
   CloudFormation deploys through; Terraform calls the AWS APIs directly and keeps its own state.
3. **Why pass the default VPC to the cluster?** Otherwise CDK creates a new VPC, which can include paid NAT gateways.
4. **CDK or Terraform?** CDK for AWS-only teams that want TypeScript and rollback; Terraform for several providers.

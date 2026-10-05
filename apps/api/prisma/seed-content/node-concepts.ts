import { md, type CategoryDef, type EntryDef } from "./types.js";

/** A concept entry. The "Node.js" topic tag is added by the seed. */
const c = (slug: string, title: string, summary: string, tags: string[], body: string, related: string[] = [], readingMinutes = 3): EntryDef => ({
  slug,
  title,
  summary,
  tags,
  body: md(body.trim()),
  related: related.length ? related : undefined,
  meta: { readingMinutes, ...(GROUPS[slug] && { group: GROUPS[slug] }) },
});

/** Headings for the section's side panel. */
const GROUPS: Record<string, string> = {
  "es-modules-and-typescript": "2. Modules and packages",
  "express-middleware-chain": "5. Building web servers",
  "validation-with-zod": "5. Building web servers",
  "error-handling-strategy": "5. Building web servers",
  "openapi-from-zod": "5. Building web servers",
  "http-caching-headers": "5. Building web servers",
  "prisma-and-migrations": "6. Working with data",
  "transactions-and-locks": "6. Working with data",
  "pagination-offset-and-cursor": "6. Working with data",
  "postgres-full-text-search": "6. Working with data",
  "structured-logging-pino": "7. Production readiness",
  "security-hardening-basics": "7. Production readiness",
  "environment-configuration": "7. Production readiness",
  "background-jobs-and-queues": "7. Production readiness",
  "jwt-cookie-authentication": "9. Authentication and security",
  "password-security": "9. Authentication and security",
  "rbac-permissions": "9. Authentication and security",
  "audit-log": "9. Authentication and security",
  "markdown-and-xss": "9. Authentication and security",
  "layered-architecture": "8. Structuring a real API",
  "design-patterns-in-the-api": "8. Structuring a real API",
};

/** The Node.js ideas used while building PrepHub's API, in the order they appeared. */
export const nodeConcepts: CategoryDef[] = [
  {
    slug: "node-js",
    name: "Node.js",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "How Node.js works under the hood, and the ideas behind a production-style API.",
        entries: [
          c("es-modules-and-typescript", "ES modules and strict TypeScript", "import/export, the .js extension in imports, and why strict mode matters.", ["TypeScript", "Modules"],
`Modern Node uses **ES modules**: §import§ / §export§ instead of §require§. With TypeScript's §NodeNext§ module setting, relative imports must name the **compiled** file, so you write §import { x } from "./util.js"§ even though the source is §util.ts§. The compiler does not rewrite paths; Node resolves them at run time.

**Strict mode** (§"strict": true§) turns on the checks that catch real bugs: no implicit §any§, null and undefined must be handled, and function parameters are checked.

Pin the exact versions of §typescript§ and §@types/node§: minor upgrades have broken builds before.`),
          c("layered-architecture", "Layered architecture: route, controller, service, repo", "Each layer has one job, so code stays testable and easy to find.", ["Architecture", "Express"],
`A request travels through layers, each with one responsibility:

- **Route**: maps a URL and method to a controller, and lists the middleware to run (validation, auth).
- **Controller**: reads the validated request, calls a service, shapes the HTTP response. No business rules.
- **Service**: the business rules (who may do what, what must be true). Knows nothing about HTTP.
- **Repo**: the only place that talks to the database.
- **DTO** and **mapper**: the request/response shapes, and the conversion from database rows to those shapes, so a database entity is never returned directly.

File names carry the layer (§route.tag.ts§, §service.tag.ts§), so a search finds the right file at once.`, ["express-middleware-chain"]),
          c("express-middleware-chain", "The Express middleware chain", "A request passes through functions in order; each calls next() or ends it.", ["Express", "Middleware"],
`Express handles a request by running **middleware** in the order they are registered. Each function receives §(req, res, next)§ and either **ends the response** or calls §next()§ to pass control on. This is the *Chain of Responsibility* pattern.

A typical order: request id → security headers → CORS → body parsing → logging → routes (each with validation and auth) → **404 handler** → **error handler**.

Order matters: body parsing must come before code that reads §req.body§, and the error handler must be **last**. A function with **four** parameters (§err, req, res, next§) is recognised as an error handler.`, ["express-error-middleware"]),
          c("validation-with-zod", "Validating input with Zod", "One schema gives you run-time checks, TypeScript types and API docs.", ["Zod", "Validation", "Security"],
`Never trust what a client sends. A **Zod schema** describes the allowed shape; a §validate§ middleware parses §body§, §params§ and §query§ against it and rejects bad input with a **422** and per-field messages.

§§§ts
export const CreateTagSchema = z.object({ name: z.string().trim().min(1).max(40) }).strict();
export type CreateTag = z.infer<typeof CreateTagSchema>; // the type comes for free
§§§

§.strict()§ rejects unknown fields (no mass-assignment surprises). Because the type is **inferred** from the schema, the validator and the type can never drift apart, and the same schema generates the Swagger docs.`, ["openapi-from-zod"]),
          c("error-handling-strategy", "An error-handling strategy", "Custom error classes, one global handler, and a request id on every failure.", ["Errors", "Express"],
`Throw errors that say what went wrong, and translate them in one place:

- **AppError** subclasses (§NotFoundError§, §ConflictError§, §ValidationError§) carry a status code and a stable error code.
- An **asyncHandler** wrapper passes rejected promises to §next(err)§ (Express 4 does not do this itself).
- The **global error handler** maps known errors to JSON like §{ success: false, error: { code, message, requestId } }§, and turns anything unexpected into a generic 500 while logging the real cause.

A **request id** on each request and response lets you match a user's report to the exact log lines. Clients always get the same envelope, success or failure.`, ["operational-vs-programmer-errors", "express-error-middleware"]),
          c("structured-logging-pino", "Structured logging with pino", "JSON log lines with a request id, and secrets removed.", ["Logging", "Observability"],
`**pino** writes one JSON object per line: fast, and easy for tools to search. Each request gets a child logger carrying its **request id**, so every line from that request can be found together.

Configure **redaction** so secrets never reach the logs (§authorization§ headers, cookies, passwords, tokens). Use levels properly: §error§ for failures you must act on, §warn§ for odd but handled cases, §info§ for key events, §debug§ off in production.

In development a pretty-printer makes it readable; in production keep raw JSON.`),
          c("security-hardening-basics", "Security basics: helmet, CORS, body limits", "Small defaults that close common holes.", ["Security", "Express"],
`- **helmet** sets protective response headers (no MIME sniffing, frame protection, a strict referrer policy and more).
- **CORS** with an **allowlist** of origins: browsers can call the API only from sites you named, never §*§ when cookies are involved.
- A **body size limit** stops someone posting a huge payload to exhaust memory.
- **Validation** on every input and **parameterised queries** (Prisma) against injection.
- Never reveal internals: generic 500 messages, no stack traces to clients.`),
          c("environment-configuration", "Environment configuration", "Read process.env once, validate it, fail fast.", ["Config", "Security"],
`Configuration differs per machine, so it lives in **environment variables**, not in code. A single §env§ module parses §process.env§ with a Zod schema at start-up: required values, numbers and URLs converted, sensible defaults. A missing or wrong value stops the server **at boot** with a clear message, instead of failing in the middle of a request.

Commit a §.env.example§ with placeholders, never the real §.env§. Locally, note that port 5000 is taken by macOS AirPlay, so the API uses 5001.`, ["twelve-factor-config"]),
          c("prisma-and-migrations", "Prisma, schema and migrations", "The schema is the source of truth; migrations record every change.", ["Prisma", "Database"],
`**Prisma** reads §schema.prisma§ (models, relations, indexes) and generates a type-safe client. A **migration** is a SQL file recording one schema change, kept in the repo so every environment reaches the same database.

- §prisma migrate dev§ creates and applies a migration while developing.
- §prisma migrate deploy§ only applies existing ones: used in CI and production.

Prefer a **repo layer** that returns plain data over scattering Prisma calls through services, and never return a Prisma entity from a controller: map it to a DTO so internal fields cannot leak.`),
          c("transactions-and-locks", "Transactions, race conditions and advisory locks", "Make multi-step changes atomic, and serialise the dangerous ones.", ["Database", "Concurrency"],
`A **transaction** makes several writes succeed or fail together (merging two tags moves entries *and* deletes a tag: never half done).

Transactions alone do not stop **race conditions**: two admins demoting each other at the same moment could both pass a "is there another manager?" check and leave none. The fix used here is a Postgres **advisory lock** (§pg_advisory_xact_lock§) taken inside the transaction, so those operations run one after another and the check is true when it matters.

Rule of thumb: check and write in the same transaction, and lock when the check depends on rows other requests may change.`),
          c("jwt-cookie-authentication", "Authentication with JWT cookies", "A short-lived access token, a revocable refresh token, both in httpOnly cookies.", ["JWT", "Security", "Authentication"],
`On login the API sets two **httpOnly** cookies, so scripts in the page can never read them:

- an **access token**: a JWT valid about 15 minutes, sent on every call,
- a **refresh token**: an opaque random value, stored **hashed** in the database, sent only to the auth endpoints.

When the access token expires, the browser calls §/auth/refresh§: the server issues a **new** pair and retires the old refresh token (**rotation**). If an old one is ever presented again, the whole session is revoked (**reuse detection**). A session row is checked on each request, which makes logging someone out immediate.`, ["access-and-refresh-tokens", "refresh-token-rotation"], 5),
          c("password-security", "Password and reset-token security", "Slow hashes, lockout, and tokens that are useless if the database leaks.", ["Security", "Authentication"],
`- Passwords are stored as **bcrypt** hashes: slow on purpose and salted.
- Repeated failed logins **lock** the account for a while, and every attempt is audited.
- The login error never says whether the email exists (no **user enumeration**), and forgot-password always answers the same way.
- Reset and invite links carry a random token; only its **hash** is stored, it expires, and it works once.
- A staff member's password is chosen by them through the emailed link, never set by an admin.`, ["password-hashing"]),
          c("rbac-permissions", "Role-based access control by permissions", "Code checks permissions; the database decides which role has which.", ["Security", "RBAC", "Authentication"],
`Permissions such as §entry.publish§ are defined **in code**; **roles** and the role-to-permission mapping live in the **database**, so admins can create roles without a deploy.

Routes guard themselves with §authorize("entry.publish")§: the code never asks "is this an admin?", so roles can change freely. Safety rules protect against escalation: you cannot grant permissions you do not hold, act on someone with more permissions than you, or disable yourself.

The browser also hides what you cannot use, but that is only convenience: the API checks every call.`, ["authn-vs-authz"]),
          c("audit-log", "An append-only audit log", "Who did what, when: written in the background and impossible to edit.", ["Security", "Auditing"],
`Every important action (login, publish, role change) writes an **audit row**: actor, action, target, before/after values, IP and request id. A **database trigger** rejects any update or delete on that table, so history cannot be rewritten, even by buggy code.

Writing audit rows should not slow requests down, so they go through a **queue** and are written asynchronously. The admin console reads them with cursor pagination, because the log grows forever.`, ["background-jobs-and-queues"]),
          c("background-jobs-and-queues", "Background jobs and queues", "Move slow work out of the request, with retries and a dead-letter list.", ["Queues", "Async"],
`Sending an email or writing an audit row should not make a user wait. The API **enqueues** a job and returns; a worker runs it later. The queue sits behind an **adapter** interface (the *Strategy/Adapter* patterns), so the in-process version used now can be swapped for BullMQ or **SQS** without touching the code that enqueues.

A job that fails is **retried with a growing delay** (backoff). After the last attempt it moves to a **dead-letter** list that admins can inspect (without personal data in it). The in-process queue loses jobs if the process dies, which is the reason a durable queue comes later.`, ["why-use-a-queue"], 4),
          c("pagination-offset-and-cursor", "Pagination: offset and cursor", "Simple pages for small tables, keyset cursors for growing logs.", ["REST", "Database", "Performance"],
`**Offset** pagination (§page§ and §limit§) is easy and lets users jump around; the admin tables use it. It slows down deep into big tables and can skip rows when data changes.

**Cursor (keyset)** pagination asks for "the next 20 after this row" using an indexed sort key, so it stays fast and stable. The audit log uses it, with a "load more" button. Always **cap the page size** on the server.`, ["pagination-offset-vs-cursor"]),
          c("postgres-full-text-search", "Full-text search in PostgreSQL", "A generated tsvector column, a GIN index, ranking and snippets.", ["Database", "Search", "Performance"],
`Searching with §LIKE '%word%'§ scans every row. Postgres can do better: a **generated** §tsvector§ column holds the searchable words of title, summary and body (weighted), a **GIN index** makes lookups fast, §ts_rank§ orders by relevance and §ts_headline§ builds the highlighted snippet.

Snippets are cleaned of Markdown symbols and HTML-escaped before the §<mark>§ tags are added, so highlighting can never inject markup.`),
          c("openapi-from-zod", "API documentation generated from the schemas", "Swagger that cannot drift, because it is built from the Zod DTOs.", ["Swagger", "Zod", "REST"],
`Writing docs by hand means they go out of date. Here the same **Zod schemas** that validate requests also generate the **OpenAPI** document (with §zod-to-openapi§), shown by Swagger UI at §/api-docs§. Add a field to a DTO and the docs and the validation both change.

Endpoints are grouped (Public, Auth, Admin) and describe the cookie authentication and the error envelope.`, ["validation-with-zod"]),
          c("http-caching-headers", "HTTP caching headers on the public API", "Cache-Control and ETag let browsers and CDNs avoid repeat work.", ["Caching", "HTTP", "Performance"],
`The public (delivery) API sends §Cache-Control§ so shared caches may reuse responses for a short time, plus an **ETag**: a fingerprint of the response. A client that sends it back in §If-None-Match§ gets **304 Not Modified** with no body. Responses that depend on the visitor carry §Vary§ so they are never served to the wrong person, and anything private is §no-store§.`, ["http-caching"]),
          c("markdown-and-xss", "Rendering Markdown safely", "Convert on the server, then sanitize with an allowlist.", ["Security", "XSS"],
`Content is written in **Markdown**, but browsers render HTML, and raw HTML from users is how **XSS** happens. The API converts Markdown and then **sanitizes** the result with an allowlist of tags and attributes (no scripts, no event handlers, no §javascript:§ links). Readers receive only the safe HTML, so the website can inject it with confidence.

Sanitize on the server, in one place, every time.`),
          c("design-patterns-in-the-api", "Design patterns used in the API", "Each one is there because it solved a real problem.", ["Architecture", "Design Patterns"],
`- **Repository**: the repo layer hides the database behind functions.
- **Chain of Responsibility**: the Express middleware pipeline.
- **Strategy / Adapter**: the queue and the email provider can be swapped (in-memory, log, real).
- **Factory-style wiring**: small functions that build configured objects (loggers, routers).
- **DTO and Mapper**: separate what is stored from what is exposed.

Name a pattern only when it really fits; plain functions are often enough.`),
        ],
      },
    ],
  },
];

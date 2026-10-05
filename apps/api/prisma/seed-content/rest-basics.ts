import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started";
const G2 = "2. HTTP: methods, status codes and headers";
const G3 = "3. Designing an API";
const G4 = "4. Building a REST API";
const G5 = "5. Security";
const G6 = "6. Performance and reliability";
const G7 = "7. Documenting and testing";
const G8 = "8. Beyond REST";
const G9 = "9. REST in PrepHub";

/** REST APIs from zero, in learning order. */
export const restBasics: CategoryDef[] = [
  {
    slug: "rest-apis",
    name: "REST APIs",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn how to design, build, secure and document REST APIs, from the basics, in order.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "what-is-an-api", "What is an API?", "A contract that lets one program talk to another.", ["Basics", "API"],
`An **API** (Application Programming Interface) is a **contract**: "send me a request in this shape and I will answer in that shape". It hides how the work is done and exposes only what others may use.

You use APIs constantly: a weather app asks a weather service for a forecast; your website's front end asks your server for a list of products; a payment form calls a payment provider.

A **web API** is reached over the network, usually with **HTTP**. The caller is the **client** (a browser, a mobile app, another server); the other side is the **server**. The client sends a **request**, the server returns a **response**.

Why bother designing it well? Because an API is used by **other programmers**, often for years. Clear, consistent, stable APIs are easy to learn; messy ones create bugs and support requests.`, 3),
          lesson(G1, "what-is-rest", "What is REST?", "An architectural style for web APIs, built around resources and HTTP.", ["Basics", "REST"],
`**REST** (Representational State Transfer) is a set of design principles for web APIs, described by Roy Fielding in 2000. A "RESTful" API treats everything as a **resource** (a user, an order, a post) that has an address (a URL) and is manipulated with standard **HTTP methods**.

§§§text
GET    /users/42        read user 42
POST   /users           create a user
PATCH  /users/42        change user 42
DELETE /users/42        remove user 42
§§§

The classic constraints:
- **Client-server**: UI and data storage are separate.
- **Stateless**: each request carries everything the server needs; the server keeps no per-client session between requests (tokens or cookies identify the caller).
- **Cacheable**: responses say whether they may be reused.
- **Uniform interface**: resources identified by URLs, standard methods, representations such as JSON, and self-descriptive messages.
- **Layered system**: proxies, gateways and CDNs can sit in between.

Most "REST APIs" in practice are **REST-like**: resources, HTTP methods, JSON and status codes, without full hypermedia.`, 4, ["rest-vs-graphql"]),
          lesson(G1, "http-request-response-anatomy", "A request and a response, line by line", "What actually travels over the wire.", ["Basics", "HTTP"],
`§§§http
POST /api/v1/posts HTTP/1.1
Host: example.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOi...

{ "title": "Hello", "body": "First post" }
§§§

A **request** has: a **method** (POST), a **path** with optional query string (§/api/v1/posts?draft=true§), **headers** (metadata) and an optional **body**.

§§§http
HTTP/1.1 201 Created
Content-Type: application/json
Location: /api/v1/posts/17

{ "id": 17, "title": "Hello" }
§§§

A **response** has a **status code** (201 Created), **headers** and an optional **body**.

Try it yourself: §curl -i https://example.com§ prints the headers too, and the browser's DevTools **Network** tab shows every request your page makes. Reading real requests is the fastest way to learn HTTP.`, 4),
          lesson(G1, "resources-and-urls", "Resources and URL design", "Nouns in the path, plural, lowercase, predictable.", ["Design", "REST"],
`A URL names a **resource** (a thing), not an action. The method says what to do.

§§§text
Good                                  Avoid
GET    /articles                      GET  /getAllArticles
GET    /articles/17                   POST /deleteArticle?id=17
POST   /articles                      GET  /article/17/delete
GET    /articles/17/comments          
§§§

Conventions that keep APIs predictable:
- **Plural nouns**: §/users§, §/orders§.
- **Lowercase with hyphens** for multiple words: §/blog-posts§.
- **Nest for ownership**, but only one or two levels: §/users/42/orders§; beyond that use query filters (§/orders?userId=42§).
- **No verbs and no file extensions** in the path; no trailing-slash differences.
- **IDs in the path**, filters and options in the **query string**.
- Be **consistent**: pick one style and keep it everywhere.

For actions that do not fit CRUD ("publish", "cancel", "merge"), model them as a sub-resource or action endpoint, for example §POST /articles/17/publish§.`, 4),

          // ------------------------------------------------------------------ 2. HTTP
          lesson(G2, "rest-http-methods", "HTTP methods", "GET, POST, PUT, PATCH, DELETE and what each promises.", ["HTTP", "REST"],
`§§§text
GET     read a resource or a list          safe, idempotent, cacheable
POST    create a resource / run an action  not idempotent
PUT     replace a resource entirely        idempotent
PATCH   change part of a resource          usually idempotent
DELETE  remove a resource                  idempotent
HEAD    like GET, headers only
OPTIONS ask what is allowed (CORS preflight)
§§§

- **Safe** methods do not change anything on the server (GET, HEAD). A crawler or prefetcher may call them freely, so **never change data with GET**.
- **Idempotent** means calling it twice has the same effect as once. This matters because networks fail and clients **retry**.
- **PUT** replaces the whole resource (missing fields are cleared); **PATCH** sends only the changes. Most update endpoints are PATCH.
- A request body is expected for POST, PUT and PATCH, not for GET or DELETE.`, 4, ["put-vs-patch", "idempotency"]),
          lesson(G2, "rest-status-codes", "Status codes", "Tell the client exactly what happened.", ["HTTP", "REST"],
`The first digit is the family:

- **2xx success**: §200§ OK, §201§ Created (with a §Location§ header), §204§ No Content (success, nothing to send back).
- **3xx redirect**: §301§/§308§ moved permanently, §302§/§307§ temporary, §304§ Not Modified (use your cached copy).
- **4xx the client's fault**: §400§ malformed request, §401§ not authenticated ("who are you?"), §403§ authenticated but not allowed, §404§ not found, §405§ method not allowed, §409§ conflict (duplicate, version clash), §415§ unsupported media type, §422§ valid syntax but invalid data, §429§ too many requests.
- **5xx the server's fault**: §500§ unexpected error, §502§/§503§/§504§ upstream or availability problems.

Rules: **never return 200 with an error inside**, pick the **most specific** code, and keep §500§ for real bugs. A client should be able to decide what to do from the status alone: retry (5xx, 429), fix the request (4xx), or log in (401).`, 5, ["http-status-codes"]),
          lesson(G2, "rest-headers-and-content-types", "Headers and content types", "Metadata that controls format, auth and caching.", ["HTTP"],
`Important headers:

- **§Content-Type§**: what the **body** is (§application/json§). **§Accept§**: what format the client wants back.
- **§Authorization§**: credentials (§Bearer <token>§).
- **§Cache-Control§**, **§ETag§**, **§If-None-Match§**: caching.
- **§Location§**: where a newly created resource lives (with 201) or where to redirect.
- **§Set-Cookie§** / **§Cookie§**: sessions.
- **§Retry-After§**: how long to wait after a 429 or 503.
- **§Origin§** and the **§Access-Control-*§** family: CORS.
- A **request id** header (§X-Request-Id§) helps trace a problem across services.

**Content negotiation**: the client says §Accept: application/json§; the server answers in that format, or §406 Not Acceptable§. Always set §Content-Type§ correctly on responses, and reject a body whose §Content-Type§ you do not support (§415§).`, 4),
          lesson(G2, "json-representations", "JSON representations", "How to shape the data you send.", ["Design", "JSON"],
`JSON is the standard body format. A few habits make it pleasant:

- **camelCase** keys (§createdAt§) consistently.
- **ISO 8601** dates in UTC: §"2026-10-05T09:30:00Z"§.
- **Return the created or changed resource** after POST/PATCH so the client need not ask again.
- **Do not leak internals**: map database rows to a response shape (a DTO); never return password hashes or internal flags.
- **Be explicit about empties**: §[]§ for an empty list, §null§ for a known-empty value, omit fields only if documented.
- **Wrap or not**: a consistent envelope (§{ "data": …, "meta": … }§) makes room for pagination info and extra fields later without breaking clients.
- Use **strings for ids** (they may become non-numeric) and for **money** use integers in the smallest unit (cents) plus a currency.

§§§json
{ "data": { "id": "p_17", "title": "Hello", "createdAt": "2026-10-05T09:30:00Z" } }
§§§`, 4),

          // ------------------------------------------------------------------ 3. Designing
          lesson(G3, "modelling-resources", "Modelling resources and relationships", "Turning your data into endpoints.", ["Design"],
`Start from your **domain**, not your tables. Ask: what are the main things a client cares about, and how are they related?

§§§text
/categories                         collection
/categories/12                      one category
/categories/12/sections             sections that belong to category 12 (nested)
/sections/31/entries                entries of a section
/entries/208                        an entry has a globally unique id: no need to nest
§§§

Guidelines:
- A **collection** and its **item** are the building blocks (§/users§ and §/users/42§).
- **Nest** a resource that cannot exist without its parent (creating a section needs a category), but give every resource its own top-level URL for direct access.
- Prefer **ids or slugs** that never change; a slug is friendlier for public URLs.
- Offer **expansion** carefully (§?include=author§) so clients can avoid many round trips without you returning everything always.
- Model **relationships** as links or ids, and many-to-many ones (tags on entries) as a list of references.`, 4),
          lesson(G3, "filtering-sorting-searching", "Filtering, sorting and searching", "The query string toolbox for collections.", ["Design", "REST"],
`Collections grow, so give clients ways to narrow them:

§§§text
GET /entries?status=published&difficulty=hard     filter by field values
GET /entries?tag=react&tag=hooks                   filter, several values
GET /entries?sort=-updatedAt,title                 sort (minus = descending)
GET /entries?search=closure                        text search
GET /entries?fields=id,title                       choose fields (sparse fieldsets)
§§§

Rules:
- Filters are **optional** and combine with AND.
- **Whitelist** the fields allowed for filtering and sorting; never pass user input into a query or an §ORDER BY§ unchecked (SQL injection, slow unindexed sorts).
- **Validate and coerce** query values (they all arrive as strings).
- Put **indexes** on columns you filter and sort by.
- Make the **default** sensible (for example newest first) and the **maximum page size** bounded.`, 4),
          lesson(G3, "rest-pagination", "Pagination", "Return big collections in pages.", ["Design", "Performance"],
`Never return an unbounded list. Two common styles:

**Offset / page**: §?page=3&limit=20§. Simple, and clients can jump to any page. It gets slower on large tables and can skip or repeat rows when data changes while someone is paging.

**Cursor (keyset)**: §?limit=20&after=eyJpZCI6MTIzfQ§. The cursor marks "the last item you saw"; the next page starts after it using an indexed key. It stays fast at any depth and stable under inserts, but you can only move forward and back.

Return paging info with the data:

§§§json
{ "data": [ ... ],
  "meta": { "page": 3, "limit": 20, "total": 143, "totalPages": 8 } }
§§§

For cursors: §{ "nextCursor": "…", "hasMore": true }§. Always **cap the limit** (for example 100) and give it a **default**. Use cursors for feeds and logs, offsets for small admin tables.`, 5, ["pagination-offset-vs-cursor", "pagination-offset-and-cursor"]),
          lesson(G3, "rest-versioning", "Versioning and evolving an API", "Change without breaking your clients.", ["Design", "REST"],
`Once clients depend on your API, changes can break them.

**Non-breaking changes** (safe): adding a new endpoint, adding an optional request field, adding a response field.
**Breaking changes**: removing or renaming a field or endpoint, changing a type, making an optional field required, changing meaning or status codes.

Rules of thumb:
1. **Tolerant readers**: clients ignore unknown fields; servers accept unknown optional input only if documented.
2. **Additive first**: extend rather than change.
3. When you must break, ship a **new version** and keep the old one for a **deprecation period** announced in advance (a §Deprecation§ / §Sunset§ header helps).

Where to put the version: the **URL** (§/api/v1/…§: visible and simple, the most common), a header (§Accept: application/vnd.app.v2+json§) or a query parameter. Start with §/v1§ from day one.`, 4, ["api-versioning"]),
          lesson(G3, "rest-error-format", "A consistent error format", "Errors clients can read and act on.", ["Design", "Errors"],
`Every error should look the same, so clients write one handler.

§§§json
{
  "success": false,
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Validation failed",
    "details": [{ "path": "body.email", "message": "Enter a valid email" }],
    "requestId": "9c1f…"
  }
}
§§§

- The **HTTP status** carries the class of problem; a stable machine-readable **code** says exactly which (clients switch on it, never on message text).
- A human **message** is for developers and users; **details** lists field errors for forms.
- Include a **request id** that also appears in your logs.
- **Never leak** stack traces, SQL or file paths. For unexpected 500s, return a generic message and log the real cause.
- The standard **Problem Details** format (RFC 9457, §application/problem+json§) is a ready-made alternative.`, 4, ["error-handling-strategy"]),
          lesson(G3, "idempotency-and-retries", "Idempotency keys and safe retries", "Make POST safe to repeat.", ["Design", "Reliability"],
`A client sends a payment, the network drops, and it **cannot tell whether it worked**. Retrying a POST might charge twice.

The fix is an **idempotency key**: the client generates a unique value per intended operation and sends it in a header (§Idempotency-Key: 7f3c…§). The server stores the key with the result of the first request; a repeat with the same key returns the **stored result** instead of doing the work again.

Rules: keep keys for a limited time (24 hours is common), reject the same key with a **different body** (§422§ or §409§), and make the check-and-store **atomic** (a unique database constraint).

PUT and DELETE are naturally idempotent. For POST, use keys wherever a duplicate would hurt (payments, orders, emails). Clients should **retry with backoff**, only on safe or idempotent calls, and only on errors that may be temporary (network failures, §429§, §502/503/504§).`, 5, ["idempotency"]),
          lesson(G3, "long-running-and-bulk-operations", "Long-running and bulk operations", "202 Accepted, status endpoints and batch requests.", ["Design"],
`Some work cannot finish within a request: generating a report, importing a file, sending thousands of emails.

**Asynchronous pattern**:
1. Client: §POST /exports§ with the details.
2. Server: queues a background job and replies **§202 Accepted§** with §Location: /exports/55§.
3. Client: polls §GET /exports/55§ (status: §pending§ → §running§ → §done§ with a link to the result) or receives a **webhook** when finished.

**Bulk operations**: for many items, a single §POST /entries/batch§ with a list is far cheaper than many calls. Return **per-item results** (some succeed, some fail) and bound the batch size. Decide whether the batch is all-or-nothing or best-effort and document it.

Both patterns keep requests short, protect your servers from timeouts, and give clients something to show the user.`, 4),
          lesson(G3, "hateoas-and-hypermedia", "HATEOAS and hypermedia", "Responses that tell the client what it can do next.", ["Design", "REST"],
`**HATEOAS** ("hypermedia as the engine of application state") is the part of REST most APIs skip. The idea: responses include **links** to related resources and available actions, so a client follows links instead of building URLs.

§§§json
{
  "id": 17, "status": "draft",
  "_links": {
    "self":    { "href": "/posts/17" },
    "publish": { "href": "/posts/17/publish", "method": "POST" },
    "author":  { "href": "/users/3" }
  }
}
§§§

Benefits: servers can change URLs, and the **available actions reflect the state** (a published post has no "publish" link). Costs: bigger responses, more work, and few clients actually use it.

In practice most teams use **pagination links** (§next§, §prev§) and §Location§ headers, document URLs well, and skip full hypermedia. Know the term for interviews, and use links where they genuinely help.`, 4),

          // ------------------------------------------------------------------ 4. Building
          lesson(G4, "rest-first-express-api", "Your first REST API with Express", "CRUD endpoints for one resource.", ["Express", "REST"],
`§§§js
import express from "express";
const app = express();
app.use(express.json());

const posts = new Map();           // an in-memory store, just for learning
let nextId = 1;

app.get("/api/v1/posts", (req, res) => res.json({ data: [...posts.values()] }));

app.get("/api/v1/posts/:id", (req, res) => {
  const post = posts.get(Number(req.params.id));
  if (!post) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Post not found" } });
  res.json({ data: post });
});

app.post("/api/v1/posts", (req, res) => {
  const post = { id: nextId++, title: String(req.body.title ?? "") };
  posts.set(post.id, post);
  res.status(201).location("/api/v1/posts/" + post.id).json({ data: post });
});

app.patch("/api/v1/posts/:id", (req, res) => { /* find, merge allowed fields, save, return */ });
app.delete("/api/v1/posts/:id", (req, res) => { posts.delete(Number(req.params.id)); res.sendStatus(204); });

app.listen(5001);
§§§

Try it with §curl§ or an API client. This works, but a real service adds **validation**, **error handling**, a **database** and **authentication**: the next lessons.`, 5),
          lesson(G4, "rest-validation", "Validating requests", "Never trust the client; check shape, types and ranges.", ["Validation", "Security"],
`Validate **every** input: body, path parameters and query string. Do it **before** the business logic, in one place (a middleware), using a schema library such as **Zod**.

§§§ts
const CreatePost = z.object({
  title: z.string().trim().min(1).max(120),
  tags: z.array(z.string().min(1).max(30)).max(10).default([]),
}).strict();                                        // reject unknown fields

app.post("/posts", validate({ body: CreatePost }), createPost);
§§§

On failure return **422** with field-level details (or 400 for a malformed body). Also:
- **Coerce** query and path values (§"2"§ → §2§) explicitly.
- **Reject unknown fields** to prevent **mass assignment** (a client setting §isAdmin: true§).
- Check **limits** (string length, array size, body size).
- Validate **business rules** (uniqueness, allowed transitions) in the service and answer §409§ or §422§.

The schema doubles as your TypeScript type and your API documentation.`, 4, ["safe-validation", "validation-with-zod"]),
          lesson(G4, "rest-layered-structure", "Structuring the code", "Routes, controllers, services and repositories.", ["Architecture", "Express"],
`A growing API stays maintainable when each layer has one job:

- **Route**: maps method and path to a controller; lists middleware (validation, authentication).
- **Controller**: reads the validated request, calls a service, builds the HTTP response and status code.
- **Service**: business rules; knows nothing about HTTP.
- **Repository**: all database access.
- **DTOs and mappers**: the request and response shapes, and the conversion from database rows, so internals never leak.

§§§text
POST /posts  →  route → validate → authorize → controller → service.create() → repo.insert()
                                                     ↓
                                        mapper → response DTO → 201 + JSON
§§§

Benefits: you can test services without HTTP, swap the database layer, and find any piece of code by its name.`, 4, ["layered-architecture"]),
          lesson(G4, "rest-errors-in-code", "Error handling in code", "Throw typed errors, translate once.", ["Errors", "Express"],
`Inside services, **throw** errors that carry their meaning; one **global handler** turns them into responses.

§§§js
class AppError extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }
class NotFoundError extends AppError { constructor(what) { super(404, "NOT_FOUND", what + " not found"); } }

// service
const post = await repo.find(id);
if (!post) throw new NotFoundError("Post");

// last middleware: four parameters = error handler
app.use((err, req, res, next) => {
  if (err instanceof AppError) return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  logger.error({ err, requestId: req.id });
  res.status(500).json({ error: { code: "INTERNAL", message: "Something went wrong" } });
});
§§§

Express 4 does not catch rejected promises in async handlers: wrap them (an §asyncHandler§) or use Express 5. Keep the response shape identical for all errors.`, 4, ["express-error-middleware"]),
          lesson(G4, "rest-conditional-updates", "Concurrency: preventing lost updates", "ETags and If-Match for optimistic locking.", ["Design", "Reliability"],
`Two editors load the same article, both change it, both save: the second silently **overwrites** the first (a **lost update**).

**Optimistic concurrency** fixes it. Every resource carries a **version** (a number or an **ETag**). A client updates with the version it saw:

§§§http
PATCH /articles/17
If-Match: "v5"
§§§

If the stored version is still v5, the update succeeds and the version becomes v6. If someone else already saved (now v6), the server answers **§412 Precondition Failed§** (or §409§) and the client must reload and merge. A missing header on a resource that requires it can return **§428 Precondition Required§**.

It is "optimistic" because it assumes conflicts are rare and checks only at save time, instead of locking the record while someone edits.`, 4),

          // ------------------------------------------------------------------ 5. Security
          lesson(G5, "rest-authentication", "Authentication for APIs", "Cookies, tokens, API keys and OAuth.", ["Security", "Authentication"],
`How does the API know who is calling?

- **Session cookie** (httpOnly, Secure, SameSite): the browser sends it automatically. Best for your own website.
- **Bearer token (JWT)**: sent in §Authorization: Bearer …§. Common for mobile apps and service-to-service calls. Keep access tokens short-lived and refresh them.
- **API keys**: a long secret identifying an application or customer; send in a header, never in the URL; allow rotation and revocation.
- **OAuth 2.0 / OpenID Connect**: let users sign in with another provider, and let apps act **on a user's behalf** with limited scopes.

Always use **HTTPS**, hash stored secrets, return **401** for "not authenticated" and **403** for "not allowed", and don't reveal whether an account exists. The API must verify credentials on **every** request, because REST is stateless.`, 5, ["jwt-cookie-authentication", "what-is-a-jwt"]),
          lesson(G5, "rest-authorization", "Authorization: who may do what", "Check permissions on every endpoint and every object.", ["Security", "RBAC"],
`Authentication says **who**; authorization decides **what they may do**.

- **RBAC**: users have roles, roles have permissions; endpoints require a permission (§authorize("entry.delete")§). Check permissions, not role names.
- **Object-level checks**: even with the right permission, a user may only touch **their own** records. Skipping this is the number one API flaw (**BOLA / IDOR**: changing §/orders/17§ to §/orders/18§ and reading someone else's order).
- **Deny by default**: an endpoint with no rule should be closed.
- **Hide existence** when appropriate: return **404** instead of 403 for resources the caller must not even know about.
- **Mass assignment**: never copy request fields straight into a database update; whitelist them.
- Prevent **privilege escalation**: you cannot grant permissions you do not hold.

Enforce on the **server**; hiding buttons in the UI is not security.`, 5, ["authn-vs-authz", "rbac-permissions"]),
          lesson(G5, "rest-cors-and-csrf", "CORS and CSRF", "Cross-origin rules, and cookie-based attacks.", ["Security", "HTTP"],
`**CORS** (Cross-Origin Resource Sharing) is a **browser** rule: a page from one origin may call an API on another only if the API's response allows it with headers (§Access-Control-Allow-Origin§ and friends). For "complex" requests the browser first sends a **preflight** §OPTIONS§ request.

Do: allow a **specific list of origins**, never §*§ when cookies are used (§Allow-Credentials§), and keep the allowed methods and headers minimal. CORS does **not** protect your API from other servers or curl: it only restricts browsers.

**CSRF** (Cross-Site Request Forgery): a malicious site makes the victim's browser send a request that **automatically includes the victim's cookie**. Defences: **§SameSite=Lax/Strict§ cookies**, CSRF tokens for state-changing requests, checking the **Origin** header, and not accepting state changes on GET.

A neat way to avoid both for your own site: **proxy the API through the website** so the browser sees one origin.`, 5),
          lesson(G5, "rest-api-security-checklist", "An API security checklist", "The common attacks and their fixes.", ["Security"],
`- **Injection** (SQL, NoSQL, command): validate inputs, use **parameterised queries**/an ORM.
- **Broken authentication**: slow password hashes (bcrypt/argon2), lockout, short-lived tokens, rotation of refresh tokens.
- **Broken object-level authorization**: check ownership on every record.
- **Excessive data exposure**: return only the fields clients need; strip secrets.
- **Mass assignment**: whitelist writable fields.
- **No rate limiting**: limit login, search and public endpoints (§429§ + §Retry-After§).
- **Security misconfiguration**: HTTPS only, security headers (helmet), strict CORS, no debug output.
- **Resource exhaustion**: body-size limits, page-size caps, timeouts.
- **Logging and monitoring**: log security events, never log secrets or tokens; alert on anomalies.
- **Dependencies**: keep them updated and audited.

The OWASP **API Security Top 10** is the standard reference to study.`, 5),

          // ------------------------------------------------------------------ 6. Performance
          lesson(G6, "rest-caching", "HTTP caching", "Cache-Control, ETag and conditional requests.", ["Caching", "Performance"],
`HTTP has caching built in; REST APIs benefit hugely from it.

- **§Cache-Control: public, max-age=60§**: browsers and CDNs may reuse the response for 60 seconds. **§private§** means only the user's own browser; **§no-store§** means never keep it (sensitive data).
- **§ETag§**: a fingerprint of the response. The client repeats the request with **§If-None-Match: "abc"§**; if nothing changed the server answers **§304 Not Modified§** with no body, saving bandwidth.
- **§Last-Modified§** / **§If-Modified-Since§** do the same with a date.
- **§Vary§** names the request headers that change the response (§Vary: Cookie§), so a cache never serves one user's response to another.

Only **GET** responses are normally cached. Personalised responses must not be shared-cacheable. Decide the freshness window by how stale the data may be, and combine with server-side caches (Redis) for expensive queries.`, 5, ["http-caching", "http-caching-headers"]),
          lesson(G6, "rest-rate-limiting", "Rate limiting and quotas", "Protect the API and be fair to every client.", ["Security", "Reliability"],
`Without limits, one buggy client or one attacker can take the API down for everyone.

- Count requests **per key** (user id when known, else IP) in a **window**; over the limit, answer **§429 Too Many Requests§** with **§Retry-After§**.
- Algorithms: **fixed window** (simple, burst at the edge), **sliding window**, **token bucket** (steady rate with allowed bursts).
- Use a **shared store** (Redis) so the limit holds across several servers.
- Apply **stricter limits** to login, password reset and expensive search endpoints.
- Tell clients where they stand with headers such as §RateLimit-Limit§, §RateLimit-Remaining§, §RateLimit-Reset§.
- Different **plans** can have different quotas.

On the client side, respect §Retry-After§ and use **exponential backoff with jitter** when retrying.`, 4, ["rate-limiting-algorithms"]),
          lesson(G6, "rest-timeouts-and-retries", "Timeouts, retries and resilience", "Failures are normal; plan for them.", ["Reliability"],
`Networks fail and servers restart. A reliable client and server both prepare for it.

**Clients**
- Set a **timeout** on every request; never wait forever.
- **Retry** only calls that are safe or idempotent, only on errors that may be temporary (network errors, 502/503/504, 429), with **exponential backoff and jitter**, and a **maximum** number of attempts.
- Use **idempotency keys** for retried POSTs.

**Servers**
- Set timeouts on calls to **other services** and the database.
- A **circuit breaker** stops calling a failing dependency for a while.
- **Health endpoints** (§/health§ for "alive", §/health/ready§ for "ready for traffic") let the platform route around trouble.
- **Graceful shutdown**: finish in-flight requests when restarting.
- Return **503 with Retry-After** during maintenance.`, 4),
          lesson(G6, "rest-webhooks", "Webhooks", "Let the server call you when something happens.", ["Design", "Integration"],
`Polling ("has it finished yet?") wastes requests. A **webhook** reverses the direction: the client registers a URL, and the server sends an HTTP POST to it when an event occurs (a payment succeeded, an export is ready).

Doing it well:
- **Sign** each delivery (an HMAC of the body with a shared secret in a header) so the receiver can **verify** it came from you.
- Include an **event id** and timestamp so receivers can **de-duplicate** and reject old replays.
- **Retry** failed deliveries with backoff, and expose a delivery log.
- Receivers should answer **2xx quickly**, then process in the background, and treat events as **at least once** (idempotent handling).
- Never trust the payload blindly: verify the signature, then fetch the current state if needed.`, 4),

          // ------------------------------------------------------------------ 7. Documenting and testing
          lesson(G7, "rest-openapi-swagger", "Documenting with OpenAPI and Swagger", "A machine-readable description of your API.", ["Documentation", "Swagger"],
`**OpenAPI** is the standard format for describing REST APIs: paths, methods, parameters, request and response schemas, auth. **Swagger UI** turns that description into an interactive page where developers can read and **try** endpoints.

§§§yaml
paths:
  /posts/{id}:
    get:
      summary: Get one post
      parameters: [{ name: id, in: path, required: true, schema: { type: string } }]
      responses:
        "200": { description: The post }
        "404": { description: Not found }
§§§

Hand-written docs go out of date. Better: **generate** the OpenAPI document from the same schemas that validate requests (§zod-to-openapi§, NestJS decorators, FastAPI does it automatically). Then the docs cannot disagree with the code. Group endpoints, describe auth and the error format once, and add examples. The document also feeds client SDK generators and contract tests.`, 4, ["openapi-from-zod"]),
          lesson(G7, "rest-testing-apis", "Testing APIs", "From curl to automated tests.", ["Testing"],
`**Manual**: §curl§, Postman, Insomnia or the Swagger UI for exploring.

§§§bash
curl -i -X POST http://localhost:5001/api/v1/posts \\
  -H "Content-Type: application/json" -d '{"title":"Hello"}'
§§§

**Automated**:
- **Unit tests** for services and validators (no HTTP).
- **Integration tests** call the real app (**supertest** drives an Express app in memory) against a **test database**, checking status codes, bodies and headers.
- **Contract tests** verify the API still matches its OpenAPI description.
- **Load tests** (k6, autocannon) find limits before users do.

Test the **unhappy paths** too: invalid input (422), missing auth (401), wrong role (403), unknown id (404), duplicates (409), and repeated calls (idempotency). Each test creates its own data so tests run in any order.`, 4, ["testing-node-apps"]),
          lesson(G7, "rest-observability", "Logging, metrics and tracing", "Know what your API is doing in production.", ["Operations"],
`When something breaks you need evidence:

- **Structured logs** (JSON) with a **request id**, method, path, status, duration and user id (never passwords or tokens). The same request id is returned in error responses so a user report leads straight to the log lines.
- **Metrics**: request rate, error rate, **latency percentiles** (p50, p95, p99: averages hide slow tails), saturation (CPU, memory, connections).
- **Tracing**: follow one request across services (OpenTelemetry).
- **Alerts** on symptoms users feel (error rate, slow responses), not on every blip.
- **Audit logs** for sensitive actions: who changed what, when.

Pick the four "golden signals": **latency, traffic, errors, saturation**.`, 4, ["structured-logging-pino"]),

          // ------------------------------------------------------------------ 8. Beyond REST
          lesson(G8, "rest-vs-rpc-graphql-grpc", "REST, GraphQL, gRPC and RPC", "Choosing the right style.", ["Architecture"],
`- **REST**: resources + HTTP verbs. Great for public APIs and CRUD: simple, cacheable, tooling everywhere. Weakness: **over/under-fetching** and many round trips.
- **GraphQL**: one endpoint; the client asks for **exactly the fields** it needs, across related data, in one request. Great for varied clients. Costs: harder HTTP caching, N+1 query risk, complexity limits and security hardening.
- **gRPC**: binary Protocol Buffers over HTTP/2, strongly typed contracts, streaming. Great for **service-to-service** calls; poorer browser support.
- **RPC/JSON-RPC**: call named functions (§POST /createInvoice§). Fine for internal action-heavy APIs.

Rule of thumb: **REST by default**; GraphQL when many different clients need flexible shapes; gRPC between internal services; WebSockets or Server-Sent Events for live data.`, 4, ["rest-vs-graphql"]),
          lesson(G8, "rest-realtime-options", "Real-time: polling, SSE and WebSockets", "When request-response is not enough.", ["Architecture", "Real-time"],
`REST is request-response: the client must ask. For live updates:

- **Polling**: ask every few seconds. Simple, wasteful, delayed.
- **Long polling**: the server holds the request open until there is news.
- **Server-Sent Events (SSE)**: one long-lived HTTP response where the server **pushes** events to the browser. One direction, automatic reconnect, works through most proxies. Ideal for notifications and progress.
- **WebSockets**: a **two-way** persistent connection. Ideal for chat and collaborative apps, but needs more infrastructure (sticky routing, heartbeats, reconnect logic).
- **Webhooks**: server-to-server callbacks.

Use the simplest one that meets the need, and keep REST for the commands and the initial state.`, 3),

          // ------------------------------------------------------------------ 9. REST in PrepHub
          lesson(G9, "prephub-two-apis", "PrepHub: a public API and a management API", "Same data, two audiences, different rules.", ["Architecture", "REST"],
`PrepHub splits its API in two:

- **Delivery API** (§/api/v1/delivery/…§): **public, read-only**. Returns only published content, as **slugs and summaries** (no internal ids or audit fields), with Markdown already converted to **sanitized HTML**. It sends cache headers and ETags so browsers and the website can reuse responses.
- **Management API** (§/api/v1/management/…§): **authenticated CRUD** for editors and admins. Every write is permission-checked, validated and written to the **audit log**.

They use **different DTOs**, because the public never needs status fields or ids and staff do. One rule decides visibility everywhere: a hidden thing answers **404**, not 403, so existence is not revealed. Auth endpoints (§/api/v1/auth/…§) handle login, refresh, logout and passwords.`, 4, ["rest-authorization"]),
          lesson(G9, "prephub-rest-conventions", "PrepHub: the conventions it follows", "Envelope, errors, pagination, validation and docs.", ["REST", "Design"],
`- **Envelope**: every success is §{ success: true, data, meta? }§; every failure is §{ success: false, error: { code, message, details?, requestId } }§.
- **Status codes**: 201 for creates, 204 for deletes, 401/403 for auth, 404 for missing or hidden, 409 for conflicts (a duplicate slug, a non-empty category), 422 for invalid input, 429 reserved for rate limiting.
- **Validation**: Zod schemas for body, params and query; unknown fields are rejected.
- **Pagination**: page and limit (max 100) for tables, **cursor** for the audit log.
- **Actions as sub-resources**: §POST /entries/{id}/publish§, §POST /tags/{id}/merge§, §POST …/reorder§.
- **Safe deletes**: deleting something with children needs an explicit §?cascade=true§.
- **PATCH** for updates; the response returns the updated resource.
- **Docs**: Swagger UI at §/api-docs§, generated from the same Zod schemas, grouped into Public, Auth and Admin.`, 4, ["rest-error-format", "rest-status-codes"]),
        ],
      },
    ],
  },
];

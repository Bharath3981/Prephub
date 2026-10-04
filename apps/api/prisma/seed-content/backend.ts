import { q, questions, type CategoryDef } from "./types.js";

/** Node.js (event loop, errors, performance), REST APIs and JWT/authentication. */
export const backend: CategoryDef[] = [
  {
    slug: "node-js",
    name: "Node.js",
    description: "",
    sections: [
      questions("How Node schedules work, and the questions that follow from it.", [
        q("event-loop-phases", "What are the phases of the Node event loop?", "Timers, pending callbacks, poll, check, close, with microtasks in between.", "HARD", ["Event Loop"],
`Each loop iteration visits phases in order: **timers** (setTimeout/setInterval) → pending callbacks → **poll** (I/O) → **check** (setImmediate) → close callbacks.

Between callbacks Node empties the **microtask queues**: §process.nextTick§ first, then promise callbacks. That is why a resolved promise runs before a §setTimeout(0)§.`, ["Why can setTimeout(0) and setImmediate run in either order?"], ["explain-the-event-loop", "nexttick-vs-setimmediate"]),
        q("microtasks-vs-macrotasks", "Microtasks vs macrotasks", "Promise callbacks jump the queue ahead of timers and I/O.", "MEDIUM", ["Event Loop", "Async"],
`**Macrotasks**: timers, I/O callbacks, setImmediate. One runs per loop step.
**Microtasks**: promise callbacks, queueMicrotask, nextTick. **All** of them run after the current task, before the next macrotask.

Danger: a microtask that keeps scheduling microtasks **starves** I/O and timers.`),
        q("is-node-single-threaded", "Is Node.js single-threaded?", "Your JavaScript is; the runtime is not.", "MEDIUM", ["Event Loop", "Performance"],
`Your code runs on **one thread**, but libuv has a **thread pool** (default 4) for file system, DNS lookups, crypto and zlib, and the OS handles network I/O asynchronously.

For CPU-bound JavaScript use **worker threads**; for more cores use the **cluster** module or several processes behind a load balancer.`),
        q("starving-the-event-loop", "How would you detect that the event loop is blocked?", "Measure the delay between when a timer should fire and when it does.", "HARD", ["Event Loop", "Performance"],
`Symptoms: every endpoint gets slow at once, CPU of one core at 100%.

Measure **event loop lag**: §perf_hooks.monitorEventLoopDelay()§ or a timer that compares expected and actual time. Find the culprit with a CPU profile (§node --prof§, §--inspect§, clinic.js flamegraphs).`, [], ["blocking-the-event-loop"]),
      ], "event-loop", "Event Loop"),
      questions("Handling errors the way production Node services do.", [
        q("operational-vs-programmer-errors", "Operational vs programmer errors", "Expected failures are handled; bugs should crash.", "MEDIUM", ["Errors"],
`**Operational errors** happen in a correct program: invalid input, network down, file missing. Handle them: return a 4xx/5xx, retry, fall back.

**Programmer errors** are bugs: reading a property of §undefined§, wrong argument types. You cannot recover safely; log, let the process exit and have a supervisor restart it.`),
        q("express-error-middleware", "How do you handle errors in Express?", "One error-handling middleware at the end, fed by next(err).", "EASY", ["Errors", "Express"],
`An error middleware has **four arguments** (§err, req, res, next§) and is registered **last**. Routes pass errors to it with §next(err)§. In Express 4, async handlers must be wrapped (an §asyncHandler§) so rejected promises reach §next§.

The handler maps known error classes to status codes and returns a consistent JSON body with a request id; unknown errors become a generic 500 and are logged.`),
        q("unhandled-rejections", "What happens on an unhandled promise rejection or uncaught exception?", "Modern Node crashes on both, and that is deliberate.", "MEDIUM", ["Errors"],
`Since Node 15 an unhandled rejection **terminates the process**. An uncaught exception does too. After one, state may be corrupt, so the safe pattern is: log it, finish or drop in-flight work, **exit**, and let PM2, Docker or Kubernetes restart the process.

Do not swallow them in a catch-all handler and carry on.`),
        q("custom-error-classes", "Why create custom error classes?", "So the handler can decide status and message from the type.", "EASY", ["Errors"],
`A base §AppError§ with §status§, §code§ and §isOperational§, plus subclasses (§NotFoundError§, §ValidationError§), lets the global handler translate **any** thrown error into the right response without a chain of §if§ statements in every route.`),
        q("async-error-handling", "try/catch with async/await vs .catch()", "Both work; the pitfall is the one you forget.", "EASY", ["Errors", "Async"],
`§await§ inside §try/catch§ catches the rejection like a synchronous throw. §.catch()§ handles it on the promise chain. Pitfalls: **forgetting §await§** (the rejection escapes the try block) and **forgotten promises** (fire-and-forget calls with no §.catch§ cause unhandled rejections).`),
      ], "error-handling", "Error Handling"),
      questions("Making Node services fast, and proving it.", [
        q("node-performance-checklist", "How would you speed up a slow Node API?", "Measure first, then remove the biggest cost.", "HARD", ["Performance"],
`1. **Measure**: percentiles, profiler, slow-query logs. Do not guess.
2. **Database**: add indexes, kill N+1 queries, select only needed columns, paginate.
3. **Cache** repeated reads (HTTP cache headers, Redis).
4. **Do less per request**: stream large responses, compress, avoid blocking work.
5. **Scale out**: several processes (cluster/containers), a load balancer, queues for slow jobs.`, [], ["blocking-the-event-loop"]),
        q("n-plus-one-query", "What is the N+1 query problem?", "One query for a list, then one more for each item.", "MEDIUM", ["Performance", "Database"],
`Loading 50 posts and then fetching each post's author in a loop makes **51 queries**. Fix by loading related rows in one go: a join, §include§ in Prisma, or a batched §WHERE id IN (...)§ query (what DataLoader does in GraphQL).`),
        q("cluster-vs-worker-threads", "Cluster vs worker threads", "Cluster scales request handling; workers offload CPU work.", "MEDIUM", ["Performance"],
`**Cluster** (or PM2) runs several Node **processes** sharing a port, to use all CPU cores for requests. **Worker threads** run extra JavaScript threads **inside** one process that can share memory, ideal for CPU-heavy tasks (image processing, parsing) without blocking the event loop.`),
        q("streams-and-backpressure", "Why use streams, and what is backpressure?", "Process data piece by piece without loading all of it.", "HARD", ["Performance", "Streams"],
`Reading a 2 GB file with §readFile§ needs 2 GB of memory; a **stream** handles it in small chunks. **Backpressure** is the signal that the consumer is slower than the producer: §write()§ returns §false§ and you wait for §drain§. §pipeline()§ handles it for you, including cleanup on errors.`, [], ["streams"]),
        q("compression-and-keepalive", "Cheap wins for API performance", "Compression, keep-alive, and pagination.", "EASY", ["Performance"],
`- gzip/brotli responses (§compression§ or the reverse proxy),
- HTTP keep-alive and HTTP/2 to avoid reconnecting,
- paginate and limit page size,
- return only the fields the client needs,
- cache with ETag / Cache-Control so repeats cost a 304.`),
      ], "performance", "Performance"),
    ],
  },
  {
    slug: "rest-apis",
    name: "REST APIs",
    description: "Designing HTTP APIs that clients can rely on: methods, status codes, pagination and versioning.",
    sections: [
      questions("REST design questions with answers you can say out loud.", [
        q("put-vs-patch", "PUT vs PATCH", "Replace the whole thing, or change part of it.", "EASY", ["REST", "HTTP"],
`**PUT** replaces the resource with the body you send (missing fields are cleared) and is idempotent. **PATCH** applies a partial change. Most real update endpoints are PATCH, because clients rarely have the whole object.`),
        q("idempotency", "What does idempotent mean, and which methods are?", "Repeating the request has the same effect as doing it once.", "MEDIUM", ["REST", "HTTP"],
`GET, PUT, DELETE (and HEAD, OPTIONS) are idempotent; **POST is not**; PATCH depends on how it is defined. It matters because networks fail: clients retry, and a retried POST can create duplicates. Fix with an **idempotency key** header that the server remembers for a while (payment APIs do this).`),
        q("http-status-codes", "Which status codes would you use for common cases?", "Be specific; the code is part of the contract.", "EASY", ["REST", "HTTP"],
`200 OK, **201** Created (with a Location header), **204** No Content, 304 Not Modified; **400** malformed, **401** not authenticated, **403** authenticated but not allowed, **404** not found, **409** conflict (duplicate, version clash), **422** validation failed, **429** too many requests; **500** server bug, **503** unavailable.

401 vs 403 is the favourite follow-up: 401 means "who are you?", 403 means "I know you, and no".`),
        q("pagination-offset-vs-cursor", "Offset vs cursor pagination", "Pages by number, or by 'everything after this item'.", "MEDIUM", ["REST", "Database"],
`**Offset** (§?page=3&limit=20§) is simple and allows jumping to a page, but gets slow on big tables and skips or repeats rows when data changes. **Cursor** (§?after=<id>§) uses an indexed position: fast at any depth and stable under inserts, but you can only move next/previous.

Use cursors for feeds and logs, offsets for small admin tables.`),
        q("api-versioning", "How do you version an API?", "Prefer additive changes; version when you must break.", "MEDIUM", ["REST"],
`Common styles: **URL** (§/api/v1/...§, the simplest and most visible), a **header** (§Accept: application/vnd.app.v2+json§), or a query parameter. First try to avoid breaking changes: add fields, never rename or remove them. When you must break, ship a new version and deprecate the old one with a date.`),
        q("rest-vs-graphql", "REST vs GraphQL", "Many fixed endpoints versus one flexible query endpoint.", "MEDIUM", ["REST"],
`REST: resources and standard HTTP caching, simple tooling, but over- or under-fetching. GraphQL: the client asks for exactly the fields it needs in one request, but caching, rate limiting and N+1 queries need more care. For a straightforward CRUD API, REST is usually the simpler choice.`),
        q("safe-validation", "Where should validation happen?", "At the edge, on the server, always.", "EASY", ["REST", "Security"],
`Client-side checks are for user experience only; **the server must validate every input** (shape, types, ranges) before it touches business logic, using a schema library such as Zod, and return a 422 with per-field messages. Never trust the client.`),
      ]),
    ],
  },
  {
    slug: "jwt-authentication",
    name: "JWT & Authentication",
    description: "Sessions, tokens, cookies and the security questions that go with them.",
    sections: [
      questions("Authentication questions with practical answers.", [
        q("what-is-a-jwt", "What is a JWT and how is it verified?", "A signed, base64url-encoded JSON token: header.payload.signature.", "EASY", ["JWT", "Security"],
`A JWT has three parts: **header** (algorithm), **payload** (claims such as §sub§, §exp§), **signature**. The server signs header+payload with a secret (HS256) or private key (RS256). To verify, it recomputes the signature and checks §exp§.

The payload is only **encoded, not encrypted**: anyone can read it, so never put secrets in it.`, ["What is the alg: none attack?", "HS256 vs RS256?"]),
        q("jwt-storage", "Where should the browser store a JWT?", "httpOnly cookies beat localStorage for XSS safety.", "MEDIUM", ["JWT", "Security"],
`**localStorage** is readable by any script, so an XSS bug leaks the token. An **httpOnly, Secure, SameSite cookie** cannot be read by JavaScript, but the browser sends it automatically, which brings **CSRF** risk, handled with SameSite=Lax/Strict and CSRF tokens for risky cases.`, ["Explain CSRF", "What does SameSite do?"]),
        q("jwt-revocation", "How do you revoke a JWT?", "You cannot, so make it short-lived or check a server-side record.", "HARD", ["JWT", "Security"],
`A signed JWT is valid until §exp§. Options: keep access tokens **short (5-15 min)** with a revocable **refresh token** stored hashed in the database; maintain a **denylist** of token ids; or tie each token to a **session row** and check it on each request (instant revocation, one lookup per request).`, [], ["access-and-refresh-tokens"]),
        q("refresh-token-rotation", "What is refresh-token rotation and reuse detection?", "Every refresh issues a new token and invalidates the old one.", "HARD", ["JWT", "Security"],
`On each refresh the server returns a **new** refresh token and marks the old one used. If an **already used** token appears again, someone copied it (the thief or the user is replaying), so the server revokes the whole session family and forces a new login.`, [], ["access-and-refresh-tokens"]),
        q("password-hashing", "How should passwords be stored?", "Slow, salted hashes: bcrypt, scrypt or argon2.", "EASY", ["Security"],
`Never store passwords or fast hashes (MD5, SHA-256). Use a **slow, salted** algorithm designed for passwords: **bcrypt**, scrypt or argon2. The cost factor makes brute force expensive and the per-password salt defeats rainbow tables. Compare with the library's constant-time function.`),
        q("session-vs-jwt", "Sessions vs JWT: how do you choose?", "Server-side state is simple and revocable; tokens scale statelessly.", "MEDIUM", ["JWT", "Security"],
`**Sessions**: an opaque id in a cookie, data in a store such as Redis. Easy to revoke, but each request needs the store. **JWT**: self-contained, so services can verify without a lookup, but hard to revoke.

A common hybrid (used in this project): a short JWT for access plus a server-side session for revocation.`),
        q("authn-vs-authz", "Authentication vs authorization (and RBAC)", "Who are you, versus what may you do.", "EASY", ["Security", "RBAC"],
`**Authentication** proves identity (login). **Authorization** decides access. **RBAC** assigns permissions to roles and roles to users. Check **permissions** in code (§can("entry.publish")§), not role names, so roles can change without touching the code.`),
      ]),
    ],
  },
];

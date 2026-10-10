import { iq, interviewSection } from "./interview.js";
import type { CategoryDef } from "./types.js";

/** Node.js interview questions (rewritten; the numbers were measured by running the code). */
export const nodeInterview: CategoryDef[] = [
  {
    slug: "node-js",
    name: "Node.js",
    description: "",
    sections: [
      interviewSection("Node.js interview questions with measured examples and answers you can say out loud.", [
        iq("1. How Node.js works", "is-node-single-threaded", "How does Node.js handle many requests with a single thread?", "One JavaScript thread runs your code while the event loop and the OS handle waiting I/O; CPU-heavy work blocks everyone.", "MEDIUM", ["Event loop", "Concurrency", "libuv"],
`Node runs your JavaScript on one thread, but I/O such as network, files and databases is handed to the operating system or libuv's thread pool, so while a request waits the thread serves other requests. The event loop picks up each callback when its I/O finishes. This scales for I/O-bound work, but any long synchronous or CPU-heavy code blocks every request until it finishes, so heavy work goes to worker threads, other processes or a queue.`,
`**The model**
- **One JavaScript thread** runs your code, the event loop and all callbacks.
- **libuv** and the OS do the waiting: sockets use the OS's non-blocking mechanisms (epoll, kqueue, IOCP); file system, DNS lookups, crypto (§pbkdf2§, §scrypt§) and compression run on a **thread pool** (4 threads by default, §UV_THREADPOOL_SIZE§ to change).
- When the I/O finishes, a callback is queued; the event loop runs it when the stack is empty.
§§§text
request A arrives -> your handler starts a DB query (async) -> thread is free
request B arrives -> handled while A waits
DB answers A     -> callback runs -> response sent
§§§

**Measured (a plain §http§ server, 100 concurrent requests)**
| Handler | Time for all 100 | Why |
|---|---|---|
| **Waits 100 ms asynchronously** (like a DB call) | **about 140 ms** | The waits overlap; the thread is idle during them |
| **20 ms of synchronous CPU work** | **about 2,016 ms** | The work runs one request at a time (100 x 20 ms) and each request waits for those before it |
The same machine, the same count of requests: **I/O-bound work scales, CPU-bound work serialises.**

**What blocks the loop (avoid in request handlers)**
- Heavy loops, large §JSON.parse§ / §JSON.stringify§, synchronous APIs (§readFileSync§, §execSync§, §pbkdf2Sync§), catastrophic regular expressions (ReDoS), big sorts, image or PDF generation, long-running encryption.
- **Symptoms:** high latency for every endpoint at once, health checks timing out, event-loop lag. Measure it with §perf_hooks.monitorEventLoopDelay()§ or APM.

**How to use more than one core, or move heavy work out**
| Option | Use for |
|---|---|
| **Worker threads** (§worker_threads§) | CPU-bound tasks inside one process (image processing, parsing); share memory with §SharedArrayBuffer§ |
| **Cluster / PM2 / several containers** | Scale the whole app across cores or machines (each process has its own loop) behind a load balancer |
| **Child processes** | Run another program or isolate risky work |
| **Queue and worker** (SQS, BullMQ) | Slow or heavy jobs triggered by a request: respond fast, process in the background |
| **Native add-ons, WASM, another service** | Genuinely compute-heavy components |

**Real-time example**
A report endpoint that builds a large PDF synchronously froze the whole API for several seconds. Fix: the endpoint enqueues a job (SQS) and returns §202 Accepted§ with a job id; a separate worker process builds the PDF and uploads it to S3; the client polls or is notified. PrepHub's background work (webhooks, content delivery jobs) follows the queue-and-worker shape.

**Is Node "single-threaded"? The precise answer**
Your JavaScript is, the **runtime is not**: libuv's thread pool, V8's garbage collector threads and worker threads exist. "Single-threaded event loop with a pool for blocking operations."

**Common mistakes**
- Doing CPU work or sync I/O inside handlers.
- Assuming async means parallel CPU work (it only overlaps waiting).
- One Node process on a 16-core machine with no clustering.
- Not monitoring event-loop lag.
- Forgetting the thread pool is shared (many parallel crypto or fs calls can queue behind each other).

**One-line answer:** one JS thread plus non-blocking I/O handles many waiting requests; CPU-heavy work blocks everyone, so offload it.`,
          ["What blocks the event loop and how would you detect it?", "What is the libuv thread pool and which operations use it?", "Worker threads vs cluster vs child processes: when each?", "How would you handle a CPU-heavy endpoint?", "Why can Node handle 10,000 idle connections but not 100 heavy computations?"], ["explain-the-event-loop", "express-middleware"]),
        iq("2. Express and APIs", "express-middleware", "What is middleware in Express? Show authentication and error middleware", "Functions that run in order on the request, can end it or call next(), and four-argument functions handle errors.", "MEDIUM", ["Express", "Middleware"],
`Express middleware is a function (req, res, next) that runs in the order it was registered: it can read or change the request and response, end the response, or call next() to pass control on. A middleware with four arguments (err, req, res, next) is an error handler. Authentication, parsing, logging, CORS, validation and rate limiting are all middleware, and the order is part of the design.`,
`**How a request flows**
§§§text
request -> logger -> cors -> express.json() -> auth -> route handler -> response
                                                   \\-> next(err) -> error middleware -> error response
§§§
- **§app.use(fn)§** applies to all requests (or a path prefix); **§app.get(path, mw1, mw2, handler)§** applies to one route; **§router.use(...)§** to a group of routes.
- A middleware must either **send a response** or **call §next()§**; if it does neither the request hangs.
- Calling **§next(err)§** (or throwing in sync code) skips to the next **error-handling** middleware.

**Types**
| Kind | Example |
|---|---|
| **Application and router level** | §app.use(requestId)§ |
| **Route level** | §app.get("/me", requireAuth, handler)§ |
| **Built in** | §express.json()§, §express.urlencoded()§, §express.static()§ |
| **Third party** | §cors§, §helmet§, §cookie-parser§, §express-rate-limit§, §pino-http§ |
| **Error handling (4 arguments)** | §(err, req, res, next) => ...§ |

**Authentication middleware (run and verified)**
§§§ts
import type { NextFunction, Request, Response } from "express";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.access_token ?? req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = verifyAccessToken(token);          // throws on a bad or expired token
    next();                                       // continue to the next handler
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

app.get("/me", requireAuth, (req, res) => res.json({ user: req.user }));
§§§
Tested: the route returned **401** without the header and **200 with the user** when the header was valid, and the first middleware ran before it (§order§ showed §["logger"]§).

**Authorization middleware (a factory)**
§§§ts
const requirePermission = (perm: string) => (req: Request, res: Response, next: NextFunction) =>
  req.user?.permissions.includes(perm) ? next() : res.status(403).json({ error: "Forbidden" });
app.delete("/entries/:id", requireAuth, requirePermission("content.delete"), removeEntry);
§§§

**Error-handling middleware (registered last)**
§§§ts
app.use((req, res) => res.status(404).json({ error: "Not found" }));          // 404 after all routes

app.use((err: Error & { status?: number }, req: Request, res: Response, _next: NextFunction) => {
  const status = err.status ?? 500;
  if (status >= 500) logger.error({ err, path: req.path });                    // log server errors with context
  res.status(status).json({ error: status >= 500 ? "Internal server error" : err.message });   // never leak internals
});
§§§
- It **must have four parameters** (Express recognises error handlers by arity) and be registered **after** the routes.
- A sync §throw§ inside a handler reaches it (tested: **500**); async errors need extra handling (see the next question).

**Why order matters**
§express.json()§ before the routes that read §req.body§; CORS and security headers first; auth before protected routes; rate limiting early; the 404 and error handlers last. A common bug: registering a body parser after the route.

**Real-time example (PrepHub's API, in order)**
§requestId§ (first, so everything after can use §req.id§) -> §httpLogger§ -> the Swagger docs -> §securityHeaders§ (helmet) -> §corsPolicy§ (an allow-list of origins, with credentials) -> §express.json({ limit: "100kb" })§ (rejects oversized bodies) -> §cookieParser()§ -> the routes (each protected route adds §protect§ and a permission check, and every handler is wrapped in §asyncHandler§) -> §notFoundHandler§ -> §errorHandler§ (last). Permissions, not role names, are checked.

**Common mistakes**
- Forgetting §next()§ (request hangs) or calling it after sending a response (the "headers already sent" error).
- Error handler with three arguments (treated as normal middleware).
- Registering middleware in the wrong order.
- Heavy synchronous work in middleware.
- Putting business logic in middleware instead of services.

**One-line answer:** middleware is a function in the request pipeline that handles, ends or forwards the request; four-argument middleware handles errors; order is the design.`,
          ["What happens if middleware doesn't call next() or send a response?", "How does Express know a function is an error handler?", "Why does middleware order matter? Give an example.", "How would you make a reusable permission-check middleware?", "What is the difference between app.use and app.get?"], ["express-error-middleware", "secure-a-node-express-api"]),
        iq("2. Express and APIs", "express-error-middleware", "How do you handle errors in async Express routes?", "In Express 4 a rejected promise is not caught: wrap handlers or forward with next(err); Express 5 forwards rejections itself.", "MEDIUM", ["Express", "Error handling", "async"],
`In Express 4 only synchronous throws reach the error middleware; a rejected promise in an async handler is not caught, so the request hangs and Node logs an unhandled rejection. I wrap async handlers so they call next(err), or use Express 5 which forwards rejected promises automatically, and I keep one central error handler that maps operational errors to responses and logs unexpected ones.`,
`**The problem (run on Express 4.22)**
§§§ts
app.get("/async-bad", async () => { throw new Error("boom"); });   // rejected promise, nobody catches it
§§§
Result of the test: **no response after 1.5 seconds (the request hangs)** and Node reported an **unhandled rejection**. A synchronous §throw§ in a normal handler returned **500** through the error middleware.

**Fix 1: a wrapper**
§§§ts
const asyncHandler = (fn: RequestHandler): RequestHandler => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

app.get("/orders/:id", asyncHandler(async (req, res) => {
  const order = await orders.find(req.params.id);
  if (!order) throw new NotFoundError("Order not found");     // reaches the error middleware
  res.json(order);
}));
§§§
Tested: the wrapped async route returned **500** through the central handler.

**Fix 2: try/catch with next**
§§§ts
app.get("/x", async (req, res, next) => { try { /* ... */ } catch (e) { next(e); } });
§§§
Correct but repetitive.

**Fix 3: Express 5 (or §express-async-errors§ on 4)**
Express 5 forwards a rejected promise or thrown error from an async handler to the error middleware, so the wrapper is not needed. (Check which major version your project uses; PrepHub's API runs Express 4.22 and wraps its handlers.)

**A central error strategy**
§§§ts
class AppError extends Error { constructor(public status: number, message: string, public code?: string) { super(message); } }
class NotFoundError extends AppError { constructor(msg = "Not found") { super(404, msg, "NOT_FOUND"); } }
class ValidationError extends AppError { constructor(public issues: unknown) { super(422, "Validation failed", "VALIDATION"); } }

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  logger.error({ err, requestId: req.id }, "unexpected error");           // programmer error or outage
  res.status(500).json({ error: { code: "INTERNAL", message: "Something went wrong" } });
});
§§§
- **Operational errors** are expected runtime problems (validation failed, not found, upstream timeout): map to 4xx or 502/503 and return a clear message.
- **Programmer errors** are bugs (a §TypeError§ from §undefined§): log with context, return a generic 500, alert, and after an uncaught exception **restart the process** (state may be corrupt).
- **Custom error classes** carry status and code, so handlers do not repeat that logic; the format is consistent for clients.

**Process-level safety nets**
§§§ts
process.on("unhandledRejection", (reason) => { logger.fatal({ reason }, "unhandled rejection"); process.exit(1); });
process.on("uncaughtException", (err) => { logger.fatal({ err }, "uncaught exception"); process.exit(1); });
§§§
Let the orchestrator (ECS, Kubernetes, PM2) restart the process; **never** keep running after an uncaught exception. Combine with **graceful shutdown** (stop accepting connections, finish in-flight requests, close the database).

**Real-time example**
A payments endpoint: a validation failure returns **422** with field issues, a missing order returns **404**, a timeout from the payment provider returns **502** and is logged with the request id and retried by a worker, and an unexpected bug returns a generic **500** while the full stack goes to the logs and the alerting system.

**Common mistakes**
- Async handlers with no catch (hung requests).
- Swallowing errors with an empty §catch§.
- Leaking stack traces or SQL errors to clients.
- Returning 200 with an error body, or 500 for client mistakes.
- Continuing after §uncaughtException§.

**One-line answer:** forward async errors to next (wrapper, try/catch or Express 5), centralise handling, separate operational from programmer errors, and restart on uncaught ones.`,
          ["Why does an async error hang the request in Express 4?", "What is the difference between operational and programmer errors?", "How do you design custom error classes?", "What should you do on uncaughtException?", "How does Express 5 change error handling?"], ["express-middleware", "secure-a-node-express-api"]),
        iq("2. Express and APIs", "pagination-offset-vs-cursor-node", "Implement pagination in an API: offset vs cursor", "Offset pagination is simple but slows down and shifts with data changes; cursor (keyset) pagination is fast and stable.", "MEDIUM", ["Pagination", "SQL", "Performance"],
`Offset pagination uses limit and offset (page numbers): it is easy and lets users jump to a page, but the database must walk past all skipped rows, so deep pages get slow, and inserts between requests make rows repeat or vanish. Cursor (keyset) pagination asks for the rows after the last one you saw, using an indexed sort key, so every page costs the same and results are stable; the price is no jumping to an arbitrary page.`,
`**Offset pagination**
§§§sql
SELECT * FROM items ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 150000;
§§§
- API: §GET /items?page=7501&limit=20§ (or §offset§). Response includes §total§, §page§, §pageSize§ (the §count(*)§ can itself be expensive).
- **Pros:** trivial, page numbers, jump to any page, easy UI (page buttons).
- **Cons:** cost grows with the offset (the database reads and discards 150,000 rows), and the data **shifts** while the user pages.

**Cursor (keyset) pagination**
§§§sql
SELECT * FROM items
WHERE (created_at, id) < ($1, $2)          -- the last row of the previous page
ORDER BY created_at DESC, id DESC
LIMIT 20;
§§§
- API: §GET /items?limit=20&cursor=<opaque>§; the response returns §{ items, nextCursor }§ (null on the last page). The cursor encodes the sort key of the last row (base64 JSON, **opaque to clients**).
- The sort must be **deterministic**: add a **unique tiebreaker** (§id§) to the ordering, or equal timestamps skip or repeat rows.
- **Pros:** constant cost per page with the right index, stable under inserts, ideal for infinite scroll and feeds. **Cons:** no random page access, no total pages, needs an index on the sort columns, harder for arbitrary sort orders.

**Measured on 200,000 rows (PostgreSQL, index on §(created_at DESC, id DESC)§)**
| Query | Execution time |
|---|---|
| Page 1 with offset | **0.044 ms** |
| Page 7,500 with **offset 150,000** | **22.09 ms** |
| The **same page** with keyset | **0.039 ms** |
After inserting one new row between page 1 and page 2, the offset query returned page 2 starting with an id that had already been on page 1 (a **duplicate**); keyset would not.

**Express and Prisma implementation**
§§§ts
const encode = (c: { createdAt: Date; id: string }) => Buffer.from(JSON.stringify(c)).toString("base64url");
const decode = (s: string) => JSON.parse(Buffer.from(s, "base64url").toString());

app.get("/items", asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit ?? 20), 100);          // cap the page size
  const cursor = req.query.cursor ? decode(String(req.query.cursor)) : null;
  const rows = await prisma.item.findMany({
    take: limit + 1,                                                   // one extra row tells us whether there is a next page
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    ...(cursor && { cursor: { id: cursor.id }, skip: 1 }),             // Prisma cursor pagination
  });
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  res.json({ items, nextCursor: hasMore ? encode(items.at(-1)!) : null });
}));
§§§
(Prisma's §cursor§ uses the unique field and skips the cursor row; keep the §orderBy§ consistent. Validate §limit§ and the cursor with Zod.)

**Choosing**
| Situation | Use |
|---|---|
| Admin tables, small data, "page 3 of 10" UI | Offset |
| Feeds, timelines, infinite scroll, large or growing tables, APIs for mobile | **Cursor** |
| Search results with relevance scores | Offset with a cap, or cursor on (score, id) |

**Real-time example**
An orders list for support staff uses offset (they jump to a page and filter), while the public activity feed and the mobile app's "load more" use cursors. PrepHub's API offers both styles in different places and caps the page size.

**Common mistakes**
- Offset on big tables without limiting depth.
- Cursor without a unique tiebreaker.
- Exposing raw ids or timestamps as a cursor you cannot change later (use an opaque encoding).
- Not capping §limit§.
- Counting all rows on every request.

**One-line answer:** offset is simple but slow and unstable at depth; cursor pagination is constant-cost and stable but cannot jump to a page.`,
          ["Why does a deep OFFSET get slower?", "Why does a cursor need a unique tiebreaker?", "How do you know whether there is a next page without counting?", "What are the downsides of cursor pagination?", "How would you paginate sorted by a non-unique column?"], ["express-middleware", "is-node-single-threaded"]),
        iq("3. Security, data and real time", "secure-a-node-express-api", "How do you secure a Node/Express API?", "Layered defences: transport, headers, CORS, authentication, authorization, validation, rate limiting, safe data access, secrets and dependencies.", "HARD", ["Security", "Express", "OWASP"],
`I secure an API in layers: HTTPS and security headers (helmet), a strict CORS allow-list, authentication with short-lived tokens in httpOnly cookies, authorization checks per resource, schema validation of every input, parameterised database queries, rate limiting and body size limits, safe error responses and logging, secrets in the environment, and regularly audited dependencies. No single layer is enough; the server must never trust the client.`,
`**1. Transport and headers**
- **HTTPS everywhere** (TLS at the load balancer or CDN) and **HSTS**.
- **§helmet()§** sets protective headers. A test of §helmet()§ returned: §Strict-Transport-Security: max-age=31536000; includeSubDomains§, §X-Content-Type-Options: nosniff§, §X-Frame-Options: SAMEORIGIN§, §Referrer-Policy: no-referrer§, §Content-Security-Policy§, and the Cross-Origin policies. Remove §X-Powered-By§ (helmet does).
- A **Content-Security-Policy** limits where scripts can load from (the main XSS defence besides output encoding).

**2. CORS**
- Browsers enforce it; the server declares who may call it. Use an **allow-list of exact origins**, never §*§ together with credentials. PrepHub allows only the origins in §CORS_ORIGINS§ and enables credentials for its cookie login.
- CORS is **not authentication**; non-browser clients ignore it.

**3. Authentication**
- **Passwords:** hash with **argon2id or bcrypt** (slow, salted), never encrypt or use fast hashes; rate-limit login; consider MFA.
- **Tokens:** short-lived **access token** plus rotating **refresh token**; store in **httpOnly, Secure, SameSite cookies** (PrepHub: §httpOnly§, §secure§ in production, §sameSite: "lax"§, refresh cookie restricted to the auth path). Verify signature, expiry, issuer and algorithm on **every** request.
- **Session revocation** and refresh reuse detection (see the JWT question).

**4. Authorization**
- Check **permissions**, not just "logged in", on **every** endpoint, and check **ownership** of the specific object (prevents **IDOR**: changing an id in the URL to reach someone else's record).
- Enforce on the **server**; hiding buttons is not security.

**5. Validate every input**
- Validate body, params, query and headers with a **schema** (Zod): types, ranges, lengths, allowed values, **strict** objects. Reject with **400 or 422**.
- Limit the body size (§express.json({ limit: "100kb" })§), file upload size and type.
- **Output encoding / sanitising** for HTML you render (PrepHub sanitises Markdown output).

**6. Injection**
- **SQL:** parameterised queries or an ORM (Prisma); never string-concatenate user input into SQL. **NoSQL:** reject objects where strings are expected (§{ "$ne": null }§ operators).
- **Command and path injection:** avoid §exec§ with user input; normalise and restrict file paths.

**7. Abuse protection**
- **Rate limiting** per IP and per user (Redis-backed in production; stricter on login, signup, password reset), **timeouts**, request size limits, pagination limits (cap §limit§). (PrepHub's stack plans Redis rate limits; they are not implemented in this codebase yet.)
- Account **lockout or delays** on repeated failures; same error for unknown user and wrong password (no enumeration).

**8. Errors and logging**
- **Never leak** stack traces, SQL or internals; return a generic 500 with a **request id**; log details server-side (PrepHub's central error handler does this).
- Structured logs (pino), **no secrets or tokens in logs**, audit trail for sensitive actions.

**9. Secrets and configuration**
- Environment variables or a secret manager (AWS Secrets Manager or SSM); never commit §.env§; rotate keys; **validate env at startup**.
- Least privilege for the database user and cloud roles.

**10. Dependencies and operations**
- §npm audit§ / Dependabot, lockfiles, pinned versions, minimal Docker images and non-root users, patch Node regularly.
- Cookies: §CSRF§ defence with §SameSite§, same-origin requests (a proxy) and anti-CSRF tokens for cross-site cases.

**Real-time example**
A "download invoice" endpoint: it checks the token (authentication), checks the user may read **this** invoice (authorization and ownership), validates the id (UUID schema), queries with a parameterised statement, streams the file from private S3 using a short-lived signed URL, logs the access, and is rate limited. A missing ownership check is the classic IDOR breach.

**What interviewers want to hear**
Defence in depth, the OWASP Top 10 vocabulary (broken access control, injection, cryptographic failures, security misconfiguration), and a concrete example of each layer you implemented.

**Common mistakes**
- Trusting client data or client-side checks.
- §cors({ origin: true, credentials: true })§ (reflects any origin).
- JWTs in §localStorage§ with no CSP.
- Detailed errors in production.
- No rate limit on login or reset endpoints.
- Secrets in the repository or logs.

**One-line answer:** secure every layer (transport, headers, CORS, auth, authorization with ownership, validation, injection safety, rate limits, safe errors, secrets, dependencies) and never trust the client.`,
          ["What is IDOR and how do you prevent it?", "Why is cors origin true with credentials dangerous?", "How do you store passwords and why?", "How do you prevent SQL injection?", "Which headers does helmet set and what do they do?"], ["express-middleware", "jwt-authentication-end-to-end"]),
        iq("3. Security, data and real time", "websockets-vs-polling-vs-sse", "WebSockets vs polling vs Server-Sent Events: how do you choose?", "Polling asks repeatedly, SSE streams server-to-client over HTTP, WebSockets give a two-way persistent channel.", "MEDIUM", ["WebSockets", "SSE", "Real time", "Polling"],
`Polling repeatedly asks the server for updates and is simplest but wasteful; long polling holds the request open until there is data; Server-Sent Events keep one HTTP connection open for one-way server-to-client updates with automatic reconnection; WebSockets upgrade to a persistent two-way channel for chat, collaboration and games. I choose the simplest one that fits the direction and frequency of the data.`,
`**Comparison**
| | Polling | Long polling | SSE | WebSocket |
|---|---|---|---|---|
| Direction | Client asks | Client asks, server delays reply | **Server to client** | **Both ways** |
| Connection | New request each time | New request after each reply | One long-lived HTTP response | One persistent TCP connection (HTTP upgrade) |
| Latency | Up to the interval | Low | Low | **Lowest** |
| Overhead | High (headers, empty replies) | Medium | **Low** | Low per message |
| Reconnection | Naturally | Manual | **Built in** (§EventSource§, §Last-Event-ID§) | Manual |
| Works through proxies and HTTP/2 | Yes | Yes | Yes (plain HTTP) | Needs proxy support, sticky routing |
| Data | Anything | Anything | **Text** events | Text and binary |
| Browser API | §fetch§ | §fetch§ | §EventSource§ | §WebSocket§ |

**Polling and long polling**
§§§ts
setInterval(async () => { const r = await fetch("/api/jobs/42"); render(await r.json()); }, 5000);   // simple, fine for a job status
§§§
Good for low-frequency updates and when infrastructure is simple; wasteful when most replies are empty.

**Server-Sent Events (run and verified)**
§§§ts
// server (Express)
app.get("/events", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  res.flushHeaders();
  const timer = setInterval(() => res.write(§data: tick \${Date.now()}\\n\\n§), 1000);   // each event ends with a blank line
  req.on("close", () => clearInterval(timer));                          // clean up when the client leaves
});
// browser
const es = new EventSource("/events");
es.onmessage = (e) => console.log(e.data);
§§§
A test returned the body §data: tick 1 / data: tick 2 / data: tick 3§ with §Content-Type: text/event-stream§. SSE is plain HTTP: it works with auth cookies, HTTP/2 multiplexing and most proxies; it is **one-way** (send client messages with normal §POST§ requests). Perfect for notifications, live dashboards, progress bars, AI token streaming.

**WebSockets**
§§§ts
// server with the "ws" library
import { WebSocketServer } from "ws";
const wss = new WebSocketServer({ server });
wss.on("connection", (socket) => {
  socket.on("message", (data) => { for (const c of wss.clients) if (c.readyState === 1) c.send(data.toString()); });   // broadcast
});
// browser
const ws = new WebSocket("wss://example.com/chat");
ws.onmessage = (e) => addMessage(e.data);
ws.send(JSON.stringify({ text: "hi" }));
§§§
Use for **chat, multiplayer, collaborative editing, trading UIs**: frequent messages both ways.

**Production concerns (the senior part)**
- **Scaling:** connections are **stateful**. Behind several instances you need **sticky sessions** or a **pub/sub backplane** (Redis, SNS/SQS, NATS) so a message published on one server reaches clients on others.
- **Authentication:** authenticate during the handshake (cookie or token in the first message); revalidate expiry; authorise each channel.
- **Heartbeats** (ping and pong) to detect dead connections; **reconnection with backoff** and resumption; **idle timeouts** on load balancers (ALB defaults to 60 s, send keep-alives).
- **Backpressure:** do not buffer unbounded data for slow clients.
- **Managed options:** Socket.IO (fallbacks and rooms), AWS API Gateway WebSocket, Ably or Pusher when you do not want to run it.

**How to choose**
1. Updates only server to client, modest frequency: **SSE**.
2. Frequent two-way messages: **WebSocket**.
3. Rare updates or very simple infrastructure: **polling**.
4. Need to cross strict proxies or old clients: long polling as a fallback.

**Real-time example**
An interview platform's live proctoring dashboard (violation events pushed to a reviewer) uses **SSE**; the code-collaboration pad where two people type uses **WebSockets**; the "your report is ready" check on an export job uses **polling** every few seconds.

**Common mistakes**
- Using WebSockets for something SSE would do (extra infrastructure).
- Forgetting cleanup on disconnect (memory and timer leaks).
- No reconnection or heartbeat strategy.
- Sending large payloads on every tick.
- Scaling WebSockets without a shared message bus.

**One-line answer:** polling for rare updates, SSE for one-way streams, WebSockets for frequent two-way messages; scaling needs a pub/sub backplane.`,
          ["Why is SSE often enough for notifications?", "How do you scale WebSocket servers across several instances?", "How does EventSource reconnect?", "What is long polling?", "How do you authenticate a WebSocket connection?"], ["is-node-single-threaded", "secure-a-node-express-api"]),
      ]),
    ],
  },
];

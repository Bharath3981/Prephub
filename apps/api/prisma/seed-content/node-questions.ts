import { gq, type CategoryDef } from "./types.js";

const G1 = "1. Fundamentals";
const G2 = "2. Async and the event loop";
const G3 = "3. Core modules";
const G4 = "4. Express and APIs";
const G5 = "5. Errors and reliability";
const G6 = "6. Performance and scaling";
const G7 = "7. Data, security and configuration";
const G8 = "8. Testing and deployment";
const G9 = "9. Scenarios and coding";

/** Node.js interview questions, from basic to advanced. */
export const nodeQuestions: CategoryDef[] = [
  {
    slug: "node-js",
    name: "Node.js",
    description: "",
    sections: [
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "Node.js interview questions from the basics to scenarios, with answers you can say out loud.",
        entries: [
          // ------------------------------------------------------------------ 1. Fundamentals
          gq(G1, "node-what-is-nodejs-interview", "What is Node.js, and when would you use it?", "A JavaScript runtime built on V8 and libuv, strong at I/O.", "EASY", ["Basics"],
`**Node.js** is a **runtime** that runs JavaScript outside the browser. It is built on **V8** (Chrome's engine) and **libuv** (a C library providing the event loop, networking, file system and a thread pool).

Good fits: **I/O-heavy** work: REST/GraphQL APIs, real-time apps (WebSockets), streaming, proxies and gateways, command-line tools, build tools, microservices. One language for front end and back end, and the **npm** ecosystem.

Poor fits: **CPU-heavy** work on the main thread (video encoding, big number crunching, ML training) because a single thread running JavaScript would block everything; use **worker threads**, a separate service, or another language for that part.`,
            ["Is Node a language or a framework?", "What is libuv?"]),
          gq(G1, "is-node-single-threaded", "Is Node.js single-threaded?", "Your JavaScript is; the runtime is not.", "MEDIUM", ["Event Loop", "Performance"],
`Your JavaScript runs on **one main thread** (one call stack), but Node as a whole is not single-threaded:
- **libuv's thread pool** (default 4 threads, size set by §UV_THREADPOOL_SIZE§) handles **file system, DNS lookup, crypto (pbkdf2, scrypt) and zlib**.
- The **operating system** handles network I/O asynchronously (epoll/kqueue/IOCP) without a thread per connection.
- V8 uses extra threads for **garbage collection and compilation**.

For CPU-bound JavaScript use **worker threads**; to use all cores for request handling use the **cluster** module, PM2 or several containers behind a load balancer.

That is why Node handles thousands of idle connections well but a **long synchronous loop** freezes every request.`,
            ["What runs in the thread pool?", "How do you use multiple cores?"]),
          gq(G1, "node-vs-browser-javascript", "How does Node.js differ from JavaScript in the browser?", "Same language, different environment and APIs.", "EASY", ["Basics"],
`The **language** is the same; the **environment** differs.

- **Browser**: has §window§, §document§ (DOM), §localStorage§, §fetch§, UI events; sandboxed; runs ES modules via script tags.
- **Node**: has §process§, §Buffer§, §fs§, §http§, §path§, §os§, §child_process§, native modules; **no DOM**; full access to the machine (so security matters); supports **CommonJS and ES modules**; global object is §globalThis§ (not §window§).

Shared now: §fetch§, §URL§, §AbortController§, §structuredClone§, Web Streams, §TextEncoder§. Code that touches the DOM does not run in Node, and code using §fs§ does not run in the browser (isomorphic code must avoid both).`),
          gq(G1, "node-commonjs-vs-esm", "CommonJS vs ES modules in Node.js", "require/module.exports versus import/export.", "MEDIUM", ["Modules"],
`**CommonJS** (the original): §const x = require("./x")§, §module.exports = …§. **Synchronous**, dynamic (you can require conditionally), has §__dirname§/§__filename§, cached after first load.

**ES modules**: §import x from "./x.js"§, §export …§. **Static** (analysable, tree-shakable), **asynchronous** loading, **live bindings**, **top-level await**, **file extensions required** in relative imports, no §__dirname§ (use §import.meta.url§ / §import.meta.dirname§). Enabled by §.mjs§ or §"type": "module"§ in §package.json§.

Interop: ESM can import CJS (default export = §module.exports§); CJS cannot §require()§ ESM synchronously (use dynamic §import()§; newer Node versions add limited support). New projects should use **ESM**. With TypeScript §NodeNext§, import paths still end in **§.js§** because the compiler does not rewrite them.`,
            ["Why are file extensions required in ESM?", "How do you get __dirname in ESM?"], ["es-modules-and-typescript"]),
          gq(G1, "node-npm-package-json-semver", "package.json, npm and semantic versioning", "Dependencies, lockfiles, scripts and version ranges.", "EASY", ["Tooling"],
`§package.json§ describes the project: **dependencies** (needed at run time), **devDependencies** (build/test only), **scripts**, §"type"§, §"engines"§, §"main"§/§"exports"§.

The **lockfile** (§package-lock.json§ / §yarn.lock§) pins the **exact** version of every package in the tree, so installs are reproducible: **commit it**, and use §npm ci§ (or §yarn --frozen-lockfile§) in CI.

**Semver** MAJOR.MINOR.PATCH: patch = bug fix, minor = backwards-compatible feature, major = breaking change. §^1.2.3§ allows 1.x.y ≥ 1.2.3; §~1.2.3§ allows 1.2.x; a bare §1.2.3§ pins. Teams that want strict control **pin exact versions** and upgrade deliberately. Run §npm audit§ for vulnerabilities, and avoid mixing package managers in one project.`),
          gq(G1, "node-process-object-globals", "What is the process object, and what are other Node globals?", "Information and control of the running program.", "EASY", ["Basics"],
`§process§ represents the running Node process:
- §process.argv§ (command-line arguments), §process.env§ (environment variables, always strings), §process.cwd()§, §process.pid§, §process.platform§.
- §process.exit(code)§ (end now), §process.exitCode§ (set the code but let work finish).
- **Events**: §process.on("SIGTERM")§, §"SIGINT"§, §"uncaughtException"§, §"unhandledRejection"§, §"exit"§.
- §process.memoryUsage()§, §process.hrtime.bigint()§ (precise timing), §process.nextTick§, §process.stdout/stderr§.

Other globals: §console§, timers, §Buffer§, §URL§, §fetch§, §globalThis§, §queueMicrotask§, §structuredClone§. In CommonJS also §require§, §module§, §exports§, §__dirname§, §__filename§.`),

          // ------------------------------------------------------------------ 2. Async and event loop
          gq(G2, "node-explain-event-loop", "Explain the Node.js event loop", "How one thread handles many tasks.", "HARD", ["Event Loop", "Async"],
`Your code runs on one thread. The **event loop** is the mechanism that lets that thread stay busy while waiting is done elsewhere:
1. Run the current script (call stack) until empty.
2. When something async finishes (a timer, a file read, a network response), its **callback is queued**.
3. The loop picks queued callbacks **one at a time**, in **phases**, and runs each to completion. Between callbacks, **microtasks** (nextTick queue, then promise callbacks) are drained.

Because a callback runs to completion, a **long synchronous task blocks everything**: no timers, no I/O, no other requests. Rules: keep callbacks short, use async APIs, move CPU work to **workers** or other processes, and **monitor event-loop lag**.`,
            ["What are the phases?", "What blocks the loop?"], ["event-loop-phases", "microtasks-vs-macrotasks"]),
          gq(G2, "event-loop-phases", "What are the phases of the Node event loop?", "Timers, pending callbacks, poll, check, close.", "HARD", ["Event Loop"],
`Each loop iteration visits phases in order:
1. **Timers**: callbacks of expired §setTimeout§/§setInterval§.
2. **Pending callbacks**: some deferred system callbacks (e.g. certain TCP errors).
3. **Idle/prepare**: internal.
4. **Poll**: retrieve and run **I/O callbacks**; if nothing is queued it may **wait** for I/O (unless timers or §setImmediate§ are due).
5. **Check**: **§setImmediate§** callbacks.
6. **Close callbacks**: e.g. socket §close§ events.

Between **every callback**, Node drains the **§process.nextTick§ queue first, then promise microtasks**. That is why §Promise.resolve().then()§ runs before §setTimeout(0)§.

Fun fact: from the **main module**, the order of §setTimeout(0)§ vs §setImmediate§ is **not guaranteed**; inside an **I/O callback**, §setImmediate§ always runs first.`,
            ["Why can setTimeout(0) and setImmediate vary?", "Where does nextTick run?"], ["explain-the-event-loop", "nexttick-vs-setimmediate"]),
          gq(G2, "nexttick-vs-setimmediate", "process.nextTick vs setImmediate", "Two ways to run something soon, at different moments.", "MEDIUM", ["Event Loop", "Async"],
`- **§process.nextTick(fn)§** runs **right after the current operation completes**, before the event loop continues and **before promise callbacks**.
- **§setImmediate(fn)§** runs in the **check phase** of the **current/next loop iteration**, after I/O callbacks.
- **§queueMicrotask§** / promise callbacks: microtasks, run after nextTick.

Order from a script: **sync code → nextTick → promises → timers/immediates**.

Overusing §nextTick§ (especially recursively) **starves I/O**, because the loop never gets to continue. Prefer §setImmediate§ or §queueMicrotask§ unless you specifically need "before anything else" (for example to emit an event after the caller attached its listener).`, [], ["timers-and-microtasks"]),
          gq(G2, "microtasks-vs-macrotasks", "Microtasks vs macrotasks", "Promise callbacks jump the queue ahead of timers and I/O.", "MEDIUM", ["Event Loop", "Async"],
`**Macrotasks** (tasks): timers, I/O callbacks, §setImmediate§, UI events in browsers. One runs per loop step.
**Microtasks**: promise callbacks, §queueMicrotask§, (Node adds **nextTick**). **All** microtasks run after the current task, **before the next macrotask**.

§§§js
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("sync");     // sync, promise, timeout
§§§

Danger: a microtask that **schedules another microtask forever** starves timers, I/O and (in browsers) rendering.`),
          gq(G2, "blocking-the-event-loop", "What does it mean to block the event loop, and how do you avoid it?", "One slow synchronous task freezes every request.", "HARD", ["Event Loop", "Performance"],
`Node runs your JavaScript on **one thread**. If a handler does heavy **synchronous** work (a huge §JSON.parse§, a CPU loop, §readFileSync§, catastrophic regex, §bcrypt§ sync variants), **no other request is served** until it finishes.

Avoid it by:
- using **async APIs** for I/O (never §…Sync§ in request handling);
- **streaming** large payloads instead of buffering;
- moving CPU work to **worker threads**, a **job queue**, or another service;
- **chunking** long loops (yield with §setImmediate§);
- guarding against **ReDoS** (regexes with exponential backtracking) and large JSON bodies (size limits);
- measuring **event-loop lag** (§perf_hooks.monitorEventLoopDelay()§) and profiling.`,
            ["How do you spot it in production?", "Worker threads or a queue?"], ["starving-the-event-loop"]),
          gq(G2, "starving-the-event-loop", "How would you detect that the event loop is blocked?", "Measure the delay between when a timer should fire and when it does.", "HARD", ["Event Loop", "Performance"],
`Symptoms: **every** endpoint becomes slow at once, one CPU core at 100%, timeouts, health checks failing.

Measure **event-loop lag**: §monitorEventLoopDelay()§ from §perf_hooks§ (percentiles), or a timer that compares expected and actual firing time; export it as a **metric** and alert on high p99.

Find the cause with a **CPU profile**: §node --cpu-prof§, §--inspect§ with Chrome DevTools, **clinic.js flame graphs**, or an APM. Look for long synchronous functions, large JSON handling, regex, sync crypto/fs, or many promises resolving in a tight loop.`),
          gq(G2, "node-callbacks-promises-async-await", "Callbacks vs promises vs async/await", "Three generations of asynchronous code.", "MEDIUM", ["Async", "Promises"],
`- **Callbacks** (error-first: §(err, data)§): the original; nesting becomes **callback hell**, and error handling is manual.
- **Promises**: an object for a future value; chainable (§.then/.catch/.finally§), composable (§Promise.all/allSettled/race/any§), one place for errors.
- **async/await**: syntax over promises that reads like synchronous code, with ordinary **try/catch**.

Tips: modern core modules offer promise versions (§node:fs/promises§, §timers/promises§); convert old callback APIs with **§util.promisify§**; run independent calls with **§Promise.all§** (not sequential awaits in a loop); always handle rejections; an §async§ function always **returns a promise**.`,
            ["How do you convert a callback API?", "Why not await in a loop?"], ["promise-combinators"]),
          gq(G2, "node-eventemitter", "What is EventEmitter and how is it used?", "Node's observer pattern.", "MEDIUM", ["Events"],
`**§EventEmitter§** (§node:events§) lets objects **emit named events** that registered **listeners** handle. Servers, streams and processes are emitters.

§§§js
const bus = new EventEmitter();
bus.on("paid", (id) => sendReceipt(id));
bus.once("paid", firstOrderBonus);
bus.emit("paid", 42);
§§§

Key points: emitting is **synchronous** (listeners run in order before §emit§ returns); an **§"error"§ event with no listener throws** and can crash the process; remove listeners (§off§) to avoid **leaks** (a warning appears after more than 10); §events.once()§ returns a promise; use **AsyncLocalStorage** for request-scoped context rather than emitters.`),

          // ------------------------------------------------------------------ 3. Core modules
          gq(G3, "node-fs-sync-vs-async", "fs: sync, callback and promise APIs", "Why you avoid the Sync functions in servers.", "EASY", ["Core modules", "Files"],
`§fs§ has three flavours: **§readFileSync§** (blocks the thread), **callback** (§fs.readFile(path, cb)§) and **promises** (§node:fs/promises§: §await readFile(path, "utf8")§).

Use **promises** in application code. The **Sync** versions are acceptable only at **start-up** (reading config) or in CLI scripts, never inside request handling, because they block the event loop.

For **large files**, do not read everything into memory: use **streams** (§createReadStream§) with §pipeline§. Always handle errors (§ENOENT§ missing file, §EACCES§ permissions), use §path.join§ for paths, and be careful with **user-supplied paths** (path traversal).`, [], ["streams-and-backpressure"]),
          gq(G3, "streams-and-backpressure", "Why use streams, and what is backpressure?", "Process data piece by piece without loading all of it.", "HARD", ["Streams", "Performance"],
`Reading a 2 GB file with §readFile§ needs **2 GB of memory**; a **stream** handles it in **small chunks**, so memory stays flat and processing can start immediately.

Types: **Readable**, **Writable**, **Duplex**, **Transform**. **Backpressure** is the signal that the **consumer is slower than the producer**: §writable.write()§ returns §false§, the producer should **pause** until §"drain"§. Ignoring it makes buffers grow until memory runs out.

Use **§stream.pipeline()§** (or §pipeline§ from §node:stream/promises§): it **handles backpressure and errors and cleans up** all streams, unlike manual §.pipe()§ chains. Streams power HTTP bodies, file uploads/downloads, compression, CSV parsing; **async iterators** (§for await (const chunk of stream)§) make them easy to consume.`,
            ["What does pipe() miss compared to pipeline()?", "How do you stream an HTTP response?"], ["streams"]),
          gq(G3, "node-buffers", "What is a Buffer?", "A fixed-size chunk of raw bytes.", "MEDIUM", ["Core modules"],
`A **Buffer** is Node's fixed-length array of **bytes** (a subclass of §Uint8Array§), used for binary data: files, network packets, images, crypto.

§§§js
const buf = Buffer.from("héllo", "utf8");   // 6 bytes (é = 2)
buf.toString("hex");  buf.toString("base64");
Buffer.concat([a, b]);  Buffer.alloc(8);        // zero-filled (safe)
§§§

Notes: **characters are not bytes** (length in bytes ≠ number of letters); reading a file without an encoding returns a Buffer; §Buffer.allocUnsafe§ is faster but **uninitialised** (may contain old memory: never expose it); large buffers live **outside the V8 heap**, so watch **external memory**.`),
          gq(G3, "node-http-module-server", "How does a basic Node HTTP server work?", "createServer with a request/response callback.", "EASY", ["Core modules", "HTTP"],
`§§§js
import { createServer } from "node:http";
const server = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok" }));
  }
  res.writeHead(404).end();
});
server.listen(5001);
§§§

The callback gets an **IncomingMessage** (a readable stream: method, url, headers, body chunks) and a **ServerResponse** (a writable stream). You parse the URL, read and parse the body, route, set headers and status, and handle errors yourself, which is why people use **Express/Fastify**. Set **timeouts** (§server.requestTimeout§, §headersTimeout§, §keepAliveTimeout§) and handle §SIGTERM§ with §server.close()§.`),
          gq(G3, "cluster-vs-worker-threads", "Cluster vs worker threads vs child processes", "Three ways to use more than one thread or core.", "MEDIUM", ["Performance", "Core modules"],
`- **§cluster§** forks **several Node processes** that **share a server port**, so a multi-core machine handles more requests. Each worker has its **own memory** (no shared state). PM2 and containers do this for you.
- **§worker_threads§** run extra **JavaScript threads inside one process**, which can **share memory** (§SharedArrayBuffer§) and pass messages. Best for **CPU-heavy** tasks (hashing, image/PDF processing, parsing) without blocking the main thread.
- **§child_process§** (§spawn§, §exec§, §fork§) starts **another program** or Node script as a separate process: run shell commands, Python, FFmpeg.

Rule of thumb: waiting on I/O → async is enough; CPU crunching → **worker threads**; more request capacity → **more processes/containers**; calling other programs → **child_process**.`,
            ["Do workers share memory?", "When is a queue better than a worker thread?"]),
          gq(G3, "node-crypto-module", "What is the crypto module used for, and what mistakes do people make?", "Hashing, HMAC, randomness and encryption.", "MEDIUM", ["Core modules", "Security"],
`§node:crypto§: **hashes** (§createHash("sha256")§), **HMAC** signatures, **random** values (§randomBytes§, §randomUUID§), key derivation (**scrypt**, **pbkdf2**), symmetric encryption (AES-GCM), asymmetric keys and signatures.

Common mistakes:
- Using **§Math.random()§** for tokens (use §randomBytes§).
- Storing passwords with **plain SHA-256** (use **bcrypt, scrypt or argon2** with a salt).
- Comparing secrets with §===§ (use **§timingSafeEqual§** to avoid timing leaks).
- Rolling your own encryption schemes, reusing **IVs/nonces**, or using unauthenticated modes (ECB, CBC without MAC).
- Putting secrets in code.

Note: §scrypt§/§pbkdf2§ run on the **thread pool** (async versions) and can saturate it under load.`, [], ["password-hashing"]),

          // ------------------------------------------------------------------ 4. Express and APIs
          gq(G4, "node-express-middleware", "What is middleware in Express?", "Functions that process a request in order.", "EASY", ["Express", "Middleware"],
`**Middleware** are functions §(req, res, next)§ that Express runs **in the order registered**. Each can **read/modify** §req§ and §res§, **end the response**, or call **§next()§** to pass control on (the **Chain of Responsibility** pattern).

Typical order: request id → security headers (helmet) → CORS → body parsing (§express.json()§) → logging → routes (with validation/auth) → **404 handler** → **error handler**.

Types: application-level (§app.use§), router-level, **error-handling** (four arguments §(err, req, res, next)§), built-in, third-party. Order matters (body parser before routes that read §req.body§; error handler last).`, [], ["express-middleware-chain"]),
          gq(G4, "express-error-middleware", "How do you handle errors in Express?", "One error-handling middleware at the end, fed by next(err).", "MEDIUM", ["Errors", "Express"],
`An error middleware has **four parameters** (§err, req, res, next§) and is registered **last**. Routes pass errors to it with §next(err)§; synchronous throws are caught automatically; in **Express 4**, **rejected promises in async handlers are not**, so wrap handlers (an §asyncHandler§) or use **Express 5**, which forwards them.

The handler maps **known error classes** (§NotFoundError§, §ValidationError§) to status codes and returns a **consistent JSON body** with a **request id**; **unknown errors** become a generic 500 and are logged with detail.

Also add a **404 handler** before it, never leak stack traces to clients, and ensure the handler itself cannot throw.`,
            ["Why do async handlers need a wrapper in Express 4?", "What does a 4-argument function mean?"]),
          gq(G4, "node-express-routing-structure", "How do you structure an Express application?", "Routes, controllers, services and repositories.", "MEDIUM", ["Express", "Architecture"],
`A layered structure keeps code testable:
- **Route**: URL + method → controller; lists middleware (validation, auth).
- **Controller**: reads the validated request, calls a service, builds the HTTP response/status.
- **Service**: business rules; no HTTP knowledge.
- **Repository**: all database access.
- **DTOs/mappers**: request/response shapes; never return database entities directly.
- **Middleware**, **config** (validated env), **errors**, **utils**.

Benefits: swap the database, unit-test services without HTTP, find code by name (§route.tag.ts§, §service.tag.ts§). Avoid putting business logic in route handlers, and avoid circular imports between layers.`, [], ["layered-architecture"]),
          gq(G4, "node-validation-zod-express", "How do you validate request data in Node?", "Schema validation at the edge.", "MEDIUM", ["Validation", "Security"],
`**Never trust input** (body, params, query, headers). Validate with a **schema library** (**Zod**, Joi, Yup, AJV) in a **middleware** before the controller:

§§§ts
const CreateTag = z.object({ name: z.string().trim().min(1).max(40) }).strict();
router.post("/tags", validate({ body: CreateTag }), createTag);
§§§

Return **422/400** with field-level messages; **coerce** query strings (they are all strings); use **§.strict()§** to reject unknown fields (prevents **mass assignment**); enforce **limits** (string length, array size, body size); validate **business rules** in the service (uniqueness, state transitions). A bonus of Zod: §z.infer§ gives you the TypeScript type and the same schema can generate **OpenAPI** docs.`, [], ["validation-with-zod"]),
          gq(G4, "node-auth-in-express", "How do you implement authentication in an Express API?", "Cookies or tokens, and middleware that checks them.", "MEDIUM", ["Authentication", "Express", "Security"],
`Flow: **login** verifies the password (bcrypt), then issues a **session cookie** or **JWT access token (short-lived) + rotating refresh token**, in **httpOnly, Secure, SameSite** cookies.

Middleware:
- **§protect§**: reads the cookie/header, **verifies** signature, expiry, issuer/audience and **algorithm**, loads the user/session, sets §req.user§, or throws **401**.
- **§authorize(permission)§**: checks the permission and throws **403**.

Also: **hash passwords** with bcrypt/argon2, **rate limit and lock out** login attempts, generic error messages, **CSRF** protection for cookies, short-lived tokens with **rotation and reuse detection**, logout that revokes server-side state, and **audit** auth events. Check **object-level ownership** in services, not only roles.`, [], ["jwt-cookie-authentication"]),
          gq(G4, "node-cors-helmet-security-middleware", "What are CORS and helmet, and how do you set them up?", "Browser cross-origin rules and secure default headers.", "MEDIUM", ["Security", "Express"],
`**CORS**: a **browser** rule; a page from origin A may call your API on origin B only if the response carries §Access-Control-Allow-Origin§ (and for complex requests the browser sends a **preflight §OPTIONS§**). Configure an **allowlist of origins**, never §*§ when cookies/credentials are used, and minimal methods/headers. It does **not** protect from non-browser clients.

**helmet** sets protective **HTTP headers**: no MIME sniffing, frame protection, strict transport security, a referrer policy, CSP (configurable), and hides §X-Powered-By§.

Also: **body size limits**, **rate limiting**, **HTTPS** (usually terminated at a proxy; set §trust proxy§), cookie flags, and never reveal internals in errors. A same-origin **proxy** (the website forwards §/api§) removes the need for CORS entirely.`, [], ["security-hardening-basics"]),
          gq(G4, "node-file-uploads-multer", "How do you handle file uploads in Node?", "multipart parsing, limits, and storage.", "MEDIUM", ["Express", "Security"],
`Uploads arrive as **multipart/form-data**. Use **multer** (Express), **busboy** or **formidable** to parse them.

Practices:
- Set **limits**: max file size, count, field size.
- **Validate** the MIME type **and** content (magic bytes), file extension allowlist; never trust the client's file name or Content-Type.
- **Stream** to storage; do not buffer large files in memory (§multer.memoryStorage§ is only for small files).
- Store in **S3** (not the app disk), with **generated keys**; for big files let the browser upload **directly with a presigned URL**.
- **Scan/process asynchronously** (virus scan, image resize) via a queue.
- Serve through a CDN with safe headers (§Content-Disposition§, correct types), and watch for **path traversal** and **zip bombs**.`),
          gq(G4, "node-rate-limiting-express", "How do you rate limit an Express API?", "Per-key counters in a shared store, answered with 429.", "MEDIUM", ["Express", "Security"],
`Use **express-rate-limit** or **rate-limiter-flexible**. Count requests per **key** (IP, user id, API key) in a **window**; over the limit respond **§429 Too Many Requests§** with **§Retry-After§**.

Design: use a **shared store (Redis)** so limits hold across several servers; **stricter limits** on login, password reset and search; set §trust proxy§ correctly so the real client IP is used (a spoofed §X-Forwarded-For§ would bypass limits); combine an **IP limit** with an **account limit** on login; choose an algorithm (**fixed window, sliding window, token bucket**); decide **fail open vs closed** if Redis is down; log and alert on spikes.`, [], ["rate-limit-redis"]),
          gq(G4, "node-rest-api-design-node", "How do you design a RESTful API in Node?", "Resources, methods, status codes, validation and docs.", "MEDIUM", ["REST", "Express"],
`- **Resources as nouns** (§/users/42/orders§), **HTTP methods** for actions, **plural** names, versioned base path (§/api/v1§).
- Correct **status codes** (201 with §Location§, 204, 400/422, 401 vs 403, 404, 409, 429).
- **Consistent JSON envelope** and **error format** with a request id.
- **Validation** on every input; **DTOs** so entities are not leaked.
- **Pagination** (offset or cursor), **filtering/sorting** with allowlists, **idempotency** for retried POSTs.
- **Authentication/authorisation**, rate limits, CORS, HTTPS.
- **Caching headers/ETags** where reads dominate.
- **Docs** (OpenAPI/Swagger generated from the schemas) and tests.`, [], ["rest-first-express-api"]),

          // ------------------------------------------------------------------ 5. Errors and reliability
          gq(G5, "operational-vs-programmer-errors", "Operational vs programmer errors", "Expected failures are handled; bugs should crash.", "MEDIUM", ["Errors"],
`**Operational errors** occur in a **correct** program: invalid input, network down, file missing, timeout, a full disk. **Handle** them: return a 4xx/5xx, retry with backoff, fall back, tell the user.

**Programmer errors** are **bugs**: reading a property of §undefined§, wrong argument types, forgetting §await§. You cannot recover safely because **state may be corrupt**: **log, finish or drop in-flight work, exit**, and let a supervisor (PM2, Docker, Kubernetes) restart the process.

This distinction drives design: custom error classes carry an **§isOperational§** flag; the global handler returns clean responses for operational errors and treats the rest as 500s that are logged (and may crash).`),
          gq(G5, "unhandled-rejections", "What happens on an unhandled promise rejection or uncaught exception?", "Modern Node crashes on both, and that is deliberate.", "MEDIUM", ["Errors"],
`Since **Node 15**, an **unhandled promise rejection terminates the process** (error code 1), like an **uncaught exception**. After either, application state may be inconsistent, so the safe pattern is: **log it, stop accepting work, finish or abandon in-flight requests (with a timeout), exit non-zero**, and let a supervisor restart.

§§§js
process.on("unhandledRejection", (reason) => { logger.fatal({ reason }); shutdown(1); });
process.on("uncaughtException", (err) => { logger.fatal({ err }); shutdown(1); });
§§§

Do **not** swallow them and carry on. Prevent them by handling rejections (§await§ in try/catch, §.catch§), never leaving **fire-and-forget** promises without a catch, and using lint rules (§no-floating-promises§).`),
          gq(G5, "custom-error-classes", "Why create custom error classes?", "So the handler can decide status and message from the type.", "EASY", ["Errors"],
`A base **§AppError§** (status code, stable error **code**, §isOperational§) plus subclasses (§NotFoundError§, §ValidationError§, §ConflictError§, §UnauthorizedError§) let services **throw meaningful errors** without knowing HTTP, and let the **global handler** translate **any** thrown error into the right response with no chain of §if§s in every route.

§§§js
class AppError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); this.name = new.target.name; }
}
class NotFoundError extends AppError { constructor(what: string) { super(404, "NOT_FOUND", what + " not found"); } }
§§§

Preserve the **stack trace** (§Error.captureStackTrace§ / §cause§ option), use stable **codes** for clients, and keep messages free of secrets.`),
          gq(G5, "async-error-handling", "try/catch with async/await vs .catch()", "Both work; the pitfall is the one you forget.", "EASY", ["Errors", "Async"],
`§await§ inside **§try/catch§** catches a rejection like a synchronous throw. **§.catch()§** handles it on the promise chain. Both are fine; be consistent.

Pitfalls:
- **Forgetting §await§**: the rejection escapes the try block and becomes unhandled.
- **Fire-and-forget** promises with no §.catch§.
- **try/catch around callback-based code** does not catch errors thrown later inside callbacks.
- **Swallowing** errors with an empty catch.
- **§Promise.all§** rejects on the **first** failure (the others keep running): use §allSettled§ when you need every outcome.
- In **Express 4** an async handler's rejection is not forwarded to the error middleware unless wrapped.`),
          gq(G5, "node-graceful-shutdown", "How do you implement graceful shutdown?", "Finish in-flight work before exiting on SIGTERM.", "HARD", ["Production", "Operations"],
`Platforms stop services with **SIGTERM**, wait a grace period, then **SIGKILL**. Use that window:

§§§js
function shutdown(signal) {
  logger.info({ signal }, "shutting down");
  server.close(async () => {            // 1. stop accepting NEW connections; wait for in-flight requests
    await db.$disconnect();             // 2. close DB/Redis, flush logs, finish queue jobs
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();    // 3. hard deadline
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
§§§

Details: fail the **readiness probe** first so the load balancer stops sending traffic; keep-alive connections may delay §server.close()§ (close idle ones); stop **queue consumers** before closing DB connections; in Docker use the **exec form** of CMD so Node receives the signal; make the grace period longer than your slowest request.`, [], ["graceful-shutdown-and-signals"]),
          gq(G5, "node-logging-best-practices", "How should logging be done in a Node service?", "Structured, leveled, with a request id and no secrets.", "MEDIUM", ["Logging", "Operations"],
`- Use a fast **structured logger** (**pino**, winston): **JSON lines** to stdout; the platform collects them.
- **Levels** used meaningfully (error, warn, info, debug), configurable per environment.
- A **request id** (and user id) on every line, propagated with **AsyncLocalStorage** or child loggers; return it in error responses so a report maps to logs.
- **Redact secrets** (authorization headers, cookies, passwords, tokens) and avoid logging full bodies or §process.env§.
- Log **events and outcomes** (method, path, status, duration), not noise.
- Never log inside tight loops; logging is I/O.
- Pair logs with **metrics and tracing** (OpenTelemetry) and **alerts**.`, [], ["structured-logging-pino"]),
          gq(G5, "node-timeouts-retries-resilience", "How do you make a Node service resilient to failing dependencies?", "Timeouts, retries, breakers and idempotency.", "HARD", ["Reliability"],
`Failures of databases, caches and other services are normal. Defences:
- **Timeouts** on every outbound call (§AbortSignal.timeout()§); never wait forever.
- **Retries with exponential backoff and jitter**, only for **idempotent** operations and **transient** errors, with a maximum.
- **Circuit breaker** (opossum): after repeated failures stop calling for a while, fail fast, then probe.
- **Bulkheads/concurrency limits** so one slow dependency cannot use all connections.
- **Fallbacks** (cached data, degraded response) where acceptable.
- **Idempotency keys** for retried writes.
- **Health checks**: liveness vs readiness, and **graceful shutdown**.
- **Queues** to absorb spikes and **dead-letter** failures.

Test it: kill the dependency in staging and watch behaviour.`),

          // ------------------------------------------------------------------ 6. Performance and scaling
          gq(G6, "node-performance-checklist", "How would you speed up a slow Node API?", "Measure first, then remove the biggest cost.", "HARD", ["Performance"],
`1. **Measure**: percentiles (p95/p99), tracing, a CPU profiler, slow-query logs. Do not guess.
2. **Database**: add **indexes**, kill **N+1** queries, select only needed columns, **paginate**, use a connection pool.
3. **Cache** repeated reads (HTTP cache headers, ETag, **Redis**).
4. **Do less per request**: stream big responses, **compress**, avoid blocking work, cut payload sizes.
5. **Concurrency**: parallelise independent I/O (§Promise.all§), avoid waterfalls.
6. **Scale out**: several processes/containers behind a load balancer; keep servers **stateless**; use **queues** for slow work.
7. **Runtime**: keep Node updated, set heap limits sensibly, avoid memory leaks.

Re-measure after each change.`, [], ["blocking-the-event-loop"]),
          gq(G6, "n-plus-one-query", "What is the N+1 query problem?", "One query for a list, then one more for each item.", "MEDIUM", ["Performance", "Database"],
`Loading 50 posts and then fetching each post's author in a loop makes **51 queries** (1 + N), each with a network round trip: latency grows with the list size.

Fix by loading related rows **in bulk**: a SQL **join**, Prisma §include§/§select§ with relations, a **batched** §WHERE id IN (…)§ query, or **DataLoader** (batches and caches within a tick, popular in GraphQL).

Spot it by **logging queries** or counting them per request in tests; ORMs make it easy to introduce accidentally by lazy-loading relations in a loop.`),
          gq(G6, "compression-and-keepalive", "Cheap wins for API performance", "Compression, keep-alive and pagination.", "EASY", ["Performance"],
`- **Compress** responses (gzip/brotli via §compression§ middleware or, better, the reverse proxy).
- **HTTP keep-alive** / HTTP/2 to avoid re-establishing connections; reuse **agents** for outbound calls.
- **Paginate** and cap page size; return only the **fields** clients need.
- **ETag / Cache-Control** so repeats cost a **304**.
- **Connection pooling** for the database; **Redis** for hot reads.
- **Avoid sync work** and large JSON bodies.
- Serve **static assets from a CDN**, not from Node.`),
          gq(G6, "node-memory-leaks", "How do you find and fix a memory leak in Node?", "Heap snapshots and the usual suspects.", "HARD", ["Performance", "Debugging"],
`**Symptoms**: memory (RSS/heap) grows steadily, GC pauses increase, eventually an **out-of-memory crash** or container OOM kill (exit 137).

**Usual causes**: **unbounded caches or arrays/Maps**, **event listeners** never removed, **timers/intervals** never cleared, **closures** retaining large objects, global variables, unclosed **streams/connections**, request-scoped data stored globally.

**Diagnose**: monitor §process.memoryUsage()§; run with **§--inspect§** and take **heap snapshots** in Chrome DevTools (compare two snapshots: look at objects that keep growing and their **retainers**); use **allocation timelines**, **clinic heapprofiler**, or §--heapsnapshot-signal§ in production.

**Fix**: bound caches (LRU, TTL), remove listeners, clear timers, use **WeakMap/WeakRef** where suitable, stream instead of buffering; set §--max-old-space-size§ **below** the container limit; restart policies are a safety net, not a cure.`),
          gq(G6, "node-garbage-collection-v8", "How does garbage collection work in Node?", "V8's generational, mostly concurrent collector.", "HARD", ["Performance"],
`V8 manages memory automatically. It splits the heap into a **young generation** (new objects, collected often and cheaply by the **scavenger**) and an **old generation** (survivors, collected by **mark-sweep-compact**, mostly **concurrently and incrementally**). Objects are **reachable** if referenced from roots (globals, the stack); unreachable ones are freed.

Implications: allocating many **short-lived objects** is cheap, but **large or long-lived retained data** increases old-generation work and pause times; a **leak** is "still referenced but unused". Tune with §--max-old-space-size§ (default depends on system memory and version), watch GC with §--trace-gc§ or §perf_hooks§, and use **Buffers/streams** for big binary data (stored outside the heap).`),
          gq(G6, "node-scaling-horizontally-stateless", "How do you scale a Node application horizontally?", "Stateless processes behind a load balancer.", "HARD", ["Scaling", "Architecture"],
`Run **many identical instances** (processes/containers) behind a **load balancer**. Requirements:
- **Stateless servers**: no in-memory sessions or uploads; use **Redis/JWT** for sessions, **S3** for files, the **database** for state.
- **Shared caches** (Redis) instead of per-process memory caches (or accept per-instance copies for small data).
- **Idempotent, queue-based background work** so any worker can process any job.
- **Health checks** and **graceful shutdown** so instances can be added/removed safely.
- **Sticky sessions** only for things like WebSockets without a shared adapter (Socket.IO Redis adapter fixes this).
- **Autoscaling** on CPU, requests, or queue depth.
- A database that can take the load: **pooling**, **read replicas**, caching.

Scale the bottleneck, which is often the **database**, not Node.`),
          gq(G6, "node-connection-pooling", "Why use connection pooling for databases?", "Reuse connections instead of creating one per request.", "MEDIUM", ["Database", "Performance"],
`Opening a database connection (TCP + TLS + auth) is **slow and limited** (Postgres allows a few hundred). A **pool** keeps a set of open connections that requests **borrow and return**.

Points: set **pool size** sensibly (too large overwhelms the database across many instances: total = instances × pool), set **timeouts** for acquiring a connection, release connections in §finally§, and **close the pool on shutdown**. ORMs (Prisma, pg Pool, Knex) pool by default. In **serverless**, many short-lived instances can exhaust connections: use a **pooler** (PgBouncer, RDS Proxy, Prisma Accelerate).`),

          // ------------------------------------------------------------------ 7. Data, security and config
          gq(G7, "node-orm-prisma-vs-raw-sql", "ORM vs query builder vs raw SQL in Node", "Productivity versus control.", "MEDIUM", ["Database"],
`- **ORM** (Prisma, TypeORM, Sequelize): models, relations, migrations, type safety; fast to build; risk of **inefficient queries** (N+1) and leaky abstractions.
- **Query builder** (Knex, Kysely, Drizzle): composable, close to SQL, strong typing in some; you control the query shape.
- **Raw SQL** (§pg§, §postgres§): maximum control and performance, but more boilerplate and you must **parameterise** everything.

Practical stance: use an ORM for **CRUD and migrations**, drop to **raw/parameterised SQL** for complex reports or hot paths, and always check the **generated queries** and **indexes**. Keep database access in a **repository layer**.`),
          gq(G7, "node-sql-injection-prevention", "How do you prevent SQL injection?", "Parameterised queries, never string concatenation.", "MEDIUM", ["Security", "Database"],
`Injection happens when **user input becomes part of the SQL text**. Prevent it by passing values as **parameters**, so the driver sends them separately from the query:

§§§js
await pool.query("SELECT * FROM users WHERE email = $1", [email]);       // safe
await pool.query("SELECT * FROM users WHERE email = '" + email + "'");   // injectable!
§§§

ORMs parameterise by default (but beware **raw query helpers** with interpolation, e.g. Prisma §$queryRawUnsafe§ vs the tagged §$queryRaw§). **Identifiers** (table/column names, ORDER BY) cannot be parameters: validate against an **allowlist**. Add **input validation**, **least-privilege database users**, and the same care for **NoSQL injection** (operator objects in Mongo queries).`),
          gq(G7, "node-transactions-and-race-conditions", "How do transactions and race conditions work in a Node API?", "Atomic multi-step changes and locking.", "HARD", ["Database", "Concurrency"],
`A **transaction** makes several writes **succeed or fail together** (move money, merge tags: never half done). Use the ORM's §$transaction§ or §BEGIN/COMMIT§ with a **single connection**; keep them **short**.

**Race conditions** appear when two requests read, decide and write: both pass a check ("is there another manager?") and break the rule. Fixes: do the **check and write in the same transaction**, use **atomic updates** (§UPDATE … SET stock = stock - 1 WHERE stock > 0§), **unique constraints**, **optimistic locking** (version column, retry on conflict), **row locks** (§SELECT … FOR UPDATE§) or **advisory locks** (§pg_advisory_xact_lock§) for rules spanning rows.

Never rely on in-memory locks when running **several instances**.`, [], ["transactions-and-locks"]),
          gq(G7, "node-environment-configuration-interview", "How do you manage configuration in a Node app?", "Environment variables, validated once.", "MEDIUM", ["Config"],
`Follow the **twelve-factor** rule: **config in the environment**, not in code. Read §process.env§ **once** in a config module and **validate it with a schema** (Zod) at start-up: required values, number/URL coercion, defaults, and **fail fast** with a clear message (never print secret values).

Use **§.env§ files locally** (git-ignored) with a committed **§.env.example§**; in production inject variables from the **platform/secrets manager** (ECS, Kubernetes, Secrets Manager). Keep **secrets separate** from plain config, use **different values per environment**, and prefer **one build, many environments**. Do not branch on environment names in business logic; use specific settings.`, [], ["environment-configuration"]),
          gq(G7, "node-common-vulnerabilities", "What are common Node.js security vulnerabilities?", "Injection, prototype pollution, ReDoS, SSRF, dependency risks.", "HARD", ["Security"],
`- **Injection** (SQL/NoSQL/command): parameterise, avoid §child_process.exec§ with user input (use §execFile§/§spawn§ with arguments).
- **XSS** when rendering HTML: escape/sanitise.
- **Prototype pollution**: merging user JSON into objects (§__proto__§, §constructor§) → freeze prototypes, validate with schemas, use §Map§ or §Object.create(null)§.
- **ReDoS**: regexes with catastrophic backtracking freeze the event loop.
- **Path traversal**: sanitising file paths from users (§path.resolve§ + prefix check).
- **SSRF**: fetching user-supplied URLs (block internal IPs and metadata endpoints).
- **Insecure deserialisation** and **eval**.
- **Broken auth/authorisation** (IDOR), **weak secrets**, missing rate limits.
- **Dependencies**: malicious or vulnerable packages (typosquatting): §npm audit§, lockfile, pinned versions, minimal deps, **install scripts** review.
- **Information leaks**: stack traces, §.env§ in images, verbose errors.`),
          gq(G7, "access-and-refresh-tokens", "Why use both an access token and a refresh token?", "A short-lived credential everywhere, a long-lived one almost nowhere.", "MEDIUM", ["JWT", "Security"],
`The **access token** (a JWT, ~15 minutes) is sent on **every request**, so it is exposed often; keeping it **short-lived** limits the damage if it leaks. The **refresh token** is **long-lived** but sent **only to the auth endpoints** and stored **hashed** on the server, so it can be **revoked** and **rotated** (every refresh issues a new one; reuse of an old one signals theft).

Store both in **httpOnly, Secure, SameSite cookies**, not §localStorage§, so scripts cannot read them. Result: users stay signed in for weeks, yet a stolen access token works for minutes and a stolen refresh token can be detected and cut off.`,
            ["Where do you store them?", "What is refresh-token rotation?"], ["auth-access-and-refresh-tokens"]),

          // ------------------------------------------------------------------ 8. Testing and deployment
          gq(G8, "node-testing-strategy", "How do you test a Node.js API?", "Unit, integration and end-to-end layers.", "MEDIUM", ["Testing"],
`- **Unit tests** (node:test, Vitest or Jest) for services, validators, utilities: fast, no I/O (mock the repo layer).
- **Integration tests**: drive the real Express app with **supertest** (no open port) against a **test database** (container or schema per run); check status codes, bodies, headers, auth and error paths.
- **Contract/OpenAPI tests** to keep docs honest.
- **End-to-end** for critical journeys; **load tests** (k6, autocannon) for limits.

Mock **external things** (email, payments, clock), not your own logic. Each test **sets up and cleans its own data**; run in CI against the production build. Cover **unhappy paths**: invalid input (422), missing auth (401), wrong role (403), unknown id (404), duplicates (409), idempotency.`, [], ["testing-node-apps"]),
          gq(G8, "node-debugging-tools", "How do you debug a Node application?", "Inspector, breakpoints and production diagnostics.", "MEDIUM", ["Debugging"],
`- **Local**: §node --inspect§ (or §--inspect-brk§) and attach **Chrome DevTools** or the **VS Code debugger**: breakpoints, watch expressions, step through async code; **source maps** for TypeScript.
- **Logs** with request ids; **structured logging** beats scattered §console.log§.
- **Profiling**: §--cpu-prof§, flame graphs, **heap snapshots**; §perf_hooks§ for timing.
- **Production**: **APM/tracing** (OpenTelemetry), **core dumps/diagnostic reports** (§--report-on-fatalerror§), metrics for event-loop lag and memory, feature-flagged verbose logging.
- Reproduce with a **minimal test**, bisect with git, and use §NODE_DEBUG=…§ for core module internals (e.g. §NODE_DEBUG=http§).`),
          gq(G8, "node-docker-containerise", "How do you run a Node app in Docker?", "Multi-stage image, non-root, exec-form CMD.", "MEDIUM", ["Docker", "Deployment"],
`§§§dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production && yarn cache clean
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]
§§§

Points: **multi-stage** (small image, no dev tools), **dependency layer cached** (copy manifests first), **non-root** user, **exec-form CMD** so Node receives SIGTERM, §.dockerignore§, **pinned Node version**, health check, set the heap limit below the container's memory limit, read config from **env** at run time.`, [], ["docker-node-image"]),
          gq(G8, "node-pm2-vs-containers", "PM2 vs containers for running Node in production", "Process manager or orchestrator?", "MEDIUM", ["Deployment"],
`**PM2** is a Node **process manager**: keeps the app running (restart on crash), **cluster mode** (one process per core), log management, zero-downtime reload, startup scripts. Great on a **single VM or small server**.

**Containers + an orchestrator** (ECS, Kubernetes) provide the same (restarts, health checks, rolling updates) **plus** scheduling across machines, autoscaling, service discovery, secrets and config, consistent environments. In a container, **run one Node process** (the orchestrator scales by replicas) rather than PM2 cluster mode, and let the platform restart it.

Choose PM2 for a simple VM deployment; choose containers when you need scale, repeatable deployments and cloud-native tooling.`),
          gq(G8, "node-nodeenv-production", "What does NODE_ENV=production do?", "A convention that libraries use to optimise.", "EASY", ["Config", "Deployment"],
`§NODE_ENV§ is a **convention**: Node itself does not change behaviour, but **libraries and frameworks check it**. With §NODE_ENV=production§: Express caches view templates and emits less verbose errors; React uses the optimised build; many libraries disable debug output; §npm install§ skips **devDependencies** (with §--omit=dev§).

Set it in the **runtime environment** (container/process), not just in a file. Do not invent other values for behaviour switching: use **explicit settings** (§LOG_LEVEL§, §EMAIL_PROVIDER§). Never run production without it set.`),

          // ------------------------------------------------------------------ 9. Scenarios
          gq(G9, "node-scenario-api-slow-under-load", "Your API is fast locally but slow under load. How do you investigate?", "Find the bottleneck: CPU, I/O, database, or blocking.", "HARD", ["Performance", "Debugging"],
`1. **Reproduce** with a load test (k6/autocannon) and watch **latency percentiles, error rate, CPU, memory, event-loop lag**.
2. **CPU high, one core pegged?** Profile (§--cpu-prof§): a **blocking** function (sync crypto, JSON, regex). Fix, or move to workers.
3. **Event-loop lag high but CPU moderate?** Thread-pool saturation (crypto/fs/DNS) → raise §UV_THREADPOOL_SIZE§ or reduce use.
4. **Database**: slow queries, missing **indexes**, **N+1**, exhausted **connection pool**; check slow-query logs and pool wait times.
5. **Downstream calls**: no **timeouts**, sequential awaits, no **keep-alive**, missing cache.
6. **Memory/GC** growth; **too many open connections/sockets**.
7. **Infrastructure**: a single instance, no load balancer, container CPU limits (throttling), the load generator being the bottleneck.

Fix the largest cost, re-run the test, and add **alerts and a load test in CI** so it does not regress.`),
          gq(G9, "node-scenario-cpu-heavy-task", "An endpoint generates a big PDF and freezes the API. What do you do?", "Get CPU work off the request path.", "HARD", ["Performance", "Architecture"],
`The synchronous generation **blocks the event loop**, so every other request waits.

Options, from simplest:
1. **Worker thread** (a pool such as **piscina**): offload the CPU work, return the result to the request. Good for **short** jobs.
2. **Background job queue**: the endpoint **enqueues** a job and returns **202 Accepted** with a status URL; a **separate worker process** (same image, different command) generates the PDF and stores it in **S3**; the client polls or gets a webhook/notification. Best for **long** or heavy tasks and spikes.
3. A **dedicated service** or **serverless function** (Lambda/Fargate task) for rendering.

Also: **limit concurrency**, add **timeouts**, **cache** results by input hash, stream the output, and monitor queue depth. The queue approach also gives retries and isolates failures.`, [], ["queue-worker-architecture"]),
          gq(G9, "node-scenario-handle-many-connections", "How can Node handle 10,000 concurrent connections?", "Non-blocking I/O, tuning and scale-out.", "HARD", ["Scaling", "Event Loop"],
`Most connections are **idle most of the time**. Node uses **non-blocking I/O** with the OS's event notification, so it needs **no thread per connection**: an idle socket costs a little memory, not a thread.

What you must still ensure:
- **Do not block the loop**: keep per-request CPU small; offload heavy work.
- **OS limits**: raise **file descriptor** limits (§ulimit -n§), tune backlog and ephemeral ports.
- **Timeouts and limits** on slow clients (slowloris): §headersTimeout§, §requestTimeout§, body limits.
- **Memory per connection** and backpressure on streams/WebSockets.
- **Scale out**: multiple processes/instances behind a load balancer; **WebSockets** need sticky routing or a shared adapter (Redis).
- **Downstream capacity**: connection pools and rate limits so 10k clients do not mean 10k database connections.
- **Monitoring**: connections, lag, memory.`),
          gq(G9, "node-scenario-callbacks-to-async", "Refactor nested callbacks into async/await", "Promisify, flatten, centralise error handling.", "MEDIUM", ["Async", "Coding"],
`Before:

§§§js
getUser(id, (err, user) => {
  if (err) return cb(err);
  getOrders(user.id, (err, orders) => {
    if (err) return cb(err);
    cb(null, { user, orders });
  });
});
§§§

After (promisify once, flat flow, one error path, parallel where independent):

§§§js
const getUserP = promisify(getUser);
const getOrdersP = promisify(getOrders);

async function loadProfile(id) {
  const user = await getUserP(id);
  const orders = await getOrdersP(user.id);        // depends on user, so sequential
  return { user, orders };
}
// independent calls: const [a, b] = await Promise.all([getA(), getB()]);
§§§

Callers use §try/catch§ (or §.catch§) instead of the error-first convention. Check that **errors** still propagate, that **resource cleanup** uses §finally§, and avoid mixing styles in one function.`),
          gq(G9, "node-scenario-design-job-queue", "Design a background job system for sending emails", "Queue, worker, retries and idempotency.", "HARD", ["Queues", "Architecture"],
`**Flow:** the API **enqueues** a small message (§{ type: "send-email", userId, template }§) and returns immediately. A **worker** consumes it, looks up current data, sends via **SES/SMTP**, records the result.

Design points:
- **Durable queue**: **SQS** or **BullMQ (Redis with persistence)**, not an in-memory array (lost on restart).
- **Idempotency**: a job id / "already sent" marker, since delivery is **at-least-once**.
- **Retries with exponential backoff and jitter**, a **max attempts**, and a **dead-letter queue** with alarms.
- **Rate limits** to the email provider; **concurrency control**.
- **Validate** payloads; **never put secrets or whole records** in messages.
- **Graceful shutdown** of the worker (finish in-flight jobs).
- **Observability**: queue depth, age of oldest job, failures; an admin view of dead letters.
- **Scale workers** by queue depth; keep API and worker deployable separately.`, [], ["background-jobs-and-queues"]),
          gq(G9, "node-scenario-implement-rate-limiter", "Implement a simple in-memory rate limiter (and say why it is not enough)", "Fixed window counter in a Map, then the production caveats.", "MEDIUM", ["Coding", "Security"],
`§§§js
const hits = new Map();                         // key -> { count, resetAt }
function rateLimit({ windowMs, limit }) {
  return (req, res, next) => {
    const key = req.ip, now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) { entry = { count: 0, resetAt: now + windowMs }; hits.set(key, entry); }
    entry.count++;
    if (entry.count > limit) {
      res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ error: { code: "RATE_LIMITED" } });
    }
    next();
  };
}
§§§

Why it is **not enough for production**: the Map is **per process** (several instances each allow the full limit), is **lost on restart**, **grows without bound** unless entries are purged, fixed windows allow **double bursts** at the boundary, and §req.ip§ is wrong behind a proxy without §trust proxy§. Use **Redis** (atomic §INCR§ + §EXPIRE§ or a Lua script) with a library like **rate-limiter-flexible**, and consider token bucket.`, [], ["rl-redis-implementation"]),
          gq(G9, "node-tell-me-about-your-project", "Tell me about a Node.js project you built", "A structured answer using the PrepHub API.", "MEDIUM", ["Architecture", "Node.js"],
`**A model answer (PrepHub API):** "A **TypeScript Express** API (ES modules, strict mode) for an interview-prep content site, with PostgreSQL via **Prisma**.

- **Layered code**: routes, controllers, services, repos, DTOs and mappers; **Zod schemas** validate input and generate the **Swagger** docs.
- **Two APIs**: a public read-only **Delivery** API (cache headers, ETags, full-text search with a generated tsvector and GIN index) and an authenticated **Management** API.
- **Auth**: bcrypt, a short-lived JWT in an httpOnly cookie plus a **rotating refresh token with reuse detection**, session check on each request, **RBAC by permissions** with escalation guards, advisory locks for races.
- **Reliability**: global error handler with typed errors and request ids, **pino** structured logging with redaction, graceful shutdown, an **append-only audit log** (DB trigger) written through an **in-process job queue** with retries and a dead-letter list.
- **Config**: Zod-validated environment.

Trade-offs I would raise: the in-process queue loses jobs on crash (plan: SQS/BullMQ), and caching/rate limiting are planned with Redis."`,
            ["What would you change at larger scale?", "How do you test it?"]),
        ],
      },
    ],
  },
];

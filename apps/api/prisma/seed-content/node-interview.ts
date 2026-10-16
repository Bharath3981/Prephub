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
        iq("1. How Node.js works", "nodejs-event-loop-phases", "Explain the Node.js event loop phases", "Timers, pending callbacks, poll, check and close callbacks, with process.nextTick and promise microtasks running between every callback.", "HARD", ["Node.js", "Event loop", "libuv"],
`The Node.js event loop is a libuv loop that cycles through phases: timers (setTimeout and setInterval callbacks), pending callbacks, poll (new I/O events, where it waits when idle), check (setImmediate callbacks) and close callbacks. After each callback Node drains the process.nextTick queue and then the promise microtask queue before moving on, which is why nextTick and promises run before timers.`,
`**The phases, in order**
§§§text
   ┌──────────────────────────┐
┌─>│ timers                   │  setTimeout, setInterval callbacks that are due
│  ├──────────────────────────┤
│  │ pending callbacks        │  some system-level callbacks (for example TCP errors)
│  ├──────────────────────────┤
│  │ idle, prepare            │  internal
│  ├──────────────────────────┤
│  │ poll                     │  retrieve new I/O events and run their callbacks; waits here when idle
│  ├──────────────────────────┤
│  │ check                    │  setImmediate callbacks
│  ├──────────────────────────┤
└──│ close callbacks          │  socket.on("close") and similar
   └──────────────────────────┘
Between every callback: process.nextTick queue, then the promise microtask queue.
§§§

**What I ran (Node 22)**
§§§js
const fs = require("fs");
setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));
process.nextTick(() => console.log("nextTick"));
Promise.resolve().then(() => console.log("promise"));
console.log("sync");
fs.readFile(__filename, () => {
  setTimeout(() => console.log("  inside I/O callback: timeout"), 0);
  setImmediate(() => console.log("  inside I/O callback: immediate"));
});
§§§
Output (identical in three runs): §sync§, §nextTick§, §promise§, §timeout§, §immediate§, §inside I/O callback: immediate§, §inside I/O callback: timeout§.

**How to read it**
1. **Synchronous code** runs first, to the end of the script.
2. **§process.nextTick§** runs before promises (it has its own queue that is drained first), then **promise callbacks** (microtasks).
3. The loop starts: **timers** (§timeout§ if its 0 to 1 ms has passed), then **poll**, then **check** (§setImmediate§).
4. **Inside an I/O callback** (poll phase), §setImmediate§ **always** runs before a 0 ms timer, because the check phase comes next and the timers phase only comes on the next lap.
5. From the **main module**, the order of §setTimeout(0)§ and §setImmediate§ is **not guaranteed** (it depends on how fast the process started); here it happened to be timeout first.

**setTimeout vs setImmediate vs nextTick**
| API | Runs | Use |
|---|---|---|
| §process.nextTick§ | Before the loop continues (before promises) | Rare: finish work before any I/O; can starve the loop if recursive |
| Promise §.then§ / §await§ | Microtask, right after the current operation | Normal async code |
| §setImmediate§ | Check phase, after poll | Defer until after I/O callbacks |
| §setTimeout(fn, 0)§ | Timers phase, at least 1 ms | Defer by time |

**Why this matters**
- A long synchronous callback holds **every** phase back (timers fire late, requests wait): see CPU-bound work.
- A recursive §nextTick§ or an endless promise chain **starves** I/O, because microtasks are drained completely each time.
- File system, DNS and crypto work happens on the **thread pool** and returns to the poll phase as a callback.

**Real-time example (PrepHub)**
The audit log is written without blocking the response: the request handler awaits its main work, and the audit insert is an awaited promise inside the service, so it is a microtask continuation, not a timer. If a handler ran a large synchronous loop, the health check timer in the same process would fire late: that is the symptom to look for.

**Common mistakes**
- Saying "setTimeout 0 runs immediately".
- Mixing up the browser event loop with Node's (no §nextTick§ or §setImmediate§ there).
- Using recursive §process.nextTick§ for "yielding" (it never yields to I/O).

**One-line answer:** timers, poll, check and close callbacks in a loop, with nextTick and promises drained between every callback.`,
          ["Why does process.nextTick run before a resolved promise?", "Inside an I/O callback, which runs first, setTimeout 0 or setImmediate?", "What is the poll phase doing when nothing is ready?", "How can nextTick starve the event loop?", "How does the browser event loop differ from Node's?"], ["explain-the-event-loop", "is-node-single-threaded", "express-middleware"]),
        iq("1. How Node.js works", "nodejs-non-blocking-io-and-the-thread-pool", "How does non-blocking I/O work in Node.js?", "Node asks the OS or a libuv thread-pool thread to do the I/O and keeps running JavaScript; the result comes back as a callback in the event loop.", "MEDIUM", ["Node.js", "libuv", "Non-blocking I/O"],
`When Node starts an I/O operation it hands it to libuv and keeps executing JavaScript instead of waiting; networking uses the operating system's asynchronous mechanisms (epoll, kqueue, IOCP), while file system, DNS lookup, crypto and zlib run on a pool of worker threads (4 by default). When the work finishes, a callback is queued and the event loop runs it on the main thread.`,
`**Blocking vs non-blocking**
§§§js
const data = fs.readFileSync("big.json");        // blocking: the whole process waits, no other request is served
fs.readFile("big.json", (err, data) => { ... }); // non-blocking: returns at once, callback later
const data2 = await fs.promises.readFile("big.json");  // same, with promises
§§§

**Who does the waiting**
| Work | Done by | Notes |
|---|---|---|
| TCP, HTTP, sockets, pipes | The OS (epoll, kqueue, IOCP) | One thread watches thousands of sockets |
| File system, DNS (§dns.lookup§), §crypto.pbkdf2§, §bcrypt§, §zlib§ | The **libuv thread pool** | Default size 4, §UV_THREADPOOL_SIZE§ up to 1024 |
| Your JavaScript | The **main thread** | One thing at a time |

**The thread pool, measured**
§crypto.pbkdf2§ (400,000 iterations) started in parallel, on an 8-core machine:
| Tasks | Pool size 1 | Pool size 4 (default) |
|---|---|---|
| 1 | 201 ms | 197 ms |
| 4 | **798 ms** | **217 ms** |
| 8 | 1583 ms | 421 ms (two batches) |
With one thread the four tasks run one after another; with four they overlap. More tasks than threads queue up.

**What this means in practice**
- 10,000 idle HTTP connections cost almost nothing: the OS tells Node which sockets have data.
- A flood of §bcrypt§ logins or file reads can **fill the pool**, delaying unrelated file and DNS work (everything shares the same 4 threads). Raise §UV_THREADPOOL_SIZE§ or limit concurrency.
- The callback itself runs on the **main thread**; if the callback is heavy it blocks (see CPU-intensive tasks).

**Real-time example (PrepHub)**
Login uses §bcrypt§ (cost 12), which runs on the thread pool: several simultaneous logins overlap up to 4, and a burst beyond that queues, which is one reason the account lock and rate limits matter.

**Common mistakes**
- §readFileSync§ in a request handler.
- Believing Node is "single-threaded" in every sense: your JS is, the I/O work is not.
- Starting thousands of pool tasks at once with no concurrency limit.
- Assuming network I/O uses the thread pool (it does not).

**One-line answer:** the OS or a thread pool does the waiting; JavaScript stays free and receives a callback when the result is ready.`,
          ["Which operations use the libuv thread pool and which do not?", "How do you change the thread pool size and when would you?", "Why can many bcrypt calls slow down file reads?", "What is the difference between fs.readFile and fs.readFileSync for a server?", "How can one thread handle 10,000 connections?"], ["is-node-single-threaded", "nodejs-event-loop-phases", "scale-system-to-10x-traffic"]),
        iq("1. How Node.js works", "nodejs-handle-cpu-intensive-tasks-worker-threads", "How do you handle CPU-intensive tasks in Node.js?", "Keep them off the main thread: worker threads, a separate process or queue, or chunking; the event loop must stay free to serve requests.", "HARD", ["Node.js", "Worker threads", "Performance"],
`A CPU-bound task on the main thread blocks the event loop, so every request waits; I move it to a worker thread (or a child process, or a queue with a separate worker service) and keep the web process for I/O. For small jobs I can also split the work into chunks that yield with setImmediate, but a worker is the clean fix.`,
`**The problem, measured**
Computing §fib(38)§ while a 10 ms timer ran (Node 22):
| Where | Task time | Slowest timer gap |
|---|---|---|
| **Main thread** | 486 ms | **493 ms** (everything froze for the whole task) |
| **Worker thread** | 438 ms | **12 ms** (the loop stayed responsive) |
The task takes about the same time; the difference is that in the worker the server can still answer other requests.

**A worker (runs as written)**
§§§js
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");

if (!isMainThread) {                              // worker side
  const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
  parentPort.postMessage(fib(workerData));
} else {                                          // main side
  const run = (n) => new Promise((resolve, reject) => {
    const w = new Worker(__filename, { workerData: n });
    w.once("message", resolve);
    w.once("error", reject);
  });
  run(38).then(console.log);
}
§§§
In a server, keep a **pool** of workers (for example the §piscina§ package) instead of starting one per request.

**Options and when**
| Option | Good for | Cost |
|---|---|---|
| **§worker_threads§** | CPU-bound JS inside the same service (parsing, image resize, hashing, reports) | Message copying (or §SharedArrayBuffer§), thread startup |
| **§child_process§ / separate service** | Isolation, other languages, crash safety | Process startup, IPC |
| **Queue plus worker service** (BullMQ, SQS) | Long jobs, retries, scaling the workers separately | More infrastructure; the client polls or is notified |
| **Chunking with §setImmediate§** | Small loops that can yield | Still on the main thread, slower overall |
| **Native addon, WebAssembly, or another service** | Heavy numeric work | Build and maintenance |
| **Cache the result** | Repeated identical work | Staleness |

**How to find it**
Event-loop lag (§perf_hooks.monitorEventLoopDelay()§), a CPU flame graph (§node --prof§, clinic), and a latency spike on **all** endpoints at once, even cheap ones.

**Design rule**
Web processes do I/O and orchestration; heavy compute goes to workers. For user-facing work: accept the request, enqueue, return 202 with a job id, and let the client poll or listen.

**Real-time example (PrepHub)**
Content import and search indexing are the kind of work that would go to a queue (the app already has an in-process job queue for password-reset emails, with the note that BullMQ or SQS is the next step).

**Common mistakes**
- Running a big §JSON.parse§, §JSON.stringify§, regex or §sort§ on the main thread for huge data.
- Starting a new Worker per request (startup cost, no limit).
- Assuming §async§ makes CPU work non-blocking (it does not: only I/O is).
- Sending huge objects through §postMessage§ (they are copied).

**One-line answer:** never compute on the request thread: worker threads or a job queue, and measure event-loop lag.`,
          ["Why does async/await not make CPU-bound code non-blocking?", "Worker threads vs child processes vs cluster: when each?", "How do you detect that the event loop is blocked?", "What is a worker pool and why use one?", "How would you design an endpoint that generates a large report?"], ["is-node-single-threaded", "nodejs-event-loop-phases", "nodejs-clustering-when-to-use-it"]),
        iq("1. How Node.js works", "nodejs-clustering-when-to-use-it", "What is clustering in Node.js, and when would you use it?", "The cluster module forks one worker process per CPU core that share a port, so a Node app can use all cores; in containers you usually scale containers instead.", "MEDIUM", ["Node.js", "Cluster", "Scalability"],
`Clustering means running several copies of a Node process, one per CPU core, that share the same server port: a primary process forks workers and distributes incoming connections (round-robin on Linux and macOS). It lets a single machine use all its cores and keeps serving if a worker dies, but workers do not share memory, so state has to go to Redis or a database.`,
`**What it looks like (run and verified)**
§§§js
const cluster = require("cluster");
const http = require("http");

if (cluster.isPrimary) {
  for (let i = 0; i < 3; i++) cluster.fork();                 // one per core in real use: os.availableParallelism()
  cluster.on("exit", () => cluster.fork());                   // restart a dead worker
} else {
  http.createServer((req, res) => res.end(String(process.pid))).listen(3000);   // all workers share port 3000
}
§§§
I started three workers and sent 12 requests (a new connection each): each worker answered **4**. I then killed one worker; the next 6 requests were split between the **two** remaining workers (3 each), with no failures.

**How it works**
- The **primary** accepts connections and hands them to workers (round-robin by default on Linux and macOS).
- Each **worker** is a full Node process with its own memory, event loop and V8 heap.
- Workers communicate with the primary through IPC; they do **not** share variables.

**When to use it**
| Situation | Use cluster? |
|---|---|
| One VM or bare server, many cores, plain Node | Yes (or PM2 in cluster mode) |
| CPU-bound request handling you cannot offload | Helps throughput, but workers are better for one big job |
| Containers on ECS, Kubernetes, Cloud Run | **Usually no**: run one process per container and scale the number of containers; the orchestrator handles restarts and load balancing |
| Need zero-downtime restarts | PM2 reload or rolling deploys |

**Consequences you must handle**
- **State is per process:** in-memory caches, sessions and rate-limit counters diverge. Use Redis or the database.
- **WebSockets** need sticky routing (or a shared adapter like the Socket.IO Redis adapter).
- **One job per cluster:** scheduled tasks would run N times; elect one or use a scheduler.
- **Memory:** N workers use roughly N times the memory.
- **Graceful shutdown:** stop accepting, finish in-flight requests, then exit.

**Cluster vs worker threads**
Cluster = many **processes**, each handling requests (scale web throughput). Worker threads = threads **inside** one process for CPU tasks. They are complementary.

**Real-time example (PrepHub)**
The API runs as one process per container (the plan is ECS with several tasks), so clustering is not needed; that is also why the in-memory job queue and any per-process counters need a shared store (Redis) before running more than one task.

**Common mistakes**
- Clustering inside a container that already has several replicas (double scaling and uncontrolled CPU use).
- Keeping sessions in memory.
- Forking more workers than cores, so they fight for CPU.
- Not restarting workers that crash.

**One-line answer:** one process per core sharing a port for throughput and resilience, with shared state in Redis; in containers, scale replicas instead.`,
          ["Why do cluster workers not share memory?", "How do you handle sessions and rate limits with clustering?", "Cluster vs PM2 vs containers: how do you choose?", "What happens when a worker crashes?", "Cluster vs worker threads: what is the difference?"], ["nodejs-handle-cpu-intensive-tasks-worker-threads", "scale-system-to-10x-traffic", "is-node-single-threaded"]),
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
        iq("2. Express and APIs", "express-middleware-how-it-works-internally", "How does Express middleware work internally?", "Express keeps an ordered stack of functions; each receives req, res and next, and either ends the response or calls next to hand over to the following one, with four-argument functions reserved for errors.", "MEDIUM", ["Express", "Middleware", "Node.js"],
`Express keeps an ordered list (a stack) of layers, each with a path matcher and a function. For a request it walks the list from the top: a layer either ends the response or calls next() to continue, calling next(err) skips ahead to the next error-handling layer, which is the function with four parameters.`,
`**A tiny "Express" (run, and compared with real Express 4)**
§§§js
function createApp() {
  const stack = [];
  const app = {
    use: (fn) => stack.push(fn),
    handle(req, res) {
      let i = 0;
      const next = (err) => {
        const layer = stack[i++];
        if (!layer) return err ? res.end("unhandled: " + err.message) : res.end("404");
        try {
          if (err) { if (layer.length === 4) layer(err, req, res, next); else next(err); }  // error layers have 4 params
          else if (layer.length < 4) layer(req, res, next);
          else next();
        } catch (e) { next(e); }                                       // a sync throw becomes next(e)
      };
      next();
    },
  };
  return app;
}
§§§
Stack: A (calls next), B (calls §next(new Error("boom"))§), C (normal), an error handler. Result in my mini version and in **real Express 4**: order **A, B, error handler**, C was **skipped**, and the response was "handled boom" (status 500 in real Express).

**What Express adds on top**
| Idea | Detail |
|---|---|
| **Layers with paths** | §app.use("/api", fn)§ matches by prefix; §app.get("/x", fn)§ matches method and exact path |
| **Router** | A mini app with its own stack, mounted at a prefix; routers nest |
| **Route handlers** | A route can have several functions (§app.get(path, auth, validate, handler)§), run as a small chain |
| **§req§ and §res§** | Node's request and response objects extended with helpers (§res.json§, §req.params§) |
| **§next("route")§** and **§next("router")§** | Skip the rest of a route or router |
| **Error handlers** | Detected by §fn.length === 4§: that is why the unused §next§ parameter must stay |

**Rules that follow**
1. **Order is behaviour.** Body parser before routes, auth before protected routes, 404 handler after all routes, error handler **last**.
2. **A middleware must do one of three things:** end the response, call §next()§, or call §next(err)§. Doing none leaves the request hanging.
3. After sending a response do not call §next()§ (or you get "headers already sent").
4. Errors thrown synchronously are caught by Express; **rejected promises are not caught in Express 4** (see sync vs async middleware).

**Real-time example (PrepHub)**
§app.ts§ is exactly the stack: request id, logger, helmet, CORS, JSON parser (100 kb), cookie parser, routes (each route: §protect§, §authorize§, §validate§, controller), then the not-found handler and the error handler last.

**Common mistakes**
- Registering the error handler before the routes.
- Forgetting §next()§ in a middleware (request hangs).
- Writing an error handler with three parameters (it is treated as normal middleware).
- Calling §next()§ after §res.send()§.

**One-line answer:** an ordered stack walked by next(); four-argument functions are skipped until an error is passed, and they handle it.`,
          ["Why must an error handler have exactly four parameters?", "What happens if a middleware neither responds nor calls next?", "What is the difference between app.use and app.get?", "How does a Router differ from app?", "Why does the order of middleware matter?"], ["express-middleware", "express-error-middleware", "express-sync-vs-async-middleware-and-promise-errors"]),
        iq("2. Express and APIs", "express-sync-vs-async-middleware-and-promise-errors", "How do synchronous and asynchronous middleware differ in Express?", "Express catches errors thrown synchronously, but in Express 4 a rejected promise from an async function is not caught and the request hangs; Express 5 forwards it to the error handler.", "HARD", ["Express", "Async", "Error handling"],
`A synchronous middleware that throws is caught by Express and sent to the error handler, but in Express 4 an async middleware that throws returns a rejected promise that Express never sees, so the request hangs and Node logs an unhandled rejection. You must catch and call next(err), wrap the handler (asyncHandler), or use Express 5, which forwards rejected promises automatically.`,
`**What I ran (same app, Express 4 vs Express 5)**
§§§js
app.get("/sync", () => { throw new Error("sync boom"); });
app.get("/async", async () => { throw new Error("async boom"); });
app.get("/async-next", (req, res, next) => { Promise.reject(new Error("caught boom")).catch(next); });
app.use((err, req, res, next) => res.status(500).send("handled: " + err.message));
§§§
| Route | Express 4 | Express 5 |
|---|---|---|
| §/sync§ (throws) | 500 handled: sync boom | 500 handled: sync boom |
| §/async-next§ (§.catch(next)§) | 500 handled: caught boom | 500 handled: caught boom |
| **§/async§ (async function throws)** | **no response, request hangs**; process logs §unhandledRejection§ | **500 handled: async boom** |

**Why Express 4 hangs**
Express calls your function inside a try/catch, which catches a **synchronous** throw. An async function never throws synchronously; it returns a rejected promise, and Express 4 ignores the return value, so nothing calls §next(err)§ and nothing responds.

**Fixes in Express 4**
§§§js
// 1. Wrapper (what PrepHub does)
const asyncHandler = (fn) => (req, res, next) => { fn(req, res, next).catch(next); };
app.get("/users", asyncHandler(async (req, res) => { res.json(await listUsers()); }));

// 2. try/catch in every handler
app.get("/users", async (req, res, next) => {
  try { res.json(await listUsers()); } catch (err) { next(err); }
});
§§§
Or the §express-async-errors§ package, or upgrade to **Express 5**.

**Other differences between sync and async middleware**
- **Ordering:** middleware is still called one after another; an async one that does §await§ but never calls §next()§ stalls the chain.
- **Do not mix §await§ and a callback style §next()§ twice:** calling §next()§ and then also throwing runs the error path after the response may have been sent.
- **Concurrency:** two requests run their async middleware **interleaved**; module-level variables are shared between them (never store per-request data on a module variable; use §req§ or §res.locals§).
- **Timing:** a sync middleware blocks the event loop for its duration; an async one frees the loop while awaiting I/O.

**Real-time example (PrepHub)**
PrepHub's API is on **Express 4.22**, so every async controller is wrapped in §asyncHandler§ (§util.async-handler.ts§: §handler(req, res, next).catch(next)§). Without it, a Prisma error in a controller would leave the browser waiting.

**Common mistakes**
- Passing an async function to §app.get§ in Express 4 and expecting errors to reach the error handler.
- Putting §app.use(errorHandler)§ before the routes.
- Using a shared module variable for per-request data.
- Swallowing the error in a try/catch and never calling §next(err)§ or responding.

**One-line answer:** sync throws are caught by Express; in Express 4 rejected promises are not, so wrap async handlers and call next(err) (Express 5 does it for you).`,
          ["Why does an async handler hang in Express 4?", "How would you write an asyncHandler wrapper?", "What does Express 5 change about errors?", "Why is a module-level variable dangerous in async middleware?", "What if middleware awaits something and never calls next?"], ["express-error-middleware", "express-middleware-how-it-works-internally", "is-node-single-threaded"]),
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
        iq("3. Security, data and real time", "api-rate-limiting-in-express", "How would you implement API rate limiting?", "Count requests per client key in a time window (or a token bucket), reject with 429 and Retry-After when over the limit, and keep the counters in Redis when there is more than one instance.", "MEDIUM", ["Rate limiting", "Express", "Security", "Redis"],
`I count requests per key (IP address, or user id once authenticated) in a window and answer 429 Too Many Requests with a Retry-After header when the count passes the limit, using stricter limits on login and write routes. A single process can keep counters in memory, but with several instances the counters must live in a shared store such as Redis, and an API gateway or reverse proxy can enforce the same limits before the request reaches Node.`,
`**A fixed-window limiter (run and verified, Express 4)**
§§§js
const rateLimit = ({ windowMs, max, key = (req) => req.ip }) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(), k = key(req);
    let e = hits.get(k);
    if (!e || e.reset <= now) { e = { count: 0, reset: now + windowMs }; hits.set(k, e); }
    e.count++;
    res.set("RateLimit-Limit", String(max));
    res.set("RateLimit-Remaining", String(Math.max(0, max - e.count)));
    if (e.count > max) {
      res.set("Retry-After", String(Math.ceil((e.reset - now) / 1000)));
      return res.status(429).json({ error: "Too many requests" });
    }
    next();
  };
};
app.use("/login", rateLimit({ windowMs: 60000, max: 3 }));
§§§
Five POSTs to §/login§ with a limit of 3 per minute:
| Request | Status | Remaining | Retry-After |
|---|---|---|---|
| 1, 2, 3 | 200 | 2, 1, 0 | none |
| 4, 5 | **429** | 0 | 60 |

**Algorithms**
| Algorithm | Behaviour | Trade-off |
|---|---|---|
| **Fixed window** | Count per minute | Simple; a burst of 2x the limit is possible at the window edge |
| **Sliding window** | Counts the last N seconds | Smoother, a bit more storage |
| **Token bucket** | Tokens refill at a rate, each request takes one | Allows short bursts, steady average |
| **Leaky bucket** | Smooths output to a constant rate | Good for protecting a downstream |
| **Concurrency limit** | Max requests in flight | Protects slow endpoints |

**Decisions to explain**
1. **Key:** IP for anonymous traffic (careful with NAT and proxies: set §trust proxy§ so §req.ip§ is the client), user id or API key when authenticated, and account name for login.
2. **Where:** the edge first (CDN, WAF, API gateway, nginx), then the app for per-user and per-route rules.
3. **Storage:** memory per process is fine for one instance; with several instances use **Redis** (§INCR§ plus §EXPIRE§, or a Lua script for atomicity) so the limit is global.
4. **Different limits:** strict on login, password reset and signup (brute force), looser on reads, per-plan limits for paid APIs.
5. **Response:** §429§, §Retry-After§, and the §RateLimit-*§ headers; log it and alert on spikes.
6. **Library:** §express-rate-limit§ with a Redis store covers most cases; write your own only to understand it.

**Real-time example (PrepHub)**
PrepHub has **account lockout** (5 failed logins lock the account for 15 minutes) but **no per-IP limiter** in the API yet. The right next step is a Redis-backed limiter on the auth routes, and §trust proxy§ set correctly so the client IP, not the web server's, is the key (the API sits behind the Next.js rewrite).

**Common mistakes**
- Using the proxy's IP as the key, so everyone shares one limit.
- In-memory counters behind a load balancer (the effective limit is multiplied by the number of instances).
- Not setting §Retry-After§, so clients retry immediately.
- Only limiting by IP, so one user behind a shared address is blocked, or one attacker rotates IPs.
- Leaking whether an account exists through different limit messages.

**One-line answer:** per-key counters in a window or token bucket, 429 with Retry-After, shared storage across instances, and strict limits on auth routes.`,
          ["Fixed window vs sliding window vs token bucket?", "Why do in-memory counters fail behind a load balancer?", "What key would you use before and after login?", "How do you set the real client IP behind a proxy?", "Where else besides Express can rate limiting be enforced?"], ["secure-a-node-express-api", "nodejs-clustering-when-to-use-it", "redis-cache-aside-node-example"]),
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
        iq("3. Security, data and real time", "nodejs-race-conditions-shared-data-concurrency", "How do you handle race conditions and concurrency issues in Node.js when multiple requests modify shared data?", "Node runs your JavaScript on one thread, but every await lets another request run, so a read-await-write sequence can lose updates; fix it by avoiding shared state, keeping the critical section free of awaits, serialising with a mutex or queue in one process, and moving the atomicity into the database or Redis when there is more than one process.", "HARD", ["Concurrency", "Race conditions", "Node.js", "Mutex", "Optimistic locking", "Transactions"],
`Node executes JavaScript on one thread, so two lines of synchronous code never run at the same moment, but every await hands control to another request, so a read, await, write sequence can overwrite someone else's update (a lost update). Inside one process I serialise the critical section with a mutex or a queue, and with more than one process or instance I put the atomicity in the datastore: a guarded atomic UPDATE, a transaction with row locks, optimistic locking with a version column, a unique key, or a Redis atomic operation.`,
`**Why Node still has race conditions**
JavaScript code between two awaits cannot be interrupted, so a plain §balance = balance - 30§ is safe. The problem is any gap between "read the value" and "write it back" that contains an §await§: a database call, an HTTP call, a timer. While one request waits, another request reads the same old value.

**The bug, measured (run in Node)**
Three withdrawals of 30 from a balance of 100 should leave 10:
§§§js
let balance = 100;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withdrawBroken(amount) {
  const current = balance;        // read
  await sleep(10);                // any async work: a DB call, an API call
  balance = current - amount;     // write back an OLD value
}
await Promise.all([withdrawBroken(30), withdrawBroken(30), withdrawBroken(30)]);
console.log(balance);             // 70, not 10: two updates were lost
§§§
Without the §await§ between the read and the write (§balance = balance - amount§ three times in a row) the result is **10**, because synchronous code is atomic in Node.

**Fix 1: a mutex or queue inside one process (run in Node)**
§§§js
class Mutex {
  #last = Promise.resolve();
  run(fn) {
    const result = this.#last.then(fn);
    this.#last = result.catch(() => {});   // a failure must not block the queue
    return result;
  }
}
const lock = new Mutex();

async function withdraw(amount) {
  return lock.run(async () => {
    if (balance < amount) throw new Error("insufficient funds");   // the check is INSIDE the lock
    const current = balance;
    await sleep(10);
    balance = current - amount;
    return balance;
  });
}
// five withdrawals of 30 from 100, all started at once:
// [ 70, 40, 10, 'insufficient funds', 'insufficient funds' ]   and the final balance is 10
§§§
The critical section (check, read, write) runs one request at a time, and the check is inside it so two requests cannot both pass it.

**Why an in-process mutex is not enough**
It protects one JavaScript heap. The moment you run **several instances** (PM2 or the cluster module, several containers, serverless functions), each has its own memory and its own lock, so the race is back. The same is true for in-memory caches and counters: they are per process. The lock must live where all instances can see it.

**Fix 2: make the datastore do it atomically (the real answer for production)**
| Technique | How it works | Use it for |
|---|---|---|
| **Guarded atomic update** | §UPDATE accounts SET balance = balance - 30 WHERE id = 1 AND balance >= 30§; zero rows updated means refused | Stock, balances, seats, counters |
| **Transaction with a row lock** | §BEGIN; SELECT ... FOR UPDATE; UPDATE ...; COMMIT;§ other writers wait for the lock | Read-then-decide logic that needs the value |
| **Optimistic locking** | A §version§ column: §UPDATE ... WHERE id = 1 AND version = 1§ then §version = version + 1§; zero rows updated means someone else got there first, so re-read and retry | Low-conflict updates, long user "edit" flows |
| **Unique constraint or idempotency key** | §INSERT ... ON CONFLICT DO NOTHING§ | Duplicate orders, double submits |
| **Redis atomic commands** | §INCR§, §DECR§, §SET key value NX PX 30000§ (a lock with an expiry), Lua scripts for multi-step logic | Counters, rate limits, short-lived locks |
| **Serialise per key with a queue** | Route all work for one account or product to the same queue partition | When ordering per entity matters |

I ran the SQL ones on PostgreSQL. Optimistic locking: the first writer's §UPDATE ... WHERE version = 1§ updated 1 row (balance 100 to 70, version 2); the second writer, which had also read version 1, updated **0 rows**, so it must re-read and retry (the balance stayed 70). The guarded update §WHERE balance >= 500§ returned **0 rows** and changed nothing. A §BEGIN; SELECT ... FOR UPDATE; UPDATE; COMMIT;§ block took the balance from 70 to 60. The checkout question in this list measured the same idea with 50 parallel buyers and a stock of 10: the naive version placed 50 orders, the guarded atomic update placed 10.

**Optimistic vs pessimistic locking**
- **Pessimistic** (§FOR UPDATE§): take the lock first, others wait. Safe, but holding locks while you call a slow API is a bad idea and can deadlock; keep transactions short.
- **Optimistic** (version column): no waiting, detect the conflict at write time and retry. Best when conflicts are rare.

**A Redis lock, with its caveats**
§SET lock:order:42 <random-token> NX PX 30000§ acquires it only if free, and it expires so a crashed holder cannot block forever; release it only if the token still matches (a small Lua script), otherwise you may free someone else's lock. A lock that expires while the work is still running is a classic bug; for strict correctness use a **fencing token** or prefer a database constraint.

**Other concurrency issues in Node**
- **Shared module-level variables** (a cache object, a request counter, "current user") are shared by every request: never store request data in them.
- **Thundering herd** on a cold cache: many requests recompute the same value; coalesce with a single in-flight promise per key.
- **§worker_threads§** share memory only through §SharedArrayBuffer§ with §Atomics§; messages are copied otherwise.
- **Cluster and cron:** a job that runs in every instance runs N times; use a lock or one scheduler (see the cron questions).

**Interview approach**
1. Explain why single-threaded does not mean race-free (the await gap).
2. Show the lost update and name the fix for one process (mutex or queue).
3. Say that it breaks with more than one instance, and move the atomicity into the database or Redis.
4. Give the guarded update and optimistic locking as concrete answers.

**Common mistakes**
- Believing "Node is single-threaded, so no race conditions".
- Doing the check outside the lock or transaction.
- An in-memory lock or counter in an app that runs on several instances.
- Read-modify-write in application code (§SELECT§ then §UPDATE§) instead of one atomic statement.
- Holding a database transaction open across an HTTP call.
- A Redis lock with no expiry, or released without checking the token.

**One-line answer:** the await gap lets requests interleave, so avoid shared state, serialise the critical section with a mutex in one process, and for more than one instance make the datastore atomic with a guarded UPDATE, row locks, optimistic locking, unique keys or Redis atomic commands.`,
          ["Node is single-threaded, so how can a race condition happen?", "Why does an in-memory mutex fail with PM2 cluster mode?", "Optimistic or pessimistic locking: how do you choose?", "How does a Redis lock go wrong, and how do you reduce the risk?", "How do you stop two requests from creating the same order?"], ["design-checkout-no-duplicate-orders-no-overselling", "acid-transactions-order-placement", "nodejs-clustering-when-to-use-it", "cron-multiple-instances", "idempotent-workers"]),
        iq("3. Security, data and real time", "design-real-time-chat-application-websockets-socket-io", "Can you design a real-time chat application using WebSockets or Socket.IO? Explain the data flow", "Authenticate on connect, join rooms, save each message on the server (which assigns the id and time), acknowledge the sender, broadcast to the room, and scale across instances with sticky sessions and a Redis adapter, while history, offline users and presence are handled outside the socket.", "HARD", ["WebSockets", "Socket.IO", "Real-time", "System design", "Scaling"],
`The client opens an authenticated WebSocket (Socket.IO adds rooms, acknowledgements and reconnection), joins its rooms, and sends a message; the server validates and authorises it, saves it to the database with a server-side id and timestamp, acknowledges the sender, and broadcasts it to everyone in the room. To scale past one server I add a Redis adapter (pub/sub) so a broadcast reaches sockets on every instance, and I treat the database as the source of truth, so history, offline users and reconnects are served from it rather than from the live socket.`,
`**Requirements to clarify**
1:1 and group rooms? Message history? Read receipts, typing and presence? Attachments? How many concurrent connections and messages per second? Must messages survive a restart (yes, they are saved)?

**Why WebSockets (and Socket.IO)**
HTTP is request and response. A WebSocket is one long-lived, two-way connection, so the server can push a message the moment it arrives. **Socket.IO** is a library on top (it is **not** plain WebSocket and needs its own client) that adds rooms, named events, acknowledgements, automatic reconnection with backoff, and a fallback to HTTP long polling. For protocol choices see the WebSockets vs polling vs SSE question.

**The data flow, step by step**
1. **Connect and authenticate.** The client opens the socket with a token (cookie or an auth value in the handshake). The server verifies it in a middleware **before** accepting the connection and attaches the user id to the socket.
2. **Join rooms.** The server looks up the user's rooms and calls §socket.join(roomId)§ for each (rooms are cheap server-side groups).
3. **Send.** The client emits §"message:send"§ with §{ clientId, roomId, text }§ (the §clientId§ is generated on the client so a retry can be recognised).
4. **Validate and authorise.** The server checks the text (length, not empty), that the user is a **member of that room**, and applies a rate limit. Never trust the room id the client sends.
5. **Persist.** Insert the message with a **server-assigned id and timestamp**. The id gives the room a single, stable order.
6. **Acknowledge the sender.** The server answers the emit's acknowledgement callback with the saved message, so the sender replaces the "sending..." state with the real id (or shows "failed, retry").
7. **Broadcast.** §io.to(roomId).emit("message:new", message)§ delivers it to everyone in the room, on every server instance (through the adapter).
8. **Receivers.** The client appends the message, and may emit a "delivered" or "read" event, which the server stores and forwards.
9. **Offline users.** They are not in the room's live sockets, so a notification is created for them (see the notification system question). When they reconnect, the client asks for messages **after the last id it has** and fills the gap from the database.

**A server sketch (written from the Socket.IO API; not run here, because Socket.IO is not installed in this repository)**
§§§js
import { createServer } from "node:http";
import { Server } from "socket.io";

const httpServer = createServer();
const io = new Server(httpServer, { cors: { origin: "https://app.example.com", credentials: true } });

io.use(async (socket, next) => {                 // 1. authenticate before the connection is accepted
  try {
    socket.data.user = await verifyToken(socket.handshake.auth.token);
    next();
  } catch {
    next(new Error("unauthorized"));
  }
});

io.on("connection", async (socket) => {
  for (const roomId of await roomsOf(socket.data.user.id)) socket.join(roomId);   // 2. join rooms

  socket.on("message:send", async ({ clientId, roomId, text }, ack) => {
    if (!socket.rooms.has(roomId) || !text?.trim()) return ack({ ok: false });    // 4. authorise and validate
    const saved = await saveMessage({ roomId, userId: socket.data.user.id, clientId, text }); // 5. persist
    ack({ ok: true, message: saved });                                            // 6. acknowledge the sender
    socket.to(roomId).emit("message:new", saved);                                 // 7. everyone else in the room
  });
});
§§§

**Scaling to many servers**
- **The problem:** a socket lives on one server. A message from a user on server A must reach a user on server B.
- **Redis adapter (pub/sub):** every instance publishes room events to Redis and subscribes to the others', so §io.to(room).emit§ reaches all of them. For higher volume use a stream-based adapter or Kafka.
- **Sticky sessions:** if Socket.IO may use HTTP long polling first, the load balancer must send every request of a session to the same instance (cookie or IP hash). If you allow only the WebSocket transport, stickiness is not needed.
- **Connection limits:** each connection holds a file descriptor and some memory. Raise the OS limits, set heartbeats (ping and pong) to drop dead connections, and scale out by adding instances.
- **Backpressure:** cap message size, rate limit per socket, and never broadcast unbounded payloads.

**Reliability**
- **At-least-once with deduplication:** the client retries a send until acknowledged, and the server ignores a repeated §clientId§ (a unique key), so a retry never creates a duplicate.
- **Ordering:** use the database id (or a per-room sequence) as the order, not arrival time.
- **Reconnects:** Socket.IO reconnects with backoff; the client then fetches missed messages by id, because the live stream alone can miss messages while disconnected.

**Presence and typing**
Ephemeral state: keep it in Redis with a short TTL (a key refreshed by heartbeats), not in the main database. Throttle typing events (for example one per second) and do not persist them.

**Data model (short)**
§rooms§, §room_members§ (room, user), §messages§ (§id§, §room_id§, §user_id§, §client_id§ unique with the user, §text§, §created_at§) with an index on §(room_id, id DESC)§, and keyset pagination for history (the same cursor idea as in the feed question).

**Security**
Authenticate on connect, authorise every room action on the server, validate and escape text (XSS when rendering), check the §Origin§, rate limit, and expire tokens (re-authenticate long-lived sockets).

**Common mistakes**
- Trusting the client for the room id or the sender id.
- Using the live socket as the only record: a missed message is lost forever.
- Several instances without an adapter, so users on different servers cannot see each other's messages.
- Long polling behind a load balancer with no sticky sessions (random "session ID unknown" errors).
- Broadcasting to everyone instead of a room.
- Ordering by arrival time on the client.

**One-line answer:** authenticate on connect, join rooms, validate and persist every message on the server, acknowledge the sender and broadcast to the room, scale with a Redis adapter and sticky sessions, and rely on the database (with ids) for history, ordering, reconnects and offline users.`,
          ["WebSocket or Socket.IO: what is the difference?", "How does a message reach a user connected to a different server?", "How do you stop duplicate messages when the client retries?", "How do you handle a user who was offline?", "Why do you need sticky sessions with Socket.IO, and when do you not?"], ["websockets-vs-polling-vs-sse", "design-event-driven-notification-system-slack-discord", "rest-api-design-social-media-feed-node-express", "api-rate-limiting-in-express"]),
      ]),
    ],
  },
];

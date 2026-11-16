# Node.js interview questions: ranked list and tracker

One list of every Node.js / backend-in-Node question collected so far: the questions from the LinkedIn reports (`docs/LINKEDIN-INTERVIEW-REPORTS.md`, reports 5, 7, 9, 10, 17, 18, 22, 28, 29, 32, 34, 35, 37, 41), plus a
senior checklist for the topics no report has asked yet, with duplicates merged. **Ranked by how many reports asked each question** (#1 is the most asked); on a tie, the order added.
Same workflow as `docs/JS-INTERVIEW-QUESTIONS.md` and `docs/REACT-INTERVIEW-QUESTIONS.md`. This file is the **queue and the tracker**; model answers are not on the site unless asked.

## How this list is used

1. **"Next Node question":** take the lowest-numbered question whose status is `todo` (or `partly`). Explain it in depth: a two-sentence interview answer first, then the idea in plain words,
   how it works inside, **tricky follow-up questions with answers**, and a checklist of traps. For a **Coding** question: write it, run it, give the complexity, then the follow-up the
   interviewer would ask. For an **Output** question: predict first, then run it. Then set the status to `done` and add a line to the discussion log.
2. **A specific question:** if you name a question or a number, take that one.
3. **New questions from LinkedIn or elsewhere:** paste them; they are matched against this list (same question, different words = one row, which raises its rank).
4. Status: `todo`, `partly` (covered inside another discussion), `done`.
5. Types: Concept, Output, Coding, Design (system design), Discussion.

## Next up

**#7: Sync vs async middleware; promise rejections in Express 4 vs 5** (asked in 1 report)

Progress: **6 done**, 0 partly, 53 todo, out of 59 questions (40 asked in at least one report; 19 come from the senior checklist).

## Full list, ranked

| # | Question | Type | Times asked | Asked in | Status |
|---|---|---|---|---|---|
| 1 | Event loop: phases, `nextTick` vs microtasks vs `setImmediate` vs `setTimeout`, output order | Concept / Output | 6 | R5, R8, R9, R11, R13, R32 | done |
| 2 | Memory leaks in a Node service: causes, how to find and fix them (heap snapshots) | Concept | 3 | R9, R10, R18 | done |
| 3 | Race conditions with shared data in Node (two users book the last seat): the await gap, mutex, atomic SQL / Redis, optimistic locking | Concept / Coding | 4 | R7, R9, R22, R41 | done |
| 4 | How does Express middleware work internally? (build a mini Express) | Concept / Coding | 2 | R5, R32 | done |
| 5 | Centralized error handling in Express (error middleware, async errors) | Concept | 1 | R5 | done |
| 6 | API rate limiting: algorithms, in-memory vs Redis, `429` + `Retry-After` | Design / Coding | 1 | R5 | done |
| 7 | Sync vs async middleware; promise rejections in Express 4 vs 5 | Concept | 1 | R5 | todo |
| 8 | How does non-blocking I/O work? libuv and the thread pool | Concept | 1 | R5 | todo |
| 9 | Handling CPU-intensive tasks: worker threads, child processes, offloading | Concept / Coding | 2 | R5, R32 | todo |
| 10 | Clustering: what it is, when to use it, vs worker threads vs containers | Concept | 1 | R5 | todo |
| 11 | JWT vs sessions: which and why; how a JWT works | Concept | 2 | R5, R41 | todo |
| 12 | How do you secure a REST API in Node/Express? | Concept | 2 | R5, R32 | todo |
| 13 | Structure a production-ready MERN / Node application | Design | 1 | R5 | todo |
| 14 | Manage environment configuration and secrets | Concept | 1 | R5 | todo |
| 15 | Design a REST API for a social media feed (pagination, keyset cursor) | Design | 1 | R7 | todo |
| 16 | Caching with Redis to cut API latency (cache-aside, invalidation, stampede) | Design / Coding | 2 | R7, R28 | todo |
| 17 | Event-driven notification system: fan-out, retries, dedupe, dead-letter | Design | 2 | R7, R17 | todo |
| 18 | Real-time chat with WebSockets / Socket.IO; SSE vs WebSockets vs polling | Design | 4 | R7, R17, R34, R37 | todo |
| 19 | Monolith vs microservices: how to decide | Discussion | 2 | R7, R32 | todo |
| 20 | Monitoring and logging in production (Prometheus, ELK, structured logs) | Discussion | 1 | R7 | todo |
| 21 | Circuit breaker pattern: implement it | Coding | 1 | R17 | todo |
| 22 | Unique random numbers for 100 concurrent users (atomic pop, unique constraint + retry) | Design / Coding | 1 | R17 | todo |
| 23 | Transactional outbox: DB write succeeded but event publish failed | Design | 1 | R17 | todo |
| 24 | Distributed transaction: payment fails after stock reserved (saga, compensation) | Design | 1 | R17 | todo |
| 25 | Bulk upload with validation, duplicate detection, live progress | Design | 1 | R17 | todo |
| 26 | Rate yourself in Node.js; describe your experience | Discussion | 1 | R1 | todo |
| 27 | Streams: Readable/Writable/Transform, `pipeline`, backpressure | Concept / Coding | 0 | Senior | todo |
| 28 | Buffers, encodings, and why not to read large files with `readFile` | Concept | 0 | Senior | todo |
| 29 | `EventEmitter`: how it works, memory-leak warning, `once`, error event | Concept / Coding | 1 | R32 | todo |
| 30 | CommonJS vs ES modules in Node: loading, caching, interop, `require.cache` | Concept | 0 | Senior | todo |
| 31 | Unhandled rejections and uncaught exceptions: what Node does, what you should do | Concept | 0 | Senior | todo |
| 32 | Graceful shutdown: SIGTERM, draining connections, closing DB and queues | Coding | 0 | Senior | todo |
| 33 | `worker_threads` vs `child_process` vs `cluster` in detail (SharedArrayBuffer, message passing) | Concept | 0 | Senior | todo |
| 34 | Async patterns: callbacks, promises, `async/await`, `util.promisify`, `Promise.all` concurrency limits | Concept / Coding | 0 | Senior | todo |
| 35 | Implement a concurrency-limited async queue / pool (p-limit) | Coding | 0 | Senior | todo |
| 36 | `AsyncLocalStorage`: request context, correlation IDs | Concept | 0 | Senior | todo |
| 37 | Performance: profiling (`--prof`, `--inspect`, clinic), flame graphs, finding event-loop lag | Concept | 0 | Senior | todo |
| 38 | Express request lifecycle; `req`/`res` internals; body parsing limits | Concept | 0 | Senior | todo |
| 39 | File upload handling: multipart, streaming to S3, size limits | Coding | 0 | Senior | todo |
| 40 | Input validation (Zod/Joi), sanitisation, common vulnerabilities (injection, XSS, prototype pollution) | Concept | 0 | Senior | todo |
| 41 | Idempotency keys for POST/payments | Design | 0 | Senior | todo |
| 42 | Job queues (BullMQ): retries, backoff, delayed jobs, dead-letter | Design | 0 | Senior | todo |
| 43 | Database connection pooling and transactions in Node (Prisma / pg) | Concept | 0 | Senior | todo |
| 44 | Authentication flows: refresh tokens, rotation, cookies (`httpOnly`, `SameSite`), how to secure a cookie, CSRF | Concept | 1 | R41, Senior | todo |
| 45 | Testing Node APIs: unit vs integration, supertest, mocking, test DB | Discussion | 0 | Senior | todo |
| 46 | Logging, correlation IDs, and tracing across services (OpenTelemetry) | Concept | 0 | Senior | todo |
| 47 | Zero-downtime deploys, health/readiness probes, running Node in Docker/Kubernetes | Discussion | 0 | Senior | todo |
| 48 | `package.json` details: `dependencies` vs `devDependencies`, lockfiles, semver, supply-chain safety | Concept | 1 | R29 | todo |
| 49 | Scenario: the API handles 1,000 concurrent requests and the response time suddenly rises. How do you investigate and fix it? | Design / Discussion | 3 | R22, R28, R35 | todo |
| 51 | Build a CRUD API on a JSON file: search, add, edit, delete (validation, status codes, safe file writes) | Coding | 1 | R28 | todo |
| 52 | Security basics: authentication vs authorisation, encryption vs hashing, symmetric vs asymmetric encryption, salting, common hash algorithms (bcrypt, argon2, SHA-256) | Concept | 1 | R32 | todo |
| 53 | The `process` object: `argv`, `env`, `exit`, signals, `nextTick`, `memoryUsage` | Concept | 1 | R32 | todo |
| 54 | REST frameworks other than Express (Fastify, NestJS, Koa, Hapi): what they add and when to choose them | Discussion | 1 | R32 | todo |
| 55 | Database normalisation: 1NF, 2NF, 3NF, and when to denormalise | Concept | 2 | R32, R41 | todo |
| 56 | How to optimise an SQL query (indexes, `EXPLAIN`, N+1); subquery vs JOIN | Concept | 2 | R32, R41 | todo |
| 57 | Transaction management: ACID, isolation levels, commit and rollback | Concept | 1 | R32 | todo |
| 58 | Managing microservices (communication, discovery, gateway, observability) and your Docker and Kubernetes experience | Discussion | 1 | R32 | todo |
| 59 | Scenario: a large file download hits a 15-second server timeout (stream it, presigned URL, background job with 202, range requests) | Discussion | 1 | R41 | todo |
| 50 | Scenario: the API works in Postman but fails from the React frontend. How do you debug it (CORS, preflight, cookies)? | Concept / Discussion | 1 | R22 | todo |

## Discussion log

- 2026-10-23: #1 event loop done (phases, nextTick vs microtasks vs setImmediate, thread pool; practice output question A-G given).
- 2026-10-24: #2 memory leaks done (causes, 3-snapshot technique, retainers, fixes, tricky questions).
- 2026-10-24: #4 Express middleware internals done (mini Express built and run: stack of layers, next(), error mode by arity, async errors).
- 2026-10-26: #6 API rate limiting done (fixed window, sliding window log and counter, token bucket, leaky bucket; in-memory vs Redis; 429 and Retry-After; PrepHub has no limiter yet, step 5.2).
- 2026-10-28: #3 race conditions done (the await gap, in-process mutex and why it fails across instances, atomic conditional UPDATE, SELECT FOR UPDATE, optimistic version check, Redis INCR/Lua/locks; PrepHub's repo.example-order.ts has all four strategies).
- 2026-10-28: #5 centralized error handling done (AppError hierarchy, one 4-parameter errorHandler, notFoundHandler, asyncHandler for Express 4, operational vs programmer errors, headersSent; PrepHub implements all of it).

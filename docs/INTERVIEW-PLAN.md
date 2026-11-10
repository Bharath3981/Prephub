# Full stack interview preparation plan

Built from the resume (12+ years total; Next.js 3, React 5, Node.js 2, AWS 1, AI-driven development 1, Oracle JET 7;
PostgreSQL, Prisma, Zustand, JWPlayer/OTT, SQS, ECS) and the gaps in [JOB-GAPS.md](JOB-GAPS.md).
Companion lists: [NEXTJS-INTERVIEW-LIST.md](NEXTJS-INTERVIEW-LIST.md), [NEXTJS-CURRICULUM.md](NEXTJS-CURRICULUM.md),
[interview-questions.md](interview-questions.md). Tick `[ ]` items as you finish them.

Pace: **4 hours a day**, starting with Next.js. About 8 weeks (28 hours a week). Shorter on time? See "If you have less time".

## 1. Two levels

| Level | Topics | What "done" means |
|---|---|---|
| **Deep** (expect 30 to 60 minute probing, code, "why") | JavaScript, React, Next.js | You can explain the mechanism, predict output, write the code live, and name trade-offs and failure modes |
| **High level** (expect 10 to 20 minutes, design and trade-offs) | Node.js, JWT auth, PostgreSQL, Prisma, AWS, TypeScript, AI, API design | You can explain what, why, when, and how it fits together, and give one real example from your work |

## 2. The daily rhythm (4 hours)

| Block | Time | What |
|---|---|---|
| Learn | 1 h 30 | Read one topic's deep-dive on the site (what, why, where, how, real-time example) and the official docs |
| Practise | 1 h 30 | Code it: small runnable pieces, a demo in PrepHub, exercises |
| Speak | 30 min | Answer the topic's questions out loud, then write your own words and get them corrected (that is how the "In my own words" paragraphs were made) |
| Revise | 30 min | Flash-revise yesterday's questions and the weak list |

**Sunday:** a 60-minute mock (ask me to interview you on the week's topics) and a log of weak spots.

## 3. The 8-week schedule (Next.js first)

| Week | Focus | Level | Main output |
|---|---|---|---|
| 1 | Next.js I: Server vs Client Components, rendering modes, hydration, streaming, Cache Components and caching, stale-data debugging | Deep | Top-25 items 1 to 11 answered out loud |
| 2 | Next.js II: Server Actions, Route Handlers, proxy, auth, images/metadata, config, deploy (Vercel, AWS, Docker), testing, TanStack Query | Deep | Top-25 items 12 to 25; Playwright test; Vercel deploy; GitHub Actions workflow |
| 3 | React I and II: rendering model, hooks in depth, effects, context, performance, concurrent features, React 19, patterns, state management, testing | Deep | Hook pitfalls demo; a profiled and optimised component; Vitest + RTL tests |
| 4 | React finish + JavaScript I: scope, closures, `this`, prototypes, classes, types and coercion | Deep | 25 JavaScript questions answered; 10 code exercises |
| 5 | JavaScript II + TypeScript: event loop, promises, async/await, modules, iterators, memory, coding patterns; generics, utility types, narrowing | Deep, then high | debounce, throttle, Promise.all, deepClone from memory; type exercises |
| 6 | Node.js + API design + JWT/authentication | High | Event loop and streams notes; a one-page API design; an auth flow diagram |
| 7 | PostgreSQL + Prisma + AWS + AI | High | Query plans read; N+1 fixed; a deployment diagram; an AI feature design |
| 8 | System design, STAR stories, resume walk-through, 3 full mocks | All | 3 mocks; 8 STAR stories; final weak-spot revision |

## 4. Deep topics

### 4.1 JavaScript (weeks 4 and 5)

Part 1 (week 4)
- [ ] Execution context, call stack, hoisting, temporal dead zone (`var`/`let`/`const`)
- [ ] Scope and closures: lexical scope, closure in loops, private state, memory implications
- [ ] `this` rules: default, implicit, explicit (`call`/`apply`/`bind`), `new`, arrow functions
- [ ] Prototypes and the prototype chain, `Object.create`, `class` as syntax over prototypes, `super`
- [ ] Types and coercion: `==` vs `===`, truthy/falsy, `typeof`, `NaN`, `Object.is`, primitives vs references
- [ ] Objects and arrays: destructuring, spread/rest, shallow vs deep copy, immutability, `structuredClone`
- [ ] Higher-order functions: `map`/`filter`/`reduce`, currying, composition, partial application
- [ ] Symbols, `Map`/`Set`/`WeakMap`/`WeakSet`, getters/setters, property descriptors, `Proxy`/`Reflect`

Part 2 (week 5)
- [ ] Event loop: call stack, Web APIs, task queue, microtask queue; predict the output of mixed `setTimeout`/Promise/`async` code
- [ ] Promises: states, chaining, `all`/`allSettled`/`race`/`any`, error handling, unhandled rejections
- [ ] `async`/`await`: sequential vs parallel, error handling, top-level await, cancellation with `AbortController`
- [ ] Modules: ESM vs CommonJS, live bindings, dynamic `import()`, tree shaking
- [ ] Iterators and generators, async iterators, `for...of` vs `for...in`
- [ ] Memory: garbage collection, leaks (listeners, timers, closures, detached DOM), `WeakRef`
- [ ] Browser: event delegation, bubbling vs capturing, `requestAnimationFrame`, storage, CORS basics
- [ ] Newer features: optional chaining, nullish coalescing, `Array.prototype.at`, `toSorted`, `Object.groupBy`
- [ ] Write from memory: `debounce`, `throttle`, `once`, `memoize`, `Promise.all`, `bind`, `deepClone`, `flatten`, `curry`, an event emitter, a simple `Promise`
- Practise: 10 "predict the output" puzzles on closures, `this` and the event loop; solve 10 array/string problems.

### 4.2 React (weeks 3 and 4)

Week 3
- [ ] Rendering model: render phase vs commit phase, virtual DOM, reconciliation, why keys matter, when a component re-renders
- [ ] `useState`: functional updates, batching, state as a snapshot, lazy init, derived state (avoid storing it)
- [ ] `useEffect`: dependencies, cleanup, running twice in Strict Mode, stale closures, "you might not need an effect"
- [ ] `useRef`, `useLayoutEffect`, `forwardRef` / `ref` as a prop (React 19)
- [ ] `useReducer` and the Context API: what causes consumers to re-render, splitting context, context vs state libraries
- [ ] Custom hooks: extract, rules of hooks, testing them
- [ ] Controlled vs uncontrolled components, forms, `useId`
- [ ] Lists, conditional rendering, composition vs inheritance, `children`

Week 4
- [ ] Performance: `memo`, `useMemo`, `useCallback` (and when they do not help), React Compiler, code splitting with `lazy` + `Suspense`, virtualization, the Profiler
- [ ] Concurrent React: `useTransition`, `useDeferredValue`, Suspense for data, `use`, error boundaries
- [ ] React 19: Actions, `useActionState`, `useFormStatus`, `useOptimistic`, `ref` as a prop, document metadata
- [ ] Server Components and the server/client boundary (links to Next.js week 5)
- [ ] Patterns: compound components, render props, HOCs, controlled components, headless components
- [ ] State management: local vs lifted vs context vs Zustand vs Redux Toolkit vs TanStack Query; server state vs client state
- [ ] Testing: Vitest/Jest + React Testing Library (queries, user-event, async), mocking, what not to test
- [ ] Accessibility basics (ARIA, focus management, keyboard) (you have JAWS experience)
- Practise: build a debounced search with `useTransition`; fix a re-render storm with the Profiler; write 5 RTL tests.

### 4.3 Next.js (weeks 1 and 2)

Use the existing material: the 25-question shortlist in [NEXTJS-INTERVIEW-LIST.md](NEXTJS-INTERVIEW-LIST.md), the Learning Path
and the 19 answered questions on the site. Weeks 1 and 2 turn the "To add" items into answers.

Week 1 (rendering and data)
- [ ] Server vs Client Components (the boundary, serialization, `server-only`, passing `children`)
- [ ] SSR/SSG/ISR/CSR/PPR, hydration and mismatches, streaming and Suspense (answered; revise out loud)
- [ ] Cache Components: `"use cache"`, `cacheLife`, `cacheTag`, `revalidateTag`/`updateTag`/`revalidatePath`
- [ ] "Why is my page stale?" walk-through; `generateStaticParams`; runtime data and Suspense
- [ ] App Router vs Pages Router and migration (answered)

Week 2 (mutations, security, delivery)
- [ ] Layout vs template vs special files; `error.tsx` / `global-error`; route groups, parallel and intercepting routes (answered)
- [ ] Server Actions (security, validation, revalidation) and Route Handlers; when to use which
- [ ] `proxy.ts`, authentication and session handling in the App Router
- [ ] `next/image`, fonts, Core Web Vitals, Metadata API, `sitemap`/`robots`
- [ ] `next.config`: rewrites, redirects, headers and their order; env vars
- [ ] Deploy: Vercel, AWS (S3/CloudFront, ECS), Docker; what breaks outside Vercel; shared cache handler
- [ ] Testing (Vitest + RTL, Playwright for async Server Components), CI with GitHub Actions
- [ ] TanStack Query with Server Components (prefetch and hydrate)
- Practise: add Playwright and Vitest to PrepHub, a GitHub Actions workflow, and deploy the web app to Vercel.

## 5. High-level topics

### 5.1 TypeScript (week 5)
- [ ] Types vs interfaces, unions and intersections, literal types, `unknown` vs `any` vs `never`
- [ ] Narrowing: type guards, discriminated unions, `in`, `instanceof`, exhaustiveness with `never`
- [ ] Generics with constraints and defaults; utility types (`Partial`, `Pick`, `Omit`, `Record`, `ReturnType`, `Awaited`)
- [ ] Mapped, conditional and template literal types; `infer`; `satisfies`; `as const`
- [ ] Strict mode flags, `tsconfig` basics, declaration files, typing API responses and props
- [ ] Zod schemas with `z.infer` (what PrepHub does), runtime vs compile-time safety

### 5.2 Node.js (week 6)
- [ ] Event loop phases (timers, poll, check), `process.nextTick` vs microtasks vs `setImmediate`
- [ ] Single thread and the thread pool; worker threads vs cluster vs child processes
- [ ] Streams, buffers, backpressure; file and HTTP handling
- [ ] Express: middleware order, error-handling middleware, async errors, routers, validation
- [ ] Security basics: input validation, helmet, rate limiting, secrets, dependency risk
- [ ] Performance and ops: logging, graceful shutdown, memory leaks, profiling, caching with Redis, queues

### 5.3 API design (week 6)
- [ ] REST principles, resource naming, HTTP methods and idempotency, status codes (200/201/204/400/401/403/404/409/422/429/500)
- [ ] Pagination (offset vs cursor), filtering, sorting, partial responses
- [ ] Versioning, error format, request validation, DTOs (Zod), OpenAPI/Swagger
- [ ] Authentication vs authorization, rate limiting, CORS, caching headers and ETags
- [ ] REST vs GraphQL vs RPC, webhooks, async jobs and queues (your JWPlayer webhook and SQS work)
- [ ] Decoupled front end and API (rewrites, cookies, same origin)

### 5.4 JWT and authentication (week 6)
- [ ] Session vs JWT; access and refresh tokens; rotation and reuse detection (PrepHub)
- [ ] Where to store tokens: httpOnly, `Secure`, `SameSite` cookies vs localStorage; XSS vs CSRF
- [ ] Signing algorithms (HS256 vs RS256), claims, expiry, revocation strategies
- [ ] OAuth 2.0 and OpenID Connect basics (authorization code with PKCE)
- [ ] RBAC vs ABAC; permissions in code, roles in the database (PrepHub's design)
- [ ] Password handling (hashing, salting, argon2/bcrypt), reset flows, rate limiting login
- [ ] Protecting Next.js routes: `proxy.ts` plus checks in the data layer

### 5.5 PostgreSQL (week 7)
- [ ] Relational design, normalisation, keys and constraints, joins
- [ ] Indexes: B-tree, GIN (full-text, JSONB), composite and partial indexes, when an index is not used
- [ ] Reading `EXPLAIN ANALYZE`; sequential vs index scan; common slow-query causes
- [ ] Transactions, ACID, isolation levels, locks, deadlocks, advisory locks (PrepHub's "last user manager" rule)
- [ ] Full-text search with `tsvector` (PrepHub's generated column), JSONB, CTEs, window functions
- [ ] Connection pooling, migrations, backups, replication basics

### 5.6 Prisma (week 7)
- [ ] Schema, relations, enums, migrations (`migrate dev` vs `deploy`), the generated client
- [ ] N+1 and how `include`/`select` and batching fix it; `findMany` filters, pagination, ordering
- [ ] Transactions (`$transaction`, interactive), raw queries (`$queryRaw`), generated columns
- [ ] Connection management, pooling, serverless considerations, logging queries
- [ ] Prisma vs raw SQL vs other ORMs: trade-offs

### 5.7 AWS (week 7)
- [ ] Core services: S3, CloudFront, EC2 vs ECS/ECR vs Lambda, RDS, SQS/SNS, IAM, Route 53, CloudWatch
- [ ] Your experience: S3, ECS, ECR, SQS, CodeBuild, CodePipeline; be ready to draw it
- [ ] Networking basics: VPC, subnets, security groups, load balancers
- [ ] Hosting a Next.js app: Vercel vs AWS (CloudFront + ECS/Lambda), CDN caching behaviour
- [ ] IAM least privilege, secrets (Secrets Manager/SSM), cost awareness
- [ ] CI/CD with GitHub Actions or CodePipeline; blue/green and rollbacks

### 5.8 Artificial intelligence (week 7)
- [ ] LLM basics: tokens, context window, temperature, hallucination, prompt structure
- [ ] Prompting patterns, structured output (JSON/Zod), tool use and function calling
- [ ] RAG: embeddings, vector search (pgvector), chunking, retrieval quality, citations
- [ ] Agents: loops, tools, MCP, guardrails, human in the loop, cost and latency control
- [ ] Evaluation and safety: test sets, prompt injection, data privacy, rate limits
- [ ] AI-assisted development: your workflow with agents, what you review, what you never trust, measured impact (be honest and concrete)

## 6. Cross-cutting (week 8)
- [ ] System design practice (4): a content platform like PrepHub, an OTT asset pipeline, a notification service, a URL shortener
  (clarify, API, data model, scaling, caching, failure handling, trade-offs)
- [ ] 8 STAR stories from your work: JWPlayer ingestion and webhooks, SQS and cron jobs, CI/CD setup, a hard bug,
  a production incident, leading or mentoring, a disagreement, a decision you reversed
- [ ] More behavioural questions asked in reports 11 and 13: a last-minute change from the client, mentoring junior developers (a story with names left out), your career plan for the next three years, team fit, and compensation expectations
- [ ] Behavioural questions from report 20: coordinating work across design, backend and QA (one STAR story), how you keep your frontend skills up to date (what you read, build and try, with one recent example), prioritising when every deadline is urgent, and explaining a trade-off to a non-technical stakeholder
- [ ] Behavioural questions from report 21 (cultural fit round): your technical weaknesses and what you do about them, how you approach an unfamiliar codebase (run it, read the entry points and tests, trace one request, ask), a technical decision you regretted (what you learned and changed), and how you handle feedback from earlier rounds
- [ ] Scenario answers from report 22: slow API with repeated renders, price changed before checkout, state leaking between pages, a Node API slowing under 1,000 requests, the last seat booked twice, Postman works but the browser fails (for each: first measure or reproduce, then the cause, then the fix, then why that fix)
- [ ] Behavioural questions from report 26 (Harness): impactful contributions in past work, career goals and why this company, your problem-solving approach under difficulty, and the engineering-leadership round on career growth, work culture and professional values (prepare a values story and two questions about their culture)
- [ ] Behavioural questions from report 30 (Razorpay, hiring manager round): why this company (two specific reasons about their product or engineering), what you want in your next role, your individual contribution in each project, and the technical decisions you made (for each: the problem, the options you weighed, the trade-off, the result)
- [ ] Leadership and behavioural questions from reports 32 and 34: a difficult situation in a Node.js application (one STAR story), how you run code reviews and keep quality standards, how you manage technical debt, how you mentor junior developers and run technical interviews
- [ ] A production debugging method from reports 35 and 38 (stop the damage, gather evidence, reproduce, one hypothesis at a time, fix with a test and a monitor, post-mortem): practise it on three cases: a blank page for some users, a memory leak after two hours, a feature failing in a traffic spike
- [ ] System design and backend scenarios from report 17 (CTS): unread counts for a notification system, a saga for a failed payment, the transactional outbox, the circuit breaker, a bulk upload with progress, unique numbers under concurrency, releasing ten of fifteen merged features, a custom AI agent vs an IDE assistant
- [ ] Resume walk-through (2 minutes) and "tell me about yourself"; salary and notice-period answers
- [ ] Questions to ask the interviewer (5)
- [ ] 3 full mocks (90 minutes each: 30 JS/React/Next.js, 30 high-level, 30 design or behavioural)

## 7. Where each topic maps to PrepHub (practice ground)
| Topic | PrepHub feature to talk about |
|---|---|
| Next.js | Cache Components, ISR-like caching, streaming, error handling, Examples demos |
| React | TanStack Query admin, Client/Server split, tabs and template demos |
| Node/API/JWT | Express layers, Zod DTOs, Swagger, httpOnly JWT with refresh rotation, RBAC |
| Postgres/Prisma | Prisma schema and migrations, GIN full-text search, advisory-lock admin safety |
| TypeScript | Strict mode, Zod `z.infer`, typed API responses |
| AWS/DevOps | (to build) Vercel deploy, GitHub Actions; your ECS/SQS work at Trilogy |
| AI | (to add) a small RAG or search-assist feature, optional |

## 8. If you have less time
- **5 weeks:** weeks 1 and 2 stay (Next.js), merge React and JavaScript into one week each, one week for TypeScript + Node + API + JWT + Postgres + Prisma, and the last week for AWS, AI, system design and mocks.
- **3 weeks:** only the "Deep" top items (event loop, closures, hooks pitfalls, rendering and caching in Next.js), one pass at each high-level list reading only the bold items, and daily mocks.

## 9. Content status: what is ready to study on the site

Every concept and question uses the same deep-dive format: a two-sentence **Interview answer** first, then the **Detailed
explanation** with what, why, where, how, a real-time example (with PrepHub where it fits), common mistakes and follow-ups.

| Topic | On the site now | Still to write or deepen |
|---|---|---|
| Next.js | 26 interview questions in the deep format, 79 concepts, Learning Path, runnable demos (layout vs template, parallel routes, hydration, Server/Client children) | Images and fonts, metadata/SEO, config order, deploy, testing, state management |
| React | **18 deep questions** (replaced the earlier 56 short ones; archived), 40 concepts, **2 live machine-coding demos** | Server Components in React, accessibility and testing questions if wanted |
| JavaScript | **10 deep questions** (replaced the earlier 11), 41 concepts | Prototypes and classes, modules, memory questions if wanted |
| TypeScript | **9 deep questions** (new topic) | Mapped and conditional types |
| Node.js | **6 deep questions** (replaced the earlier 61), 55 concepts | Streams, worker threads, testing, logging questions if wanted |
| JWT / authentication | 8 questions (2 new deep ones), 38 concepts | OAuth/OIDC and cookie questions |
| REST / API design | 8 questions (1 new deep one), 36 concepts | GraphQL deep dive |
| Databases | **7 deep questions** (new topic: SQL, indexes, ACID, N+1, MongoDB) | Prisma, PostgreSQL internals |
| Caching and Redis | 15 questions (1 new deep one with a real Redis test) | |
| Docker, Git, CI/CD | 12 questions (3 new deep ones) | Kubernetes basics |
| AWS | 12 questions (1 new deep one), 49 concepts | |
| Project and Scenario Questions | **6 deep questions** (new topic) | Your own project stories (add real numbers) |
| Coding Round and Machine Coding | **8 deep questions** with tested solutions (new topic) | More data-structure problems |
| AI and Python | Not added (left out on purpose) | |
| HR, tips and cheat sheets | Not added (left out on purpose) | |

## 10. Progress log
| Week | Done | Weak spots | Mock score |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |
| 8 | | | |

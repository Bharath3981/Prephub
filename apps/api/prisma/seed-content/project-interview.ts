import { iq, interviewSection } from "./interview.js";
import type { CategoryDef } from "./types.js";

/** Project and scenario questions (new topic; the concurrency and performance numbers were measured by running the code). */
export const projectInterview: CategoryDef[] = [
  {
    slug: "project-scenarios",
    name: "Project and Scenario Questions",
    description: "Project walk-throughs, debugging, scaling and design scenarios, with measured examples.",
    sections: [
      interviewSection("Project and scenario questions: how to talk about your work and how to reason through design and debugging.", [
        iq("1. Talking about your project", "walk-me-through-your-project", "Walk me through your project", "A two-minute structure: problem, users, architecture, your role, hardest decisions, results and what you would change.", "EASY", ["Project walkthrough", "Behavioural"],
`I describe the project in about two minutes: what problem it solves and for whom, the architecture and stack, my own role and the decisions I made, the hardest problem and how I solved it, the measurable result, and what I would improve. I choose a project I can defend at every layer, and I keep every number tied to something I measured.`,
`**The structure (about 2 minutes, then let them dig)**
1. **Context (15 s):** what the product is, who uses it, why it matters.
2. **Architecture (30 s):** the main parts and how data flows; draw it if you can.
3. **Your role (15 s):** what *you* built and decided (not "we").
4. **Hardest problem (40 s):** the challenge, the options you considered, why you chose one, what happened.
5. **Result and learning (20 s):** a measured outcome and what you would do differently.
Then ask: "Which part would you like to go deeper into?"

**Worked example: PrepHub (an interview-prep knowledge hub)**
- **Context:** a headless-CMS-style site for interview preparation: content is organised as Topic, Section and Entry (concept, question, example), read by the public and managed by staff.
- **Architecture:** two independent apps. **API:** Express and TypeScript with layered code (routes, controllers, services, repos, DTOs, mappers), **Prisma** over **PostgreSQL**, **Zod** schemas that validate requests and generate the Swagger docs. **Web:** **Next.js 16** (App Router): public pages are Server Components using Cache Components, the admin is a client app using TanStack Query. Redis is planned for shared caching and rate limits.
- **Security:** JWT access token (15 min) and a rotating, hashed refresh token in **httpOnly cookies**, reuse detection, **RBAC by permissions** (roles live in the database, permissions in code), an append-only **audit log**, and admin safety rules (no privilege escalation, an advisory lock so the last user manager cannot be removed).
- **Search:** a PostgreSQL **generated tsvector column with a GIN index**.
- **Hardest problems I can talk about:**
  - Moving to **Cache Components** (Next.js 16): making request-time data sit behind Suspense, choosing which parts are cached with §cacheLife§ and tags, and purging with §revalidateTag§ after an edit.
  - Investigating a **memory leak in a framework version**: reproducing it in an isolated app, measuring the heap after a forced GC (563 MB after 300 requests on 16.3.4 against a flat 144 MB on 16.3.5), and finding the fixing version by comparing the published code.
  - **Refresh-token rotation** with a shared single-flight refresh on the client.
- **Result (measured, not guessed):** first byte of a page with 1.5 s of data work dropped from 1509 ms to 3 ms with a static shell; the offset pagination query for a deep page took 22 ms against 0.039 ms with keyset pagination on 200,000 rows.
- **What I would change:** add automated tests and a CI pipeline, deploy behind a CDN, move rate limiting to Redis.

**For your professional projects, use the same slots**
Fill in your own facts, for example for the media platform you worked on at your last company: the **problem** (ingesting and delivering video assets), the **architecture** (an ingestion API, JWPlayer integration and webhooks, cron jobs, SQS queues, delivery APIs), **your role**, one **hard decision** (retries, idempotent workers, ordering), and a **result you can prove**. Do not add numbers you cannot defend.

**What interviewers are checking**
- Do you understand the whole system, or only your piece?
- Can you explain decisions and trade-offs (why this, not that)?
- Honesty: what was your contribution, what failed, what you learned.
- Depth on demand: be ready for "how does X work?" on every technology you mention (they will pick one).

**Preparation checklist**
- Pick **two** projects (one front end heavy, one back end or full stack) and rehearse both aloud.
- Be able to draw the architecture and the data model.
- Prepare 3 stories: a hard bug, a design decision with a trade-off, a time you improved performance or reliability.
- Know every line of your resume that mentions a tool.

**Common mistakes**
- Reciting a technology list instead of telling a story.
- "We" everywhere; no clear personal contribution.
- Numbers you cannot explain (see the next question).
- Running over five minutes without checking interest.
- Not knowing what happens under the hood of tools you name.

**One-line answer:** context, architecture, my role, the hardest decision, a measured result, and what I would change.`,
          ["What was your exact contribution?", "Which design decision would you change now and why?", "How did you test it?", "What was the hardest bug and how did you find it?", "How would it scale?"], ["defend-performance-numbers-30-percent-faster"]),
        iq("1. Talking about your project", "defend-performance-numbers-30-percent-faster", "How do you defend numbers like '30% faster' or '10,000 API calls per month'?", "Say what you measured, how, under which conditions, against which baseline, and be honest about what is an estimate.", "HARD", ["Metrics", "Performance", "Behavioural"],
`I can defend a number only if I can explain the baseline, the measurement method and tool, the conditions, and what changed, so I say what I measured, how and over what period, and I use percentiles and before-and-after runs rather than a single run. If a figure was an estimate, I call it an estimate and explain the reasoning, because a number I cannot explain damages my credibility more than having no number.`,
`**The questions behind the question**
"30% faster than what? measured how? on what data? at what load? who saw it?" Prepare answers to each.

**A defensible claim has**
| Element | Example |
|---|---|
| **Baseline** | "The report endpoint took a p95 of 1.2 s before the change" |
| **Method and tool** | "Measured with k6 and the APM trace, 5 runs of 10 minutes each" or "EXPLAIN ANALYZE on the same query" |
| **Conditions** | "Staging with production-size data (2M rows), warm cache, same instance size" |
| **Metric** | **Percentiles (p50, p95, p99)**, not only the average; throughput and error rate too |
| **Change** | "Added a composite index and removed an N+1" (the cause) |
| **After** | "p95 800 ms" -> **(1.2 - 0.8) / 1.2 = 33% faster** |
| **Limits** | "Did not change write latency; one dataset; no concurrency above 50 users" |
Show the arithmetic, name the sample size, mention variance (run it several times).

**Examples I can defend (all measured by running the code)**
- **Query:** the same page of 200,000 rows took **22.09 ms with OFFSET 150000** and **0.039 ms with keyset pagination** (EXPLAIN ANALYZE, PostgreSQL, index on the sort key): about 570 times faster for deep pages, no difference for page 1.
- **N+1:** 301 queries and **152 ms** against **1 join query and 3 ms** on a local database; I would note that on a networked database the gap is larger because of round trips.
- **Rendering:** a page with 1.5 s of server work had a first byte of **1509 ms** without Cache Components and **3 ms** with the static shell (median of 6 runs); the **total time did not change**, the user just sees content sooner. Being clear about what did *not* improve builds trust.
- **Memory:** heap after a forced GC reached **563 MB** after 300 distinct requests on Next.js 16.3.4 and stayed at **144 MB** on 16.3.5 (same test app).

**"10,000 API calls per month" type volume claims**
- Where does the number come from: **gateway or load balancer logs, an APM metric, billing**, or an estimate (users x requests)? Say which.
- Convert to a rate to show scale: 10,000 per month is about 14 per hour, roughly one every 4 minutes: **tiny**; be ready to say what the architecture would need at 100 times that, instead of overselling a small number.
- Distinguish **requests, unique users, jobs processed and rows**.

**If it was not measured**
Say so plainly: "I estimated it from X; I did not run a benchmark." Then explain the reasoning (complexity, counts, a rough calculation). Never invent a precise figure.

**Good measurement habits**
- Measure **before** changing anything; keep the benchmark script.
- One variable at a time; warm up; repeat; compare **medians and percentiles**.
- Use **production-like data** and realistic concurrency.
- Use the right tool: **EXPLAIN ANALYZE** (queries), **Lighthouse and Web Vitals** (front end), **k6, autocannon or JMeter** (load), **APM and tracing** (production), **React Profiler** (rendering), **heap snapshots after a forced GC** (memory).
- Beware **regression to the mean**, caching effects, and measuring on your laptop only.

**How to phrase it**
"On staging with 2 million rows, the order-search endpoint's p95 dropped from 1.2 s to 0.8 s, about 33 percent, after we added a composite index and replaced a per-row query. I measured with k6 over five 10-minute runs. Write latency was unchanged. I would re-test at higher concurrency before claiming the same in production."

**Resume advice**
Keep only numbers you can reproduce and explain in 60 seconds; prefer one solid, explainable number to five vague ones; round honestly; mention the scope ("for the search endpoint").

**Common mistakes**
- Percentages with no baseline.
- Average only (hides slow tail).
- Comparing different conditions before and after.
- Claiming credit for a team result, or for a number you did not measure.
- Not knowing how the metric was collected.

**One-line answer:** state baseline, method, conditions and cause; use percentiles; admit estimates; keep only numbers you can explain.`,
          ["How did you measure the improvement?", "Why use p95 instead of the average?", "What did not improve?", "How would you reproduce your result today?", "Is 10,000 requests a month a lot? What would change at 100 times that?"], ["walk-me-through-your-project", "application-is-slow-find-the-cause"]),
        iq("2. Design and debugging scenarios", "design-checkout-no-duplicate-orders-no-overselling", "Design a checkout flow. How do you avoid duplicate orders and overselling?", "Use an idempotency key, an atomic stock reservation, a state machine, and a transaction or saga around payment.", "HARD", ["System design", "Checkout", "Concurrency", "Idempotency"],
`I make checkout safe with three tools: an idempotency key (a unique constraint) so a retry or double-click creates only one order, an atomic guarded stock update (UPDATE ... WHERE stock >= qty) so concurrent buyers cannot oversell, and an order state machine with a transaction around the steps, with payment confirmed by a webhook. Failures roll back or release the reservation, and every step is safe to retry.`,
`**The two failures to prevent**
1. **Duplicate orders:** the user double-clicks, the browser or a proxy retries, or the client times out and resends.
2. **Overselling:** two buyers purchase the last item at the same moment.

**Proof on a real database (50 parallel buyers, stock of 10)**
| Approach | Orders placed | Stock left |
|---|---|---|
| **Naive:** read stock, check, write stock | **50** | 9 (oversold by 40) |
| **Guarded atomic update:** §UPDATE stock SET qty = qty - 1 WHERE id = 1 AND qty >= 1§ | **10** | 0 |
| **Same idempotency key sent 5 times in parallel** (unique constraint, §ON CONFLICT DO NOTHING§) | **1 created, 4 duplicates** | n/a |
The naive version loses because many requests read the same stock before anyone writes. The guarded update checks and decrements in **one atomic statement**, so the database serialises them.

**The flow**
§§§text
1. Client generates an Idempotency-Key (UUID) per checkout attempt and sends POST /orders with it.
2. Server, in ONE transaction:
     a. INSERT order (status = PENDING, idem_key UNIQUE)  -> if the key already exists, return the existing order (no duplicate)
     b. For each item: UPDATE stock SET qty = qty - n WHERE id = ? AND qty >= n  -> 0 rows = out of stock, ROLLBACK
     c. INSERT order items with the price at purchase time
3. Create a payment intent with the provider (the provider's own idempotency key = our order id).
4. The client pays; the PROVIDER WEBHOOK (signed, idempotent) confirms: PENDING -> PAID  (never trust the browser redirect alone).
5. On failure or timeout: a job cancels PENDING orders after N minutes and RETURNS the stock.
6. After PAID: fulfilment is queued (SQS), emails are sent via a queue, with idempotent workers.
§§§

**Key techniques**
- **Idempotency keys:** a unique column or table; the same key returns the original result. Also disable the button after click for UX, but never rely on it.
- **Atomic guarded updates** (above), **row locks** (§SELECT ... FOR UPDATE§) or **optimistic versions** for more complex rules.
- **Reservation with expiry:** reserve stock for 10 to 15 minutes while the user pays; release if unpaid (scheduled job or TTL). Avoids holding stock forever and avoids selling what is being paid for.
- **State machine:** §PENDING -> PAID -> FULFILLED§, plus §CANCELLED§ and §REFUNDED§; only valid transitions are allowed, every transition is recorded (audit).
- **Transactions:** keep them **short**; no network calls inside. For several services use a **saga** (a sequence of local transactions with compensating actions) and the **outbox pattern** (write the event in the same transaction, publish it afterwards) so you never lose or duplicate an event.
- **Payments:** use the provider's idempotency keys, verify **webhook signatures**, handle **out-of-order and repeated webhooks**, reconcile daily.
- **Prices and totals** are computed **on the server** from the database, never trusted from the client.
- **Hot items (flash sales):** a Redis counter or queue in front, rate limiting, a waiting room, and the database as the final guard.

**Edge cases to mention**
Payment succeeded but the callback was lost (reconciliation job), payment failed after stock was reserved (release it), price changed during checkout (store the price at purchase time), partial fulfilment, coupons used twice (unique usage row), inventory in several warehouses.

**Real-time example**
A flash sale for 100 units: a Redis counter gates entry, each accepted request creates a §PENDING§ order with an idempotency key and a guarded stock update; the payment webhook marks it §PAID§; a scheduler cancels unpaid orders after 10 minutes and returns stock; the stock never goes below zero and nobody is charged twice.

**Common mistakes**
- Read-then-write stock checks.
- No idempotency (retries create duplicates).
- Trusting the client for price or payment status.
- Long transactions with external calls inside.
- No timeout or compensation for abandoned reservations.

**One-line answer:** idempotency key plus guarded atomic stock update plus an order state machine confirmed by the payment webhook, with expiry and compensation for failures.`,
          ["Why is read-then-write unsafe for stock?", "How does an idempotency key work?", "What is a saga and when do you need one?", "How do you handle a payment webhook that arrives twice?", "How do you prevent selling the same item to two buyers in a flash sale?"], ["acid-transactions-order-placement", "scale-system-to-10x-traffic"]),
        iq("2. Design and debugging scenarios", "application-is-slow-find-the-cause", "The application is slow. How do you find the cause?", "Measure, localise the layer (browser, network, server, database, third party), fix the biggest cost, and verify.", "HARD", ["Performance", "Debugging", "Observability"],
`I do not guess: I first define what is slow and for whom, then measure where the time goes across the layers (browser, network, API, database, external calls, infrastructure) using the right tool for each, fix the largest cost, and re-measure. Typical findings are missing indexes, N+1 queries, large payloads and bundles, blocking the event loop, no caching, and slow third-party calls.`,
`**Step 1: define the problem**
Which page or endpoint? Slow for everyone or some users, always or at certain times? Since when (a deploy)? What is the target (p95 under 500 ms)? Reproduce it and capture a baseline.

**Step 2: localise the layer (top-down)**
| Layer | How to look | Typical findings |
|---|---|---|
| **Browser** | DevTools Network and Performance, Lighthouse, Web Vitals (LCP, INP, CLS), React Profiler | Huge JS bundles, render-blocking resources, unoptimised images, too many requests, re-render storms, long tasks |
| **Network** | Waterfall, TTFB, compression, caching headers, CDN hit rate, HTTP version | No CDN or caching, big uncompressed payloads, many sequential requests, far-away servers |
| **Server (API)** | APM and **tracing**, structured logs with request ids and timings, event-loop lag | CPU-bound work blocking the loop, sync calls, serial awaits, memory pressure and GC, cold starts |
| **Database** | Slow query log, **pg_stat_statements**, **EXPLAIN ANALYZE**, connection pool metrics | Missing indexes, **N+1** queries, full table scans, deep OFFSET paging, lock waits, too many connections |
| **External calls** | Spans around each dependency, timeouts, retry metrics | A slow payment or email API on the request path |
| **Infrastructure** | CPU, memory, disk, network, autoscaling, container limits | Undersized instances, noisy neighbours, throttling, swapping |

**Step 3: fix by impact, one change at a time**
- Add or fix an **index**; remove **N+1**; paginate with a cursor.
- **Cache** (CDN, HTTP caching, Redis, framework caching) what is expensive and stable.
- Run **independent calls in parallel**; move slow work to a **queue**.
- **Reduce payloads:** select fewer columns and fields, compress, paginate.
- Front end: **code split**, lazy-load, optimise images, virtualise lists, memoise only what the profiler shows.
- Scale or tune resources **after** removing waste.

**Real measurements from this project**
| Finding | Before | After |
|---|---|---|
| N+1 over 300 customers | 301 queries, 152 ms | 1 join query, 3 ms |
| Deep page with OFFSET 150000 | 22.09 ms | 0.039 ms (keyset) |
| Email lookup on 200,000 rows without an index | 17.8 ms (seq scan) | 0.031 ms (index scan) |
| Slow page, no static shell | first byte 1509 ms | first byte 3 ms (the total time stayed the same) |
| 100 concurrent requests with 20 ms of CPU work each | 2016 ms (the loop is blocked, work serialises) | offload CPU work to workers or a queue |
| Server memory climbing per request | 563 MB after 300 requests (Next.js 16.3.4) | flat at 144 MB after upgrading to 16.3.5 |

**Tools by layer**
Chrome DevTools, Lighthouse, WebPageTest (front end); APM (Datadog, New Relic, Elastic) and OpenTelemetry traces; **k6, autocannon, JMeter** for load; **EXPLAIN ANALYZE** and **pg_stat_statements** (PostgreSQL); **clinic.js** or **--inspect** and heap snapshots (Node); CloudWatch metrics and logs (AWS).

**Step 4: verify and prevent**
Re-run the baseline, compare percentiles, add a **performance budget** or alert, add a test (for example, a query-count assertion), and write down the cause for the team.

**Real-time example**
"The orders page takes 8 seconds." A trace shows 7.2 s in the API: 180 database queries (an N+1 loading each order's items and customer). An eager load plus an index on §customer_id§ cut it to 3 queries and 240 ms; the page then showed a 2 MB JavaScript chunk, which lazy loading and image optimisation trimmed. Measured at each step.

**Common mistakes**
- Optimising by guesswork or "adding caching" first.
- Looking only at averages.
- Testing with tiny data on a laptop.
- Fixing the front end when the API is the bottleneck (or the reverse).
- Making several changes at once, so you cannot tell what helped.

**One-line answer:** measure, find the slow layer with the right tool, fix the biggest cost, verify with numbers, and prevent regressions.`,
          ["How do you know if the slowness is front end or back end?", "What would you check first in the database?", "How do you find an N+1 problem?", "What is event-loop lag and how do you detect it?", "How do you stop the problem from coming back?"], ["defend-performance-numbers-30-percent-faster", "scale-system-to-10x-traffic"]),
        iq("2. Design and debugging scenarios", "scale-system-to-10x-traffic", "How would you scale the system to 10 times more traffic?", "Find the bottleneck first, then scale statelessly with caching, a tuned database, queues and autoscaling, and load test.", "HARD", ["System design", "Scalability"],
`I would not just add servers: I first load test to find the current bottleneck, then make the application stateless so it can scale horizontally behind a load balancer, add caching (CDN, HTTP caching and Redis), tune the database (indexes, pooling, read replicas, query fixes), move slow work to queues, add autoscaling and rate limiting, and prove the result with load tests and monitoring. The order matters: remove waste before adding capacity.`,
`**Step 0: understand the current system**
- Requests per second, peak versus average, **read/write ratio**, data size, latency percentiles, error rate.
- **Load test** the current system (k6, autocannon, JMeter) to find where it breaks first: CPU, memory, event loop, database connections, locks, external APIs.

**Step 1: make the application scale horizontally**
- **Stateless services:** no sessions or files on the server's memory or disk; store sessions in Redis or use tokens; uploads in S3. Then any instance can serve any request.
- **Load balancer** (ALB) in front of several instances (containers on ECS or Kubernetes), with **health checks** and **autoscaling** on CPU, memory or request count.
- **Graceful shutdown** and fast start, so scaling in and out is safe.
- One Node process uses one core; run several (containers or cluster), and keep CPU-heavy work off the event loop (workers or queues). A measured example: with 20 ms of CPU work per request, 100 concurrent requests took **2016 ms** on one thread, while 100 I/O-bound requests took **140 ms**.

**Step 2: cache everything cacheable**
| Layer | What |
|---|---|
| **Browser and CDN** | Static assets with long-lived hashed names; **CloudFront** caching for pages and API responses that are the same for everyone |
| **HTTP caching** | §Cache-Control§, §ETag§ / 304 |
| **Application cache (Redis)** | Hot reads (cache-aside with TTL and stampede protection), sessions, rate-limit counters |
| **Framework cache** | Next.js static shell and §"use cache"§ with tags for on-demand purging |
- With several instances, local in-memory caches are per instance: use a **shared cache** for consistency.

**Step 3: the database (usually the real limit)**
- **Query and index fixes first** (N+1, missing indexes, deep OFFSET pagination: a deep page took 22 ms with offset against 0.039 ms with a cursor).
- **Connection pooling** (PgBouncer, RDS Proxy): many app instances can exhaust connections.
- **Read replicas** for read-heavy traffic (watch replication lag); **vertical scaling** (a bigger instance) as a quick win.
- **Partitioning** large tables, archiving old data, **sharding** only as a last resort.
- Keep transactions short; avoid hot rows and lock contention (counters in Redis, batching).

**Step 4: absorb spikes and slow work asynchronously**
- **Queues (SQS, Kafka):** accept the request, enqueue the work, respond fast; **workers** scale on queue depth; **idempotent** consumers with retries and dead-letter queues.
- **Rate limiting and backpressure** protect the system and fairness; **circuit breakers, timeouts and retries with backoff** isolate slow dependencies.

**Step 5: reliability and operations**
- **Multi-AZ** deployment, backups, graceful degradation (serve stale cache if the database is struggling).
- **Observability:** metrics, structured logs, distributed tracing, SLOs and alerts (error rate, p95 latency, saturation).
- **Infrastructure as code**, blue/green or rolling deploys, capacity limits and cost monitoring.

**Step 6: prove it**
Run a **load test at 10x with realistic data and traffic mix**, watch the dashboards, fix the next bottleneck, repeat. State the results as percentiles and a throughput number you measured.

**Scaling a Next.js and API stack on AWS (example)**
CloudFront in front; Next.js on ECS Fargate with autoscaling; the API on a separate service; RDS PostgreSQL Multi-AZ with a read replica and a pool; ElastiCache Redis; SQS with worker tasks for webhooks and delivery jobs; S3 for assets; CloudWatch alarms. Remember the Next.js server caches are **per instance** (a purge on one task does not reach another), so use a shared cache handler; and keep the framework version patched (a version of Next.js leaked memory per request).

**Capacity thinking**
Estimate: requests per second times work per request gives CPU and connections needed; check the **slowest** dependency; add 30 to 50 percent headroom; know the cost.

**Common mistakes**
- Scaling servers when the database is the bottleneck.
- Stateful services (local sessions or files).
- No load test, so the first test is production.
- Caching without invalidation, or caching per-user data under a shared key.
- Ignoring connection limits and downstream rate limits.
- No autoscaling policy or alarms.

**One-line answer:** load test to find the bottleneck, make services stateless and autoscaled, cache aggressively, tune the database, queue slow work, and verify with measurements.`,
          ["What do you check before scaling?", "Why must services be stateless to scale horizontally?", "How do you scale the database?", "Where do queues help?", "How would you load test it and what would you measure?"], ["application-is-slow-find-the-cause", "design-checkout-no-duplicate-orders-no-overselling"]),
        iq("2. Design and debugging scenarios", "detect-tab-switching-proctoring-violations-browser", "How do you detect tab switching and other proctoring violations in the browser?", "Combine browser events (visibility, blur, fullscreen, clipboard), media streams and server-side logging, and accept that browsers can only detect, not enforce.", "HARD", ["Proctoring", "Browser APIs", "Web security"],
`I listen for browser events that indicate the candidate left the test: the Page Visibility API (visibilitychange), window blur and focus, fullscreen changes, copy, paste and context-menu events, and tab or window resizing, and I send each event with a timestamp to the server where the timeline is stored. The browser cannot prevent cheating, only report signals that can be bypassed or misfire, so I treat them as evidence for a human reviewer, add camera and audio checks with consent, and design for privacy.`,
`**Signals available in the browser**
| Violation | API or event | Notes |
|---|---|---|
| **Tab switch or minimise** | §document.addEventListener("visibilitychange", ...)§ and §document.visibilityState === "hidden"§ | The most reliable signal for tab changes |
| **Window loses focus** (another app, second monitor) | §window.addEventListener("blur" / "focus")§ | Also fires for harmless things (system dialogs, notification popups), so expect false positives |
| **Leaving fullscreen** | §document.fullscreenElement§ and the §fullscreenchange§ event; start with §element.requestFullscreen()§ (needs a user gesture) | Forces a clean single view |
| **Copy, cut, paste** | §copy§, §cut§, §paste§ events | Can be blocked with §preventDefault()§ and logged |
| **Right click and keyboard shortcuts** | §contextmenu§, §keydown§ (F12, Ctrl+Shift+I, Ctrl+C) | Deterrents only; DevTools can still be opened from the menu |
| **Resizing or splitting the window** | §resize§ event, §ResizeObserver§ | Detects window changes |
| **Several monitors** | §screen.isExtended§ and the Window Management API (permission) | Limited support |
| **Page reload or close** | §beforeunload§, §pagehide§ | Cannot reliably block; log with §navigator.sendBeacon§ |
| **Camera and microphone** | §navigator.mediaDevices.getUserMedia({ video: true, audio: true })§, track §ended§ and §mute§ events, §devicechange§ | **Requires explicit permission**; detect when a stream stops |
| **Multiple faces, looking away, voice** | Server or client ML analysis of frames and audio | Needs consent, careful bias and privacy handling |
| **Copying questions out / pasting answers** | Clipboard and DOM events, plagiarism checks on answers | Server-side similarity checks too |

**A small, safe event collector**
§§§ts
const log = (type: string, detail: Record<string, unknown> = {}) =>
  navigator.sendBeacon("/api/proctoring/events", JSON.stringify({ attemptId, type, at: Date.now(), ...detail }));

document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") log("TAB_HIDDEN"); else log("TAB_VISIBLE"); });
window.addEventListener("blur", () => log("WINDOW_BLUR"));
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) log("FULLSCREEN_EXIT"); });
for (const e of ["copy", "cut", "paste"]) document.addEventListener(e, (ev) => { ev.preventDefault(); log("CLIPBOARD_" + e.toUpperCase()); });
document.addEventListener("contextmenu", (ev) => { ev.preventDefault(); log("CONTEXT_MENU"); });
§§§
(§sendBeacon§ delivers reliably even while the page is hiding or closing; these are standard DOM APIs and were not executed in a browser test here.)

**Server side (the part that makes it trustworthy)**
- Store events with **server timestamps** and the attempt id; build a **timeline** for the reviewer.
- **Heartbeat** every few seconds: a gap means the page was suspended, offline or tampered with.
- Apply **rules**, not instant failure: for example three tab switches flags the attempt for review; the tab being hidden for more than 10 seconds is more serious than a 1-second blur.
- **Rate-limit and validate** events (a malicious client can fake or drop them); sign events or tie them to the session.
- **Auditability:** keep the evidence (and its retention limit) for appeals.

**Limits you must acknowledge**
- The browser sandbox **cannot see other applications**, a second device, or a phone; a determined candidate can bypass client-side code (DevTools, extensions, a virtual machine, modifying JavaScript).
- **False positives** (a notification steals focus, a screen reader, accessibility tools, a flaky laptop) mean decisions need **human review**.
- **Locked-down browsers** (Safe Exam Browser) or OS-level proctoring give stronger control, at the price of installation.
- The only strong defence is a **well-designed assessment** (randomised questions, time limits, open-ended or live follow-ups) plus monitoring.

**Privacy and ethics (a senior point)**
Collect the **minimum**, explain it, get **explicit consent**, protect and **delete** recordings on schedule (GDPR and local laws), avoid biased automated decisions, give accessibility accommodations, and let candidates contest results. Camera and microphone access always needs the browser's permission prompt.

**Real-time example**
An online coding interview platform: the candidate enters fullscreen, the page logs hidden-tab and blur events with timestamps, blocks paste into the answer editor but logs the attempt, keeps a webcam preview, and sends heartbeats; the reviewer sees a timeline ("tab hidden 14:03:11 for 7 s", "fullscreen exit 14:10:02") next to the recording and decides, instead of the system auto-failing anyone.

**Common mistakes**
- Treating client events as proof.
- Auto-rejecting on a single event.
- Collecting webcam or screen data without consent or a retention policy.
- Relying on blocking shortcuts (easy to bypass).
- No server-side timeline or heartbeat.

**One-line answer:** log visibility, focus, fullscreen and clipboard events with server timestamps and heartbeats, add consented camera checks, and treat everything as evidence for human review, since the browser can only detect, not enforce.`,
          ["Why are blur events unreliable on their own?", "How do you make sure events were not faked by the client?", "What can't a browser-based proctoring system detect?", "How do you handle privacy and consent?", "Why use sendBeacon for logging violations?"], ["secure-a-node-express-api", "websockets-vs-polling-vs-sse"]),
        iq("2. Design and debugging scenarios", "structure-a-production-ready-mern-application", "How would you structure a production-ready MERN application?", "Separate client and API, layer the API (routes, controllers, services, data access), validate config and input, centralise errors and logging, and ship it with tests, Docker and CI.", "HARD", ["MERN", "Architecture", "Node.js", "Production"],
`I would split a client app and an API, and layer the API into routes, controllers, services and a data-access layer so each part has one job. Around that I add the production concerns: validated configuration, input validation, centralised error handling, structured logging, authentication and authorisation, security middleware, health checks and graceful shutdown, tests, Docker and a CI/CD pipeline.`,
`**Top-level layout**
§§§text
repo/
  apps/
    api/                      Node + Express (+ TypeScript)
      src/
        config/               env validation, constants, permissions
        routes/               URL to controller mapping, middleware per route
        controllers/          HTTP only: read req, call service, send res
        services/             business rules, transactions, calls repos and adapters
        repos/                data access (Mongoose or Prisma), the only code that talks to the DB
        dtos/ (or schemas/)   request and response shapes with validation (Zod)
        mappers/              entity to response (never return DB documents directly)
        middlewares/          auth, validate, error, request id, logging, security
        adapters/             email, queue, storage, payment: swappable outside services
        utils/ errors/ jobs/
        app.ts                builds the Express app (no listen, easy to test)
        server.ts             listens, graceful shutdown
      tests/
    web/                      React or Next.js client with its own package.json
  docker/ or Dockerfile       one image per app
  .github/workflows/          CI/CD
§§§

**The request path**
route, then middleware (§protect§, §authorize§, §validate§), controller, service, repo, database, mapper, response. Each layer can be tested alone, and the controller never contains business rules.

**Production concerns checklist**
| Concern | What I do |
|---|---|
| **Configuration** | Environment variables validated at startup (Zod), fail fast; no secrets in the repo |
| **Validation** | Validate body, params and query at the edge; reject unknown fields |
| **Errors** | One error middleware; typed application errors; no stack traces to clients |
| **Logging** | Structured JSON logs with a request id (pino); no secrets or tokens |
| **Auth** | httpOnly cookie sessions or short-lived JWT plus refresh, role and permission checks on the server |
| **Security** | helmet, CORS allow-list, rate limiting, parameterised queries, size limits, dependency audit |
| **Data** | Migrations, indexes for real queries, transactions for multi-step writes, pagination |
| **Performance** | Caching (Redis), compression, no N+1 queries, background jobs for slow work |
| **Reliability** | Health and readiness endpoints, timeouts, retries with backoff, graceful shutdown |
| **Observability** | Metrics, error tracking (Sentry), tracing for slow requests |
| **Quality** | Unit tests for services, integration tests with a test database, lint, type check |
| **Delivery** | Docker image, CI (test, build, scan), CD with the same image to staging then production |
| **Docs** | OpenAPI (Swagger) generated from the schemas |

**On the "M"**
MongoDB suits flexible, document-shaped data. If the data is relational (users, roles, content, orders), PostgreSQL with Prisma is often the better fit; the same structure applies, only the repo layer changes.

**Real-time example (PrepHub)**
PrepHub follows exactly this layering with prefixed file names (§route.x.ts§, §controller.x.ts§, §service.x.ts§, §repo.x.ts§, §dto.x.ts§, §mapper.x.ts§, §middleware.x.ts§), Zod DTOs that also generate the Swagger docs, an env schema that fails startup on bad values, an append-only audit log written through a queue, and a separate Next.js app for the web. The database is PostgreSQL rather than MongoDB.

**Common mistakes**
- Business logic in routes or controllers.
- The ORM used directly from handlers all over the code base.
- Returning database documents to the client (leaks fields).
- No env validation, so a missing variable fails at 2 a.m.
- One giant file for the Express app, so nothing can be tested.
- Secrets in the repository or the image.

**One-line answer:** a client and a layered API, with config, validation, errors, logging, security, tests, Docker and CI built in from the start.`,
          ["Why separate controllers from services?", "How do you handle configuration and secrets?", "How would you test the API layers?", "When would you pick PostgreSQL instead of MongoDB in a MERN stack?", "What do health and readiness endpoints do?"], ["scale-system-to-10x-traffic", "application-is-slow-find-the-cause", "secure-a-node-express-api"]),
        iq("2. Design and debugging scenarios", "design-architecture-for-a-large-scale-web-application", "How did you design the architecture for a large-scale web application? Walk through the layers and the trade-offs", "Clarify requirements and numbers first, then build up the layers (CDN, load balancer, stateless app tier, cache, database with replicas, queue and workers, observability), scale in steps, and name the trade-off at each step.", "HARD", ["System design", "Architecture", "Scalability", "Trade-offs"],
`I start with the requirements and rough numbers (users, requests per second, read/write ratio, latency and availability goals), then build the architecture in layers: a CDN and load balancer in front, a stateless app tier that scales horizontally, a cache, a database with read replicas, and a queue with workers for slow or unreliable work, all with logging, metrics and tracing. I scale in steps only when a measurement shows a bottleneck, and I say the trade-off of every step (cost, consistency, complexity).`,
`**A framework you can follow out loud**
1. **Clarify:** who are the users, what are the main flows, what is read-heavy and what is write-heavy, what must never be lost, what are the latency and availability targets?
2. **Estimate:** turn users into requests per second and storage per year (below).
3. **Draw the happy path:** browser to CDN to load balancer to app to cache to database.
4. **Find the bottleneck and scale that:** one step at a time, with the trade-off.
5. **Handle failure:** what if a node, a database, a dependency or a region goes down?
6. **Make it observable and deployable:** logs, metrics, traces, CI/CD, rollbacks.
7. **Say what you would do later:** what you deliberately did not build yet.

**Back-of-the-envelope numbers (an illustration with assumed figures)**
Suppose 1,000,000 daily users and 20 requests each: 20,000,000 requests a day, divided by 86,400 seconds, is about 230 requests per second on average. Peak is often 3 times the average, so plan for about 700 requests per second. A single well-tuned Node.js instance can serve a good part of that for simple reads, so the first problem is rarely CPU: it is usually the database, a slow query, or a dependency. State your assumptions and invite the interviewer to change them.

**The layers**
| Layer | What it does | Why it is there | Trade-off |
|---|---|---|---|
| Browser and CDN | Caches static files and pages close to the user | Lower latency, less load on origin | Stale content until invalidated |
| Load balancer | Spreads traffic, health checks, TLS | No single app server, rolling deploys | One more hop; must itself be redundant |
| Stateless app tier | Runs the code; keeps no session in memory | Scale by adding instances | Session and state must live elsewhere (cookie, JWT, Redis) |
| Cache (Redis) | Answers repeated reads from memory | Cuts database load and latency | Invalidation and stale data |
| Database | The source of truth | Durability, transactions | Single writer limits writes; replicas lag |
| Queue and workers | Do slow work later (email, reports, notifications) | Fast responses, retries, absorb spikes | Eventual consistency; at-least-once means idempotent workers |
| Object storage | Files and images | Cheap, scalable | Served through a CDN, not through the app |
| Observability | Logs, metrics, traces, alerts | You cannot fix what you cannot see | Cost and noise; needs discipline |

**Scaling path, in the order you would reach for it**
1. **Measure first** (a profiler, slow query log, p95 latency per endpoint).
2. **Fix the obvious:** indexes, N+1 queries, payload size, caching headers.
3. **Make the app stateless and add instances** behind the load balancer.
4. **Cache** hot reads (cache-aside) and put a CDN in front of static and public pages.
5. **Add read replicas** for read-heavy traffic (accept replica lag).
6. **Move slow work to a queue** with workers and retries.
7. **Partition (shard) or split the data** only when one primary cannot keep up; this is the expensive step.
8. **Multi-region** for latency or availability, accepting replication and consistency complexity.

**Failure and consistency decisions to mention**
- Timeouts, retries with backoff and jitter, circuit breakers, bulkheads between dependencies.
- Idempotency keys for anything a client can retry (payments, orders).
- Where you accept eventual consistency (counters, feeds, search) and where you do not (money, stock).
- Backups with a tested restore, and a rollback plan for every deploy.

**A real example: how this site (PrepHub) is laid out**
PrepHub is deliberately small, but the shape is the same: a Next.js web app and a separate Express API (two independently deployed apps); public pages are Server Components with ISR so most visitors are served from cache; the API is split into a read-only Delivery API and an authenticated Management API; PostgreSQL holds the content with a generated full-text search column and index; Redis is used for caching and rate limits; the audit log is written asynchronously through a queue; sessions are JWTs in httpOnly cookies. What it would add first if traffic grew: measure, then a CDN for the public pages, then read replicas, while keeping the API stateless.

**How to answer without sounding like a diagram dump**
- Start from the user flow and the numbers, not from a technology list.
- Say "because" after every box: why a cache here, why a queue there.
- Name what you would **not** build yet (microservices, sharding, Kubernetes) and what signal would make you build it.
- Show you know the failure modes, not only the happy path.

**Common mistakes**
- Jumping to microservices, Kubernetes or Kafka before any measurement.
- No numbers: "it must scale" with no requests per second.
- Stateful servers (sessions in memory) that cannot be scaled out or restarted safely.
- A cache with no invalidation story.
- Ignoring the database, which is usually the real limit.
- No observability, so the first outage is also the first time anyone looks.

**One-line answer:** clarify and estimate, build the stateless layered path (CDN, load balancer, app, cache, database with replicas, queue and workers, observability), scale one measured bottleneck at a time, and state the trade-off of each step.`,
          ["How would you estimate the load for a new feature?", "Where is the first bottleneck in most web applications?", "How do you keep the app tier stateless?", "When would you shard a database?", "What would you monitor on day one?"], ["scale-system-to-10x-traffic", "structure-a-production-ready-mern-application", "application-is-slow-find-the-cause", "design-checkout-no-duplicate-orders-no-overselling", "monolith-vs-microservices-how-do-you-decide"]),
        iq("2. Design and debugging scenarios", "monolith-vs-microservices-how-do-you-decide", "What is the difference between monolithic and microservices architecture, and how do you decide between them?", "A monolith is one deployable unit with one codebase and usually one database; microservices are many small independently deployed services that own their data; start with a (modular) monolith and split only when team size, scaling or deploy independence demands it.", "MEDIUM", ["Architecture", "Microservices", "Monolith", "System design", "Trade-offs"],
`A monolith is one codebase deployed as one unit, usually with one database, while microservices split the system into small services that are deployed, scaled and owned independently and own their own data. I start with a well-structured modular monolith and move to microservices only when team size, different scaling needs or the need for independent deploys justify the cost of a distributed system.`,
`**Side by side**
| | Monolith | Microservices |
|---|---|---|
| Deploy | One unit; every change redeploys everything | Each service on its own schedule |
| Scaling | Scale the whole app together | Scale only the hot service |
| Data | One shared database, easy joins and transactions | A database per service; no cross-service joins or ACID transactions |
| Calls between parts | In-process function calls (fast, reliable) | Network calls (slower, can fail, need timeouts and retries) |
| Team fit | One small or medium team | Many teams that must not block each other |
| Testing | Simple end to end | Needs contract tests and an environment with many services |
| Operations | One thing to run and monitor | Service discovery, tracing, versioning, many pipelines, many dashboards |
| Failure | One bug can take everything down | Failures can be contained, but also cascade through calls |
| Technology | One stack | Each service may use its own stack |

**What you pay for with microservices (the part people forget)**
- **Distributed transactions:** one database transaction becomes a saga of local transactions with compensating steps.
- **Eventual consistency:** one service sees another's data late.
- **Network failure is normal:** timeouts, retries, circuit breakers, idempotency.
- **Observability is mandatory:** correlation ids, distributed tracing, centralised logs.
- **Versioning and contracts:** an API change can break a consumer you do not own.
- **Operational cost:** pipelines, environments, infrastructure and on-call for every service.

**When a monolith is the right answer**
- A new product with unclear boundaries (you will draw them wrong).
- One team, or a few, who can still talk to each other.
- You need to move fast and refactor freely.
- Traffic that one well-tuned instance (and its replicas) can serve.

**When microservices start to make sense**
- Separate teams keep blocking each other's releases.
- One part has very different scaling, security or availability needs (video processing, payments, search).
- The boundaries are clear and stable (bounded contexts).
- A part needs a different technology, or you need to deploy it many times a day.

**The middle path: a modular monolith**
One deployable unit, but with strict internal module boundaries: each module owns its tables, exposes a small interface, and other modules do not reach into its internals. You keep simple deploys and transactions and you can extract a module later if you need to. This is often the best answer for "how do you decide".

**Moving from one to the other**
- **Strangler fig:** put a facade in front, move one capability at a time to a new service, then retire the old code.
- **Extract by bounded context** (orders, billing, notifications), not by technical layer.
- Give each service its own data and communicate through APIs or events, not through a shared database.
- **The anti-pattern to avoid is the distributed monolith:** services that must be deployed together or share a database. You get all the cost of microservices and none of the benefit.

**A real example: how this site (PrepHub) is built**
PrepHub is intentionally a small layered monolith for the API (routes, controllers, services, repos, DTOs in one Express app), plus a separate Next.js web app that talks to it over HTTP. The layers keep the boundaries clear, and the audit log is already asynchronous through a queue, so if one part ever needed to be a service it could be split out. Splitting earlier would add network calls and operational work with no problem to solve.

**How to answer a "which one" question**
1. Ask about team size, expected traffic, how clear the domain is, and the cost of downtime.
2. Default to the simplest thing that works (a modular monolith).
3. List the specific signals that would make you split, and what you would extract first.

**Common mistakes**
- "Microservices are modern, so use them": they solve organisational and scaling problems, not code quality problems.
- Splitting by technical layer (a "database service") instead of by business capability.
- Sharing one database between services.
- Splitting before the boundaries are understood.
- No tracing or central logging, so nobody can follow a request.

**One-line answer:** a monolith is one deployable unit and the simplest thing to build and run; microservices trade that simplicity for independent deploys and scaling at the cost of a distributed system, so start with a modular monolith and split along clear business boundaries when the team or scaling needs prove it.`,
          ["What is a distributed monolith?", "How do you handle a transaction that spans two services?", "What is a modular monolith?", "How would you migrate a monolith to services step by step?", "Which part would you extract first, and why?"], ["design-architecture-for-a-large-scale-web-application", "scale-system-to-10x-traffic", "structure-a-production-ready-mern-application", "why-use-a-queue"]),
        iq("3. Interview conversation", "rate-yourself-and-describe-your-experience-javascript-react-node", "The interviewer asks: rate yourself out of 5 in JavaScript, and describe how much Node.js you have worked with", "Give an honest number with a reason, show depth with two concrete examples, and name what you are still learning.", "MEDIUM", ["Interview tips", "Communication", "JavaScript", "Node.js"],
`I give a number I can defend, usually 4 out of 5, and immediately back it with what I can do (closures, async behaviour, the event loop, performance) and one thing I am still improving. For Node.js I describe the scope in terms of what I built: the APIs, the data layer, authentication, and how it ran in production, rather than only the years.`,
`**Why they ask**
They are not checking the number. They want to see **calibration** (do you know your level), **specific evidence**, and whether you are honest about gaps. A 5 out of 5 invites a hard question; a 2 without a reason sounds unsure.

**A formula that works: number, evidence, edge**
1. **Number:** "About 4 out of 5."
2. **Evidence (two or three specifics):** "I am comfortable with closures and scope, the event loop and promises, and I have debugged memory leaks and race conditions in real code."
3. **Edge (what you are still improving):** "I am still sharpening the finer points of the language spec and advanced typing."
Then stop, and let them choose the topic.

**Example for JavaScript**
"I would say 4 out of 5. I use closures, async and await, and the event loop daily; for example I wrote a debounced search with request cancellation, and I have tracked down a stale-closure bug in a React effect. The area I am still deepening is the edge cases of the language itself, like some prototype and coercion corners."
- Be ready to **demonstrate** the claim: closures with an example, §this§ rules, promise ordering, microtask vs macrotask.

**Example for Node.js (the scope)**
"I have used Node.js for about N years, mostly for REST APIs with Express and TypeScript: layered structure (routes, controllers, services, repositories), request validation with Zod, PostgreSQL through Prisma, JWT authentication with refresh-token rotation, role-based permissions, an audit log written through a queue, and Redis for caching and rate limits. I have also handled production topics: error handling middleware, structured logging, graceful shutdown, and Docker."
- Name **what you built**, then **how you ran it**, then **one problem you solved** (a slow query, a duplicate order, a token race).
- If a part is light, say so: "I have used worker queues in one project; I would call that moderate experience."

**Real-time example (PrepHub)**
PrepHub's API is a real answer to "to what extent": Express, Zod DTOs, Prisma, JWT with rotating refresh tokens and reuse detection, RBAC by permission, and an append-only audit log. You can open it and show it.

**What not to do**
- Say 5 out of 5, or say "I do not know, maybe 3" with no follow-up.
- List technologies with no project attached.
- Claim experience you cannot explain one level down.
- Compare yourself with others.

**One-line answer:** a defensible number, two concrete pieces of evidence, and one honest area you are improving.`,
          ["How would you answer if asked to rate yourself 1 to 10 in React?", "What do you say when you have little experience in a topic they ask about?", "How do you show Node.js depth without years?", "Which project would you open to prove your answer?", "How do you answer if they say 'you rated 4, then explain this'?"], ["walk-me-through-your-project", "defend-performance-numbers-30-percent-faster"]),
        iq("3. Interview conversation", "using-github-copilot-and-ai-coding-tools-in-real-work", "Have you used GitHub Copilot or other AI tools in your work? How do you use them responsibly?", "Use AI as a fast assistant for drafts, tests and exploration, and stay the owner: review everything, verify with tests, and never paste secrets.", "EASY", ["AI tools", "Interview tips", "Productivity"],
`Yes, I use AI assistants such as Copilot and Claude for boilerplate, tests, explanations and exploring unfamiliar code, and I treat the output like a pull request from a junior developer: I read it, run it, and test it before it goes in. I do not paste secrets or customer data, and I stay accountable for the design and the result.`,
`**What interviewers want to hear**
Not "I do not use it" and not "it writes my code". They want **productivity with judgement**: you know where it helps, where it fails, and how you keep quality and security.

**Where it helps (give examples)**
- **Boilerplate and repetitive code:** DTOs, mappers, form schemas, CRUD scaffolding.
- **Tests:** a first draft of unit and component tests, edge cases I may have missed.
- **Understanding:** explain an unfamiliar file or an error message, summarise a diff.
- **Refactoring and migration:** rename patterns, convert a class component, upgrade steps.
- **Documentation and commit messages.**
- **Exploration:** compare two approaches, then I decide.

**Where it fails (show you know)**
- **Confident but wrong:** invented APIs or options, outdated library versions.
- **Misses context:** your architecture, conventions and constraints.
- **Subtle bugs:** race conditions, security checks, off-by-one, performance.
- **Over-complication** and code that nobody can explain.

**How I use it responsibly**
1. **Give context and constraints** (stack, conventions, "no new dependency").
2. **Read every line** and be able to explain it; do not commit what I cannot explain.
3. **Run it and test it**; for important code write or review the tests myself.
4. **Check facts** against the official docs, especially versions and security.
5. **No secrets, tokens, customer data or proprietary code** in prompts unless the company tool is approved for it.
6. **Follow company policy** on tools, licences and data.
7. **Keep my own skills sharp:** I solve the core problem myself when I am learning something.

**A short story to tell**
"For a form-heavy admin screen I had the assistant draft the Zod schemas and the first tests. It used an option that did not exist in our version, which the type checker caught; I fixed it, and added a test for the case it missed. It saved me about an hour, and I still reviewed every line."

**Real-time example (PrepHub)**
This project is built with an AI assistant, and the rules above are applied: every code sample in the interview entries is executed before it is published, builds and tests run after changes, and nothing is committed without a human reading the diff.

**Common mistakes**
- Pasting code with secrets or customer data.
- Accepting a suggestion because it compiles.
- Letting AI write tests that only confirm its own code.
- Saying you never use it (sounds out of date) or that it does everything (sounds irresponsible).

**One-line answer:** AI is my fast assistant for drafts and exploration; I review, test and own every line, and I keep secrets out.`,
          ["What would you never paste into an AI tool?", "How do you verify AI-generated code?", "Give an example where the AI was wrong and how you found out.", "How would you set team rules for using AI assistants?", "Does AI change how you review pull requests?"], ["rate-yourself-and-describe-your-experience-javascript-react-node", "react-machine-coding-usefetch-custom-hook"]),
        iq("3. Interview conversation", "disagreement-with-product-or-design-how-to-answer", "Tell me about a disagreement with product or design. How do you answer?", "Pick a real, low-drama example, show that you understood their goal, used data or a prototype to discuss it, committed to the decision, and learned something; use the STAR structure and never blame the other person.", "MEDIUM", ["Behavioural", "STAR", "Communication", "Collaboration", "Interview"],
`I choose a real example where the disagreement was about the work, not the person. I explain the other side's goal, how I raised my concern with evidence (a measurement, a prototype or a user problem), how we reached a decision or a compromise, that I committed to it either way, and what the result and my learning were. I tell it in STAR order (situation, task, action, result) in about two minutes and never blame them.`,
`**What the interviewer is checking**
Can you disagree **without** making it personal, use evidence instead of opinion, protect the user and the deadline, accept a decision you did not win, and work with people whose priorities differ (a product manager wants scope and dates, a designer wants fidelity, you want maintainability and performance)?

**The structure (STAR plus the learning)**
| Part | What to say | About |
|---|---|---|
| **Situation** | The project and the two positions, in one or two sentences | 15 seconds |
| **Task** | Your responsibility and what was at stake (users, date, quality) | 10 seconds |
| **Action** | What **you** did: understood their goal, brought evidence, proposed options, agreed | 60 seconds |
| **Result** | The outcome, with a number or an observable effect if you really have one | 20 seconds |
| **Learning** | What you would do the same or differently | 15 seconds |

**What good Action steps look like (frontend examples to choose from)**
- **Listen first:** "I asked what problem the design was solving before saying why it was hard."
- **Bring evidence, not opinion:** a performance profile, a bundle size, an accessibility audit, a short prototype, an analytics funnel, three user complaints.
- **Offer options with costs:** "A: ship as designed in two weeks. B: ship a lighter version in one week and measure. C: change the design so it keeps the effect at lower cost."
- **Use a small experiment:** an A/B test, a feature flag, or ship the simple version first.
- **Disagree and commit:** once the decision is made, you support it fully.
- **Write it down:** the decision and the reason, so it is not reopened by memory.

**Typical honest topics (pick something that really happened to you)**
- A design with a heavy animation or large images that hurts load time on low-end phones.
- A requirement that needed a risky change late in a sprint.
- An accessibility need (contrast, keyboard, labels) against a pixel-perfect design.
- A "just add a quick option" request that would complicate a component.
- A metric the team wanted to optimise against the user's interest.

**A fill-in template (replace every bracket with your own facts; do not memorise someone else's story)**
"In **[project]** the product manager wanted **[X]** by **[date]**, and the design called for **[Y]**. My concern was **[specific risk for users or the codebase]**. I first asked **[what goal they were solving]**. Then I **[measured / prototyped / collected data]** and found **[evidence]**. I proposed **[option A and option B with the cost of each]**. We decided **[decision]**, and I **[what you did to deliver it]**. The result was **[observable outcome]**. What I took from it is **[learning]**."

**Examples of the kind of sentence to aim for (illustrations of the tone, not claims about anyone)**
- "I did not say it was too slow; I showed the profile on a mid-range phone and asked which part of the effect mattered most to the design."
- "We agreed to ship the lighter version behind a flag and compare the numbers after a week."
- "I disagreed, and once we decided, I made it work as well as I could."

**What to avoid**
- Blaming ("the PM did not understand engineering") or winning a story where the other side was simply wrong.
- A fake conflict, or one so small that nothing was at stake.
- A story with no result and no learning.
- Saying "I never disagree" (it sounds unreal).
- Speaking in "we" for everything: the interviewer needs to know what **you** did.
- Confidential details about a past employer.

**Preparation exercise**
Write two stories now in the template: one where your view was accepted, one where it was not. For each, find one fact you can state truthfully (a measurement, a date, a user effect) and say it out loud in two minutes. Keep them to facts you can defend if asked a follow-up.

**Common mistakes**
- A long Situation and a short Action.
- No evidence, only "I felt it was wrong".
- Making the other person the villain.
- An ending that is a complaint instead of a lesson.

**One-line answer:** a real, low-drama example in STAR order: understood their goal, raised the concern with evidence and options, committed to the decision, and ended with the result and what I learned.`,
          ["What would you do if the decision went against you?", "How do you push back when the deadline is fixed?", "Give an example where you changed your mind because of the other side.", "How do you disagree with a senior person?", "How do you make sure the decision is not reopened later?"], ["walk-me-through-your-project", "defend-performance-numbers-30-percent-faster", "using-github-copilot-and-ai-coding-tools-in-real-work", "what-would-you-change-about-our-app-product-critique"]),
        iq("3. Interview conversation", "what-would-you-change-about-our-app-product-critique", "What would you change about our app? (how to critique the product you are interviewing for)", "Use the product before the interview, pick two or three real observations, and for each give the problem, the evidence, a concrete change, the metric it should move and the trade-off, from a frontend engineer's point of view.", "MEDIUM", ["Behavioural", "Product thinking", "Interview", "Performance", "UX"],
`I use the product before the interview and write down two or three real observations. For each one I state the problem and the evidence I saw, a concrete change, the metric I expect it to move, and the trade-off or risk, and I speak from an engineer's point of view (speed, reliability, accessibility, friction), staying respectful because I only see the outside.`,
`**What the interviewer is checking**
Product sense, care for the user, whether you did your homework, and whether you can be **specific and constructive** without being negative. It is not a test of finding the company's secret mistakes.

**Prepare before the interview (30 minutes)**
1. **Use the real product** on your phone and on a laptop: sign up or browse, search, add to the cart, check out, change an address, hit an error (go offline, enter a wrong code).
2. **Note what you saw, not what you assume:** a delay, a confusing step, a missing state, a layout that jumps, an unclear error.
3. **Try it badly:** a slow network (browser throttling), a small screen, a screen reader or keyboard only, a low battery mode.
4. **Look at the engineering blog, the app store reviews and the careers page** for what the team says it cares about.
5. **Pick two or three observations** you can explain in 30 seconds each.

**The structure for every observation**
| Step | Example sentence (shape only) |
|---|---|
| **Observation** | "When I **[did X]** I noticed **[Y]**." |
| **Why it matters** | "For a user who **[situation]** that means **[cost]**." |
| **Change** | "I would **[specific change]**." |
| **Metric** | "I would expect it to move **[conversion / time to first result / error rate]**, and I would check it with **[an experiment or a dashboard]**." |
| **Trade-off** | "The cost is **[effort / risk / a design change]**, so I would start with **[the smallest version]**." |

**A frontend lens that fits many consumer apps (choose only what you really saw)**
- **Speed you can feel:** the first screen, skeleton states instead of blank screens, image sizes and formats, lists that load in pages, search results that appear while typing.
- **Reliability:** what happens offline or on a weak network, retry and error messages, double taps on pay buttons, a cart that survives a refresh.
- **Friction:** fewer steps to checkout, remembered choices, clearer errors, fewer pop-ups.
- **Accessibility:** contrast, tap target size, labels, keyboard and screen reader use.
- **Trust:** clear prices, stock and delivery information that does not change at the last step.
- **Measurement:** how would they know it worked? Events, funnels, an experiment.

**How to handle not knowing the internals**
Say it: "I only see the outside, so I may be missing a constraint, but here is what I noticed and how I would check it." It shows humility and method. Then ask the interviewer whether that area is something the team is working on.

**What to avoid**
- Generic advice ("make it faster", "improve the UI") with no observation behind it.
- Attacking the product or the team.
- Ideas that ignore cost, risk and the existing roadmap.
- Many changes at once; two good ones beat six shallow ones.
- Facts you did not verify. If you did not test something, do not claim it.

**A preparation exercise (do this yourself for the company you are interviewing with)**
Open the app, complete one core task, and write three observations with the five-step structure above. Practise saying them in two minutes. If you cannot find a real observation, say what you would measure first instead.

**Common mistakes**
- Speaking about the product without having used it.
- Only talking about visuals; the interviewer is hiring an engineer.
- No metric, so there is no way to know the change worked.
- Presenting a rewrite as the change.

**One-line answer:** two or three real observations from using the product, each with problem, evidence, a small concrete change, the metric it should move and the trade-off, said respectfully from an engineer's point of view.`,
          ["How would you measure whether the change worked?", "What is the smallest version of this change?", "What if the team disagrees with your observation?", "Which of your ideas would you do first, and why?", "How would you check your idea on a slow network or a low-end phone?"], ["application-is-slow-find-the-cause", "scale-system-to-10x-traffic", "why-do-you-want-to-join-this-company-why-us-over-others", "disagreement-with-product-or-design-how-to-answer"]),
        iq("3. Interview conversation", "why-do-you-want-to-join-this-company-why-us-over-others", "Why do you want to join this company, and why us over similar companies?", "Give two or three specific reasons from your own research about the product, the engineering problems and your skills, compare honestly without criticising others, and end with what you would like to contribute and learn.", "EASY", ["Behavioural", "Motivation", "Interview", "Company research"],
`I give two or three specific reasons, each from my own research: what the product does and why it matters to me, the engineering problems the team works on and how my experience fits them, and what I want to learn there. If asked why this company over similar ones, I name a real difference (the problem, the scale, the stack, the culture I could see) without criticising the others, and I finish with what I would contribute.`,
`**What the interviewer is checking**
Do you know what the company does, did you choose it on purpose (not just "any offer"), will you stay and be motivated, and are you honest? A generic answer ("great culture, big growth") tells them nothing.

**A three-part answer (about 60 to 90 seconds)**
1. **The product and the problem:** one specific thing you noticed. "I have used **[product]** and what I like is **[specific behaviour or decision]**."
2. **The engineering challenge and your fit:** "Your **[scale / speed / reliability / real-time / low-end device]** problem is close to **[something you have really done]**."
3. **What you want next:** "I want to **[learn or own something specific]**, and I think I could help with **[specific contribution]**."

**Research checklist (30 minutes, before the interview)**
- Use the product like a customer (see the "what would you change about our app" question).
- Read the engineering blog, conference talks, open source repositories and the job description line by line.
- Find the product's numbers that are public (cities, users, listings), and the recent news.
- Read the interviewer's role if you know it, and prepare one question for them.
- Write down **three facts** you can say without notes.

**"Why us over similar companies?"**
Say what genuinely differs **for you**, and keep it positive:
- The problem and scale are different (for example a time-sensitive or high-traffic product).
- The stack or the way the team works matches how you do your best work.
- The product area interests you more (a domain you use or care about).
- The growth path or the kind of ownership you are looking for.
Never say "the others are worse", never mention salary as the main reason, and never claim facts you did not verify. If you also interviewed elsewhere, you can say you chose to prepare for this one because of the reasons above.

**A fill-in template (use your own facts)**
"I have been using **[product]** and I like how **[specific observation]**. What makes it interesting to me as an engineer is **[the problem: scale, speed, reliability, offline, real-time]**, which is close to **[your real experience]**. Compared with other companies I looked at, **[an honest difference that matters to you]**. In the next few years I want to **[learn / own]**, and I think I can contribute **[specific skill]** from day one."

**If the honest reason is partly practical** (location, stability, compensation, growth): it is fine to mention growth or stability as **one** reason; do not lead with money.

**What to avoid**
- "Great company, great culture" with no detail.
- Criticising your current employer or the competitors.
- Reasons that only talk about what you get.
- Facts you cannot back up, or that are out of date.
- Memorised text: it sounds memorised. Know three facts and say them in your own words.

**Common mistakes**
- Not having used the product.
- Repeating the job description.
- A reason that would fit any company.
- Mentioning an offer or a competitor in a way that sounds like leverage.

**One-line answer:** two or three specific reasons from real research (the product, the engineering problem and my fit, what I want to learn), an honest and respectful comparison, and what I would contribute.`,
          ["What do you know about our product and our engineering team?", "What are you looking for in your next role?", "Where do you see yourself in three years?", "What would make you leave?", "Do you have questions for us?"], ["walk-me-through-your-project", "what-would-you-change-about-our-app-product-critique", "disagreement-with-product-or-design-how-to-answer", "rate-yourself-and-describe-your-experience-javascript-react-node"]),
        iq("3. Interview conversation", "deliver-a-frontend-feature-under-a-tight-deadline-how-to-answer", "Tell me about a time you delivered a frontend feature under a tight deadline. How did you prioritise and execute?", "Use STAR: name the deadline and the stakes, how you cut scope with the stakeholders (must, should, could), de-risked early with a vertical slice and contracts, communicated progress and risks, protected quality on the critical path, and what you did after the launch.", "MEDIUM", ["Behavioural", "STAR", "Prioritisation", "Delivery", "Communication", "Interview"],
`I answer in STAR order with one real example. The Action part shows prioritisation: I agreed the must-haves with product, cut or deferred the rest, built a thin end-to-end slice first, unblocked myself with agreed API contracts or mocks, communicated risks early, protected quality on the critical path with focused tests, shipped behind a flag if useful, and scheduled the follow-up work afterwards.`,
`**What the interviewer is checking**
Can you deliver without panic or heroics, negotiate scope instead of silently working nights, communicate early, protect quality where it matters, and clean up afterwards?

**The structure**
| Part | What to say |
|---|---|
| **Situation** | The feature, the deadline and why it mattered (a launch, a contract, a campaign). Keep it to two sentences |
| **Task** | Your role and what you were accountable for |
| **Action** | The steps below, with **you** as the subject |
| **Result** | What shipped, when, and an observable effect (use a fact you can defend) |
| **Learning** | What you would repeat or change |

**The Action steps that show maturity (choose the ones that really happened)**
1. **Clarify the real goal and the real date.** "What must be true on the launch day?" A hard date often has soft parts.
2. **Prioritise with the stakeholders:** list the work as must, should and could; agree what is cut or moved to the next release. Put the agreement in writing.
3. **Break the work into a thin vertical slice** (UI, API, data, one happy path) and get it working end to end first; add edge cases after.
4. **Remove blockers early:** agree the API contract (a schema or a mock server) so frontend and backend work in parallel; reuse the design system instead of building new components.
5. **Estimate and surface risk:** say which parts are uncertain and what you will check first (a spike of a day).
6. **Protect the critical path:** focused tests on checkout, payment, login or whatever cannot break; accept less polish on the rest.
7. **Ship safely:** a feature flag, a gradual rollout, monitoring and a rollback plan.
8. **Communicate in short, regular updates:** what is done, what is at risk, what decision you need.
9. **After launch:** list the shortcuts you took as tickets with owners, and fix them in the next sprint.

**A fill-in template (use your own facts)**
"We had **[time]** to deliver **[feature]** for **[reason]**. I was responsible for **[scope]**. First I met **[product and design]** and we listed what must be in the first release; we moved **[items]** to the next one. I built **[a thin end-to-end version]** first, agreed **[the API shape]** with the backend so we could work in parallel, and put **[a flag or test]** around the risky part. I shared updates **[how often]** and raised **[risk]** early. We shipped on **[date]**, and **[observable result]**. Afterwards I **[follow-up]**. What I would do differently is **[learning]**."

**What to avoid**
- Hero stories of all-nighters (they suggest poor planning and unsafe delivery).
- "We just worked harder" with no prioritisation.
- Hiding that quality was traded away, or blaming others for the deadline.
- No result, or a result you cannot back up.
- Skipping the follow-up on the shortcuts.

**Preparation exercise**
Write one true story in the template and say it in two minutes. Find one fact for the result (a date met, a user effect) and one honest learning.

**Common mistakes**
- All Situation, no Action.
- "I" and "we" mixed so your part is unclear.
- Describing technology, not decisions.
- A deadline story with no trade-off, which sounds invented.

**One-line answer:** a real example in STAR order that shows you clarified the goal, cut scope with the stakeholders, built a thin end-to-end slice first, communicated risk early, protected the critical path, shipped safely and followed up on the shortcuts.`,
          ["What did you cut, and who agreed to it?", "How did you decide what could not be cut?", "What would you do if the deadline was impossible?", "How did you keep quality up under pressure?", "What did you do after the release?"], ["disagreement-with-product-or-design-how-to-answer", "walk-me-through-your-project", "production-build-caused-a-major-ui-issue-how-to-answer", "scale-system-to-10x-traffic"]),
        iq("3. Interview conversation", "production-build-caused-a-major-ui-issue-how-to-answer", "Describe a time a production build caused a major UI issue. What was your response and fix?", "Show calm incident handling in order: detect and assess the impact, stabilise first (roll back or switch a flag), communicate, find the root cause, fix and verify, then a blameless review and prevention such as testing the production build, visual checks, gradual rollouts and monitoring.", "MEDIUM", ["Behavioural", "Incident response", "Production", "Rollback", "Post-mortem", "Interview"],
`I answer with one real incident in STAR order and a calm, ordered response: detect and size the impact, stabilise first (roll back or switch off the flag) before debugging, communicate to the people affected, find the root cause, fix and verify, then run a blameless review and add prevention such as testing the production build, visual and smoke tests, gradual rollouts and better monitoring.`,
`**What the interviewer is checking**
Ownership, calm under pressure, a sensible order of actions (restore service first), communication, root cause thinking, and learning without blame.

**The response in order**
| Step | What good looks like |
|---|---|
| **Detect** | How you knew (an alert, error monitoring, a support message). Mention how long it took and what that told you |
| **Assess impact** | Who was affected, which flow, how bad (blocked checkout is critical, a misaligned icon is not). Decide the severity |
| **Stabilise first** | The fastest safe action: **roll back** to the last good build, turn off a **feature flag**, or revert the change. Debug after users are safe |
| **Communicate** | Tell the team, support and stakeholders what is known, what is being done, and when the next update comes. One owner for updates |
| **Find the root cause** | Reproduce on the production build or the same data, read the error report and source maps, compare with the last good release |
| **Fix and verify** | A small fix, reviewed, tested on the production build, rolled out gradually, then watch the metrics |
| **Review without blame** | A short written post-mortem: timeline, cause, what worked, what did not, action items with owners |
| **Prevent** | Close the gap that let it through (below) |

**Why a production build can break the UI when development worked (real categories)**
| Cause | Example | Prevention |
|---|---|---|
| **CSS purging or ordering** | A class built dynamically is removed from the production CSS; stylesheet order differs | Safelist or avoid dynamic class names; check the production build; visual tests |
| **Minification and tree-shaking** | Code relying on function names or side effects behaves differently | Test the built output; avoid name-dependent code |
| **Environment variables** | A variable is missing or wrong in the production build | Validate environment at build and startup; a staging build with production config |
| **Stale cached chunks** | After a deploy, an old page requests a file that no longer exists (a chunk load error) | Keep old assets for a while; handle chunk errors with a reload prompt; versioned deploys |
| **Hydration mismatch** | Server and client HTML differ (dates, random values, browser-only values) | Fix the source of difference; test server rendering |
| **Third-party scripts or CSS** | A tag or widget changes the page | Isolate, load late, monitor |
| **Data differences** | Real data is longer, missing or in another language than test data | Test with realistic and edge data |
| **Browser differences** | A feature missing in an older Safari | Support matrix and multi-browser tests |

**What to add afterwards (prevention that interviewers like)**
- **Test the production build** (the same artefact you deploy) with end-to-end smoke tests and **visual regression** tests on key pages.
- **Preview deployments** for every pull request, and a **staging** environment with production-like config.
- **Gradual rollout** (canary, percentage rollout) and **feature flags** so a bad release reaches few users and can be turned off at once.
- **Error monitoring with source maps** (Sentry or similar) and alerts on error rate and key metrics after each release.
- **Fast rollback** that is practised, not theoretical.
- A **release checklist** and clear ownership during and after a deploy.

**A fill-in template (use your own real incident)**
"**[Release]** went out on **[day]** and **[flow]** broke for **[who]**; we noticed through **[alert or report]** after **[time]**. I was **[role]**. First I checked **[scope and severity]** and we **[rolled back or turned off the flag]**, which restored **[flow]** by **[time]**. I told **[who]** what was happening and updated them **[how often]**. Then I reproduced it on the production build and found **[root cause]**. I fixed it with **[change]**, verified it with **[test or staging]**, and released it gradually while watching **[metric]**. In the review we agreed to **[prevention items]**, and I **[what you owned]**. What I learned is **[learning]**."

**If you do not have a dramatic incident:** use a smaller real one (a broken layout on one browser, a missed environment variable), and say honestly what you did and what you changed. A true small story is better than an invented big one.

**What to avoid**
- Debugging live while users are broken, when a rollback would have been faster.
- Blaming a colleague, the tool or the process.
- A story with no prevention or learning.
- No mention of communication.
- Inventing details you cannot back up under a follow-up question.

**Common mistakes**
- Jumping straight to the technical fix and skipping impact, rollback and communication.
- A root cause of "human error" with no system fix.
- Saying it "never happened to me".

**One-line answer:** detect and size the impact, stabilise first by rolling back or switching a flag, communicate, find the root cause on the production build, fix and verify with a gradual rollout, then a blameless review with prevention such as production-build tests, visual checks, canary releases and monitoring.`,
          ["Why roll back first instead of fixing forward?", "How did you find the root cause?", "What did you change so it could not happen again?", "How do you decide the severity of an incident?", "How do you communicate during an incident?"], ["deliver-a-frontend-feature-under-a-tight-deadline-how-to-answer", "ci-cd-pipeline-for-a-full-stack-app", "monitoring-and-logging-production-prometheus-elk", "disagreement-with-product-or-design-how-to-answer"]),
      ]),
    ],
  },
];

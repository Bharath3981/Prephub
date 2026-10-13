# PrepHub progress

The living checklist: what is **done**, what was built and then **removed to redo later**, and what is
**still to do**. Update it at the end of every step (see the `prephub-teaching-mode` skill).

Legend: ✅ done · ⏸ deferred (built or planned, to be done later) · ⬜ not started · ⚠️ known gap

Last updated: after Phase 8 (web app) (Redis caching from Step 5.1 was removed on request).

---

## 1. Build steps

### Phase 0: Foundation ✅
| Step | What | Status |
|---|---|---|
| 0.1 | Express + strict TypeScript (ES modules), layered folders with prefixed file names, validated env config, `/health` | ✅ |
| 0.2 | `AppError` classes, `asyncHandler`, request id, global error handler, graceful shutdown, `unhandledRejection` | ✅ |
| 0.3 | Zod `validate` middleware (body/params/query), typed requests, `.strict()` | ✅ |
| 0.4 | pino logging with redaction, helmet, CORS allowlist, body size limit | ✅ |
| + | Swagger UI at `/api-docs`, generated from the Zod DTOs (groups Public, Auth, Admin, System) | ✅ |

### Phase 1: Database ✅
| Step | What | Status |
|---|---|---|
| 1.1 | Prisma 6, dedicated `prephub` database, migrations, `/health/ready` (liveness vs readiness) | ✅ |
| 1.2 | Content model: Category → Section → Entry, Tag (many-to-many), related entries (self-relation) | ✅ |
| 1.3 | User, Role, Permission, Session, RefreshToken (hashed), PasswordResetToken | ✅ |
| 1.4 | Append-only `AuditLog` (DB trigger), seed: 18 permissions in code, ADMIN + EDITOR roles, first admin | ✅ |

### Phase 2: Authentication ✅
| Step | What | Status |
|---|---|---|
| 2.1 | Login: bcrypt, JWT access token + opaque refresh token in httpOnly cookies, lockout, audit | ✅ |
| 2.2 | `protect`, `authorize(permission)`, `GET /auth/me`, session check on every request | ✅ |
| 2.3 | Refresh with rotation and reuse detection, logout, list/revoke sessions | ✅ |
| 2.4 | Forgot / reset / change password, in-process job queue + email adapter (logs the email) | ✅ |

### Phase 3: Management API (admin, authenticated) ✅
| Step | What | Status |
|---|---|---|
| 3.1 | Categories CRUD, reorder, reserved slugs, safe delete (`?cascade=true`) | ✅ |
| 3.2 | Sections (nested resource), kind invariant, reorder | ✅ |
| 3.3 | Entries: Markdown (sanitized), kind registry for `meta`, tags, related, publish/unpublish, reorder, Markdown preview | ✅ |
| 3.4 | Tags: list/rename/delete/merge/prune, usage counts | ✅ |

### Phase 4: Delivery API (public, read-only) ✅
| Step | What | Status |
|---|---|---|
| 4.1 | Categories, sections, entries by slug; one visibility rule; 404 not 403; optional auth; HTTP cache headers + ETag | ✅ |
| 4.2 | `/questions` across categories, public tags, full-text search (generated `tsvector`, GIN index, ranking, snippets) | ✅ |

### Phase 5: Redis ⏸
| Step | What | Status |
|---|---|---|
| 5.1 | Redis caching of the public API (versioned keys, single-flight, graceful degradation, event bus) | ⏸ built, tested, then **removed on request**; redo later |
| 5.2 | Rate limiting (Redis-backed) for login, forgot-password, search, public API; `429` + `Retry-After` | ⬜ |
| 5.3 | Cache the `protect` session lookup (it queries the database on every authenticated request) | ⬜ |

### Phase 6: Admin features ✅
| Step | What | Status |
|---|---|---|
| 6.1 | **Users**: create staff (invite email, no admin-chosen password), list/filter, change name/role, disable/enable (ends sessions), force logout; no privilege escalation, no self-lockout, race-safe "last manager" guard (advisory lock) | ✅ |
| 6.2 | **Roles and permissions editor**: list permissions/roles, create/edit/delete custom roles; built-in roles only gain permissions; edits apply on the next request; seed no longer undoes edits | ✅ |
| 6.3 | **Audit-log viewer** with cursor (keyset) pagination and filters; **jobs/queue health** (counters, retries, dead letters) | ✅ |
| 6.4 | **Site settings**: typed registry in code, values in the database, `null` resets, public subset at `/delivery/settings` | ✅ |

### Phase 8: Next.js web app ✅
| Step | What | Status |
|---|---|---|
| 8.1 | Next.js 15 + TypeScript + Tailwind 4 setup; same-origin proxy to the API; server and browser API clients; design tokens (light/dark); demo content seed | ✅ |
| 8.2 | **Public site**: home, category, section, entry (sanitized HTML, JSON-LD, SEO metadata), questions, tags, live search; ISR + on-demand purge; real 404s; sitemap and robots; responsive | ✅ |
| 8.3 | **Auth**: login (validation, safe `?next=`), logout, forgot/reset password (also the invite link), silent token refresh, `middleware.ts` guard, account page (sessions, change password) | ✅ |
| 8.4 | **Admin console**: permission-driven menu; categories, sections, entries (Markdown editor with live preview, tags input, kind-specific fields, publish); tags (rename/merge/prune); users; roles editor; settings; audit viewer (cursor "load more"); jobs (live) | ✅ |

### Remaining phases
| Phase | What | Status |
|---|---|---|
| 7 | **Background work**: durable queue (BullMQ, then SQS), separate worker process, cron jobs (purge expired sessions/tokens, audit retention, daily digest), real email (SMTP/SES), content **imports** (Markdown/JSON) | ⬜ |
| 9 | **Automated tests** (unit for services, API integration, a few React tests) | ⬜ |
| 10 | **Docker** (API, web, worker; compose with Postgres), environment configs per environment, CI | ⬜ |
| 11 | **AWS**: SQS, S3, RDS/ElastiCache, Secrets Manager, deployment | ⬜ |
| 12 | **Performance and interview polish**: event loop demos, streams, worker threads, profiling; architecture diagram; "tell me about this project" answer | ⬜ |

---

## 2. Interview topics: coverage

Your original list, and where each one stands in the project.

| Topic | Covered so far | Still to do |
|---|---|---|
| JavaScript | ES modules, async/await, closures in examples, promises in the queue and retries | Dedicated drills (this/prototypes/event loop output questions) |
| React | components, hooks (state, effect with cleanup, memo-free design), custom hook (`useDebouncedValue`), context (auth, toasts), controlled vs uncontrolled forms (react-hook-form), error boundaries, TanStack Query (server state, invalidation, infinite query) | Component tests; Suspense/transition demos |
| Next.js | App Router, Server vs Client Components, ISR with tags and on-demand revalidation, Server Actions (and their security), `middleware.ts`, rewrites (proxy), `generateMetadata`, request memoization, `notFound()` and status codes vs streaming, dynamic routes, sitemap/robots, `server-only` | Pre-rendering with real `generateStaticParams`, image optimisation, i18n |
| Node.js | Express layering, middleware chain, streams not yet, graceful shutdown, process-level error handling | Phase 12 (streams, worker threads, clustering) |
| REST APIs | CRUD, PATCH vs PUT, status codes (200/201/304/401/403/404/409/422/429-ready), pagination, filtering, idempotency, nested resources, Swagger | Versioning discussion, cursor pagination |
| JWT | access + refresh tokens, cookies vs localStorage, rotation, reuse detection, `alg: none`, revocation via sessions | Key rotation, asymmetric signing (talking point) |
| Error handling in Node | operational vs programmer errors, global handler, async handler, error envelope | |
| Node performance | N+1 avoidance, indexes, GIN index, pagination | Phase 12 |
| Event loop and async model | in-process queue with `setImmediate` and backoff | Phase 12 (microtasks vs macrotasks demos) |
| AWS | nothing yet | Phase 11 |
| Cron and workers with SQS | in-process job queue (Strategy/Adapter), password-reset job | Phase 7 |
| Caching | HTTP caching (Cache-Control, Vary, ETag, 304) | Redis caching (built in 5.1, removed; redo) |
| Redis | nothing kept in the code right now | Phase 5 |
| Rate limits | not yet (login lockout exists) | Step 5.2 |
| Docker | not yet | Phase 10 |
| Environment configs | Zod-validated env (API), `.env.example` for both apps, `API_URL`/`SITE_URL` for the web app, secrets out of the repo | Per-environment configs, Secrets Manager |
| Also covered | RBAC with permissions and an editable role model, privilege-escalation guards, advisory locks for race conditions, cursor pagination, typed settings registry, audit log, SQL injection and XSS defences, transactions, full-text search, design patterns (Repository, Strategy, Adapter, Factory-style wiring, Chain of Responsibility) | |

---

## 3. What exists now

- **Content structure:** every topic has the same section kinds: Concepts, Interview Questions, Real-world Examples. Themed groups (Event Loop, Redis, Docker ...) are tags inside Interview Questions, not sections. Topics with only questions so far (React, Next.js, REST, JWT, Caching/Redis, AWS, Docker) show just that section until concepts and examples are added.
- **Section side panel:** entry and section pages show a server-rendered side panel listing the section's entries under group headings (`meta.group`, set in the entry editor's "Side-panel group" field; the seed uses it for Node.js concepts and for themed question groups). Sections with fewer than two entries show no panel.
- **Node.js learning path:** the Node.js Concepts section is an ordered course in 9 stages (Getting started → Modules and packages → Asynchronous Node → Core modules → Building web servers → Working with data → Production readiness → Structuring a real API → Authentication and security), 55 lessons in all (33 from the basics plus the 21 project concepts and the Streams lesson). Source: `apps/api/prisma/seed-content/node-basics.ts` (basics) and `node-concepts.ts` (project concepts, mapped to stages by `GROUPS`). Entry pages end with Previous/Next links in the same order.
- **React learning path:** React Concepts is an ordered course in 8 stages (Getting started → Building the UI → State and events → Hooks → Data, forms and errors → Structuring an app → Quality and performance → React in PrepHub), 39 lessons. Source: `apps/api/prisma/seed-content/react-basics.ts`. Other topics (Next.js, JavaScript, REST ...) still have only questions.
- **Next.js learning path:** Next.js Concepts is an ordered course in 12 stages (Getting started → Routing → Rendering → Data and caching → Mutations and APIs → Styling, assets and SEO → Configuring Next.js (next.config) → Every next.config option in simple words → Security and configuration → Production → Next.js in PrepHub → Navigation and rendering: real-time examples; the PrepHub stage opens with 4 architecture lessons: folder map, layouts and children, the three request flows, data helpers and security), 79 lessons for the App Router (Next.js 15, with a 17-lesson `next.config` stage and an 11-lesson plain-words reference of every option, taken from the official 16.x docs, with 15 vs 16 differences called out). Source: `apps/api/prisma/seed-content/next-basics.ts`.
- **JavaScript learning path:** JavaScript Concepts is an ordered course in 9 stages (Getting started → Functions and scope → Working with data → Objects and classes → Asynchronous JavaScript → Modules and tooling → JavaScript in the browser → Writing better JavaScript → JavaScript in PrepHub), 41 lessons. Source: `apps/api/prisma/seed-content/js-basics.ts`. Courses now exist for JavaScript, Node.js, React, Next.js, REST APIs and JWT & Authentication, Caching, Redis & Rate Limits, and AWS, Queues & Cron Jobs; and Docker & Environment Configs. Every topic now has a course.
- **REST APIs learning path:** REST APIs Concepts is an ordered course in 9 stages (Getting started → HTTP → Designing an API → Building a REST API → Security → Performance and reliability → Documenting and testing → Beyond REST → REST in PrepHub), 36 lessons. Source: `apps/api/prisma/seed-content/rest-basics.ts`.
- **JWT & Authentication learning path:** an ordered course in 9 stages (Getting started → Passwords and login → Sessions and cookies → JSON Web Tokens → Access and refresh tokens → Authorization → OAuth and single sign-on → Attacks and defences → Authentication in PrepHub), 38 lessons. Source: `apps/api/prisma/seed-content/auth-basics.ts`.
- **Caching, Redis & Rate Limits learning path:** an ordered course in 9 stages (Getting started → Caching on the web → Application caching patterns → Invalidation and cache problems → Redis fundamentals → Redis in practice → Rate limiting → Running it in production → Caching in PrepHub), 44 lessons. Source: `apps/api/prisma/seed-content/cache-basics.ts`. It also serves as the blueprint for the deferred Redis cache and Step 5.2 rate limiting.
- **AWS, Queues & Cron Jobs learning path:** an ordered course in 9 stages (Getting started with AWS → Identity and secrets → Compute → Storage and databases → Networking → Queues and messaging → Workers and scheduled jobs → Operating on AWS → AWS in PrepHub), 49 lessons. Source: `apps/api/prisma/seed-content/aws-basics.ts`. It is the blueprint for Phase 7 (durable queue, worker, cron) and Phase 11 (AWS).
- **Docker & Environment Configs learning path:** an ordered course in 9 stages (Getting started with containers → Images and Dockerfiles → Running containers → Docker Compose → Environment configuration → Secrets → Containers in production → Troubleshooting → Docker and config in PrepHub), 46 lessons. Source: `apps/api/prisma/seed-content/docker-basics.ts`. It is the checklist for Phase 10 (Docker).
- **Next.js interview questions:** the earlier 62 questions were removed. The section was rebuilt with 17 questions (9 on `cacheComponents` / `"use cache"` (what happens when it is true, why Suspense, `export const instant`, why `generateStaticParams`, `use cache`, `cacheLife`, debugging, `cacheLife` vs `cacheTag`, `revalidateTag` vs `updateTag` vs `cacheTag`; plus 1 on the layout `children` prop in a "Routing and layouts" group; 7 in a "Navigation and rendering" group: Link vs a, RSC/SSR/SSG/ISR/CSR/PPR, prefetching, streaming vs blocking navigation, hydration, prerendering vs dynamic rendering, and a full "server rendering, client rendering and hydration" answer with official links). Source: `apps/api/prisma/seed-content/next-questions.ts`.
- **Labs (`labs/`):** two independent, runnable apps that make the Next.js navigation and rendering concepts visible. `labs/next-lab` (port 3010, Cache Components ON): Link vs anchor, server vs client rendering and hydration, prerendering vs dynamic rendering and PPR, dynamic routes, streaming, prefetching and client cache, slow networks, partial prefetching. `labs/next-classic` (port 3011, flag OFF): SSG, SSR, ISR, `unstable_cache`, CSR. `labs/compare-ttfb.sh` compares the flag on and off. Measured results are in `labs/README.md` and in the lessons. Found while building: `dynamicParams` is not allowed with Cache Components (use `notFound()`); a `notFound()` raised in a streamed part still returns HTTP 200.
- **Study Roadmap (Next.js):** a new first section of the Next.js topic with a start-here overview and 13 category entries (68 topics in 5 phases: Foundations, Rendering and data, Build real features, Configure and ship, Next.js 16 and mastery). Each topic is a checkbox that links to the lesson or interview question teaching it; ticks are saved in the visitor's browser (`localStorage`, no learner accounts), shared by the overview and the category pages, with a progress bar and a per-category Reset. The checklist lives in the entry's `meta` (`checklist` / `checklistGroups`), parsed by `apps/web/src/lib/checklist.ts` and rendered by `components/public/study-checklist.tsx`. Source: `apps/api/prisma/seed-content/next-roadmap.ts`. Known gap: progress is per browser, not per account.
- **Side panel fix (reading pages):** after the Next.js 16 upgrade, clicking an item in a section's side panel flashed a full-page skeleton and reset the panel's scroll (measured: panel gone at 27 ms, back at 356 ms with scrollTop 0 instead of 3680). Cause: the panel was drawn inside each page, which was wrapped in a page-level Suspense. Fix: the panel moved into `app/(public)/[category]/[section]/layout.tsx` (stays mounted) with a client `section-nav.tsx` (current entry via `useSelectedLayoutSegment`, spinner via `useLinkStatus`, mobile menu closes after a pick); the entry and list pages block instead of showing a skeleton. After: no skeleton, same panel element, scrollTop unchanged, new page in 46 to 66 ms; direct loads scroll the panel to the current entry. Lesson: `prephub-section-layout-side-panel`.
- **Next.js curriculum:** `docs/NEXTJS-CURRICULUM.md` lists 93 lessons built from the docs in `node_modules/next/dist/docs` (12 modules; 27 covered by the course, 19 partly, 47 new), each with a practical exercise and its doc source. Learning flow: one lesson at a time, the learner says "next" to move on; tick the Done column as lessons finish. The same 93 lessons are on the site as the Next.js **Learning Path** section (an overview plus 12 module entries, each lesson a checkbox with a status badge, a practice note, a link to the matching course lesson and official nextjs.org links; ticks saved in the browser). Source: `apps/api/prisma/seed-content/next-learning-path.ts`; all 161 official docs URLs were checked (HTTP 200).
- **Job gap list:** `docs/JOB-GAPS.md` keeps the skills gaps found by comparing real job descriptions (first: Virtusa Next.js/React, 6+ yrs) with the resume, with a Done column to tick. Top gaps: testing (Vitest, RTL, Playwright), TanStack Query/Redux on the resume, Vercel deploy, GitHub Actions.
- **Error handling:** `app/(public)/error.tsx` now uses `retry()` (Next.js 16, re-fetch and re-render) and logs in `useEffect`; new `app/global-error.tsx` (own html/body, inline styles) for root-layout errors. Tested with the API address pointed at nothing: the error UI showed with header/footer intact, and Try again recovered in the same document. `global-error` is type- and build-checked only (not triggered). Admin has no `error.tsx` yet.
- **Full stack interview plan:** `docs/INTERVIEW-PLAN.md`, an 11-week plan (JavaScript, React, Next.js deep; TypeScript, Node.js, API design, JWT, PostgreSQL, Prisma, AWS, AI high level) with checklists, weekly rhythm, mocks, STAR stories and a progress log. Companion to `docs/JOB-GAPS.md` and `docs/NEXTJS-INTERVIEW-LIST.md`.
- **Memory-leak case study:** `docs/NEXTJS-MEMORY-LEAK-CASE.md`. Reproduced the Next.js 16.3.0 to 16.3.4 `use cache` leak in an isolated app (about 2.4 MB retained per request on 16.3.4, flat on 16.3.5 and 16.4.0); the fix is in 16.3.5. PrepHub (16.3.8) is not affected.
- **Next.js Issues section:** new section `nextjs-issues` (kind EXAMPLE, so it stays separate from Interview Questions) in `apps/api/prisma/seed-content/next-issues.ts`. One trivia-style entry per real Next.js bug, generated by the `issue({...})` helper so every entry has the same "At a glance" table (affected versions, fixed in, status, conditions, symptom, root cause, the fix, workaround, how to confirm), details, trivia Q&A and sources. First entry: memory growth with `cacheComponents` (16.3.0 to 16.3.4, fixed in 16.3.5). To add an issue: add one `issue({...})` call and run `yarn db:seed:demo` then `yarn db:export`.
- **Caching internals:** new question `how-caching-works-internally-nextjs-16` (group 1): the stores (in-memory LRU cache handler, prerendered shell, browser stale window, React.cache), cache keys, cacheLife presets and prerender thresholds, tags and the tags manifest, request lifecycle, multi-instance behaviour, memory and debugging. Written from the installed 16.3.8 docs and the default cache handler source.
- **ISR deep dive:** new question `isr-incremental-static-regeneration-nextjs-16` (classic ISR vs ISR with Cache Components: App Shell for unlisted params, background upgrade, partialPrefetching, per-instance caches). Written from the official ISR guides in the installed 16.3.8 docs.
- **Hydration debugging + demo:** new Examples demo `/examples/nextjs/hydration-mismatch` (Intermediate): three panels, each in its own Suspense boundary: A breaks hydration (production console shows `Minified React error #418`, text re-rendered on the client), B fixes it with `useEffect`, C hides the warning with `suppressHydrationWarning` and keeps the server text on screen. Measured in a production build. The hydration question gained a seven-step "How to debug" section.
- **Server/Client children demo:** new Examples demo `/examples/nextjs/server-client-children` (Intermediate), linked to the children-pattern question. Panel A: a Server Component passed as `children` of a Client Modal (token stays the same across opens, so it never re-ran); panel B: a component imported by a Client Component (browser render count grows each open, so it is client code). Measured in a production build; a reload gives a new server token.
- **PDF question import (68 of 83):** from a LinkedIn PDF of 83 questions (used as a topic list; every answer rewritten, tested and in the house format: two-sentence interview answer, then the deep dive). New topics: **TypeScript (9)**, **Databases (7)**, **Project and Scenario Questions (6)**, **Coding Round and Machine Coding (8)**. Replaced the earlier question sets of **React (18)**, **JavaScript (10)** and **Node.js (6)** (128 removed, archived in `apps/api/prisma/archive/removed-questions-2026-10.json`). Added deep entries to JWT (2), REST (1), Docker/Git/CI-CD (3), AWS (1) and Redis (1). Left out on request: Python and AI, HR, cheat sheets and tips. How it was verified: JavaScript and Node code run, TypeScript compiled in strict mode, SQL executed on PostgreSQL (temp tables and a dropped scratch schema), Redis tested in a throwaway container, git and the Dockerfile and compose file validated, a GitHub Actions workflow parsed. Mechanics: `seed-content/interview.ts` (the `iq` helper), one seed file per topic, and `seed-content/retired.ts` (the seed only upserts, so retired slugs are deleted explicitly; stale tags are removed with them). Plan and mapping: `docs/PDF-QUESTIONS-PLAN.md`.
- **React examples (first React demos):** `/examples/react` with **Autocomplete with debounce** (counters and switches show debounce, request cancellation and the stale-response race; keyboard and ARIA combobox) and **Infinite scroll** (IntersectionObserver, duplicate-request guard, error and retry). Both measured in a production build; they are linked from the matching Coding Round questions.
- **Revalidation demo:** `/examples/nextjs/revalidation` (Intermediate): a price cached with `"use cache"` + tag `menu` and shown on two sibling pages (shop and dashboard) next to the live in-memory "database"; six buttons: change without invalidating (fresh after the 20 s cacheLife window), `updateTag` (fresh at once), `revalidateTag(...,"max")` (old once, then new), `revalidateTag(...,{expire:0})` (fresh at once), `revalidatePath(shop)` (expires only for readers of the shop path: pressed from the dashboard it stays stale until the shop reads), and reset. Measured in a production build. Finding: `revalidatePath` is matched against the reader's implicit path tags (and path prefixes), so keep the pages as siblings and prefer tags.
- **Interview question format:** every Next.js interview question on the site (19 so far, `next-questions.ts`) now starts with a two-sentence **Interview answer** and then a **Detailed explanation**. Keep this format for every new question.
- **Next.js interview checklist:** `docs/NEXTJS-INTERVIEW-LIST.md` lists the important Next.js interview questions in 12 groups (from 2026 interview guides plus our project), as a checklist to tick off while learning.
- **LinkedIn interview reports:** `docs/LINKEDIN-INTERVIEW-REPORTS.md` logs real interview feedback posts (Report 1: Synechron Frontend/React), maps every question to a PrepHub slug and records the gaps that were filled (useFetch live coding, Jest and React Testing Library, finding re-renders, hooks in real projects, self-rating answers, AI tools). Review them one by one.
- **JavaScript interview checklist:** `docs/JS-SENIOR-INTERVIEW-LIST.md` lists 65 senior front-end JavaScript questions in 10 groups (language core, async and runtime, patterns, data, modules, browser, memory and performance, live coding, predict the output, discussion) with a Done column and an On site / To add status (10 on site, 55 to add).
- **Playground (separate app, `apps/playground`):** a standalone Vite + TypeScript app (own `package.json` and `yarn.lock`, port 5173), not part of Next.js. Code on the left in **CodeMirror 6** (JavaScript/JSX/TypeScript highlighting, autocomplete, bracket matching, dark theme follows the OS), console on the right is **Eruda** (a DevTools-style console, `inline` mode in its own mount element: expandable objects, Map/Set, `console.table`, groups, filters; REPL and page-log capture switched off). The code runs in a plain Web Worker (`src/worker.ts`): a clean JavaScript environment with no page, framework or PrepHub code. Each `console.*` call goes to the worker's native console (so the real DevTools shows it) and to the page as structured-clone values (functions become `ƒ name()`, Errors become their stack text), which are logged into Eruda; top-level await, timers and promises are awaited; killed after 5 s so `while(true)` cannot hang the page; `fetch`/XHR/WebSocket are disabled. Six starter programs, `?preset=<id>` in the URL, code kept in localStorage. Run: `yarn playground:dev`. The PrepHub site redirects `/playground` to it (`PLAYGROUND_URL`, default `http://localhost:5173`). An earlier version inside Next.js was removed. Next: React mode (sandboxed iframe + JSX compiler, preview panel), TypeScript, then decide on Node.js and Next.js; make lesson code blocks open the playground. ESLint fails to start in `apps/web` for every file (circular config error), unrelated.
- **Playground debugging:** the program is evaluated with `//# sourceURL=main.js` (wrapper opens on the user's first line, so line numbers match the editor), so the real browser DevTools lists it under Sources for the worker thread: breakpoints, stepping, call stack and scope work there. A **Debug** button adds `debugger;` as the first statement (pauses on line 1 when DevTools is open). Error stacks in the console show `main.js:line:col`. Eruda's own Sources tab is not used (it only shows the playground page's files); an in-page stepping debugger is not possible without writing a JS interpreter.
- **Execution context / lexical environment / scope chain:** new JavaScript interview question `execution-context-lexical-environment-scope-chain` (house format: interview answer, definitions table, how they fit, scope chain, lexical vs dynamic, creation phase and hoisting, link to closures, PrepHub `authorize()` example, mistakes, follow-ups). Five runnable examples in the playground (group "Scope") and on `/examples/javascript/scope`. Checklist item #3 is now On site. Still to add after the learner explains it in their own words: the "In my own words" paragraph.
- **LinkedIn report 2 (Flipkart frontend):** logged in `docs/LINKEDIN-INTERVIEW-REPORTS.md` as Report 2 (status `mapped`): 9 questions across 3 rounds; covered: `Array.prototype.flat` with depth, React hydration; gaps: vanilla-JS shopping cart, `useMemo`/`useCallback` polyfills, reverse a linked list, and four behavioural questions (production bug, rewrite vs refactor, disagreement with manager, why this company).
- **JavaScript Web APIs:** new question `javascript-web-apis` (group 3, Async JavaScript): language vs Web API table, the eight groups of Web APIs, how a Web API call returns through the event loop, PrepHub uses (fetch proxy, localStorage, IntersectionObserver, AbortController, setTimeout), mistakes, follow-ups.
- **Event loop examples:** the existing question `explain-the-event-loop` gained a "Try it live" pointer to five real-work examples (request order, long task blocking timers, chunking, await splitting a function, async forEach bug) in the playground (group "Event loop") and on `/examples/javascript/event-loop`.
- **Property descriptors, freeze, seal, defineProperty:** new JavaScript interview question `property-descriptors-freeze-seal-defineproperty` (descriptor attributes, defaults, hiding fields, accessors, preventExtensions vs seal vs freeze table, strict mode, where it is used, PrepHub `as const` vs `Object.freeze`, mistakes, 7 follow-ups). Six real-world examples (hidden settings, hiding a hash from JSON, validated cart item, freeze vs seal on config, deepFreeze, immutable state) in the playground (group "Descriptors") and on `/examples/javascript/descriptors`. The playground worker now keeps a leading `"use strict"` first in Debug mode (the `debugger;` statement goes after it). Checklist #9 is On site.
- **Prototypal inheritance:** new JavaScript interview question `prototypal-inheritance-in-javascript` (classical vs prototypal table, four ways to implement it, overriding and calling the parent, what class adds, composition vs inheritance, PrepHub `AppError` hierarchy vs composed `authorize`, mistakes, 7 follow-ups). Five real-world examples (payment methods, notification channels, request-context delegation, composed exporters, classic mistakes) in the playground (group "Inheritance") and on `/examples/javascript/inheritance`.
- **Prototypes and the prototype chain:** new JavaScript interview question `prototypes-and-the-prototype-chain` (what, why, lookup vs write, prototype vs __proto__, `new` step by step, inheritance, class as syntax, built-ins, checking and listing table, applications, PrepHub `AppError` hierarchy, mistakes, 7 follow-ups). Eight real-world runnable examples (default settings, API client, custom error hierarchy, repositories with class, `{}` dictionary bug, shared-state pitfall, event mixin) in the playground (group "Prototypes") and on `/examples/javascript/prototypes`; no toy Animal/Dog examples. Checklist items #7 and #8 are On site.
- **Closure examples in PrepHub + playground:** the playground's Example menu has a "Closures" group of 9 programs (private state, factory, counter, once/memoize, loop pitfall, setTimeout loop, stale closure, memory, debounce; ids `closure`, `closure-*`). PrepHub has `/examples/javascript/closures`: each example shows its code, the output it prints and an **Open in playground** button (`/playground?preset=<id>`, redirected to the playground app with the query kept, opens in a new tab). The code and expected output live in `apps/web/src/lib/js-examples.ts` (generated by running the presets; the apps share no code, so keep the ids in sync with `apps/playground/src/presets.ts`). The code on each card is shown in a read-only **CodeMirror** editor (`components/ui/code-view.tsx`: JavaScript highlighting, line numbers, selectable, follows the site light/dark theme via `<html data-theme>`; a plain `<pre>` is rendered by the server until the editor mounts). Reuse `<CodeView code=... />` wherever code should look like the playground editor.
- **Curriculum lesson 2 (project structure) is on the site:** the lesson "Creating a project and its structure" now holds the full content (folders and files, URLs, colocation, private folders, route groups, the `src` and `public` folders, practice, official links) and a new separate lesson "Special files in the App Router" explains page, layout, template, loading, error, global-error, not-found, route, default, the metadata and top-level special files, how they nest, and where errors go. Curriculum lessons 2 and 10 are now marked covered (29 covered, 17 partly, 47 new).
- **Real-time Examples (Next.js section, kind EXAMPLE):** a new section for small runnable demos. First entry: "Layout vs template: see what is kept and what is recreated" (a counter in a layout and two template levels). Built and measured in `labs/next-lab` and `labs/next-classic` (`/11-layout-vs-template`): the layout is never recreated; a template is recreated when the segment below it changes; a deeper navigation does not recreate a higher template; with Cache Components on, going back restores a template's old state (React Activity, up to 3 routes), with it off the state resets. Source: `apps/api/prisma/seed-content/next-examples.ts`. The special-files lesson links to it.
- **Examples area (`/examples`) in the web app:** runnable demo pages defined in code (not the database). Foundation: `src/lib/examples.ts` (the demo list), `components/examples/*` (side navigation, demo header with numbered steps, real-source viewer), `lib/example-source.ts`, routes under `app/(public)/examples/`, an "Examples" link in the site header, `noindex` and not in the sitemap for now, and `examples` added to the API's reserved slugs. Demos: **Next.js / Layout vs template** (`/examples/nextjs/layout-vs-template`): the simple version, one counter + two tabs (Tab A/B are real routes) in Version 1 (layout) and Version 2 (template); measured: layout keeps count and instance across tabs; template resets on the first visit to a tab and restores the old count and original instance when you return (Cache Components on). **Next.js / Parallel routes** (`/examples/nextjs/parallel-routes`, Intermediate): a layout with `children` + `@team` + `@analytics` slots; each area shows which file rendered it (page.tsx green, default.tsx yellow), slots load independently (0.5 s and 2.5 s delays through `connection()` + Suspense), soft Link navigation keeps `@analytics`, a hard load of `/settings` renders `@analytics/default.tsx` (measured). The earlier 3-probe demo is kept as **Nested templates** (`/examples/nextjs/nested-templates`, level Advanced): the same behaviour as the lab was measured inside the app (layout never recreated; template level 1 reset on one/two/nested-a; kept its count when only level 2's page changed; level 2 restored its count on going back, with Cache Components on). Phone menu, header link, side-navigation highlight and the link from the written example were checked in the browser. React and Node.js are listed as "soon". Next: link lessons to demos (`meta.demo`), port Link vs anchor, hydration and streaming demos.
- **React interview questions:** 56 questions in 8 stages (Fundamentals → Components and rendering → Hooks → State and data → Performance → Advanced React → Quality, testing and TypeScript → Scenarios and coding), React 19 aware, many with follow-ups. Source: `apps/api/prisma/seed-content/react-questions.ts` (replaces the earlier 9 React questions, same addresses). JavaScript, REST and the other topics still have their original shorter question sets.
- **Node.js interview questions:** 61 questions in 9 stages (Fundamentals → Async and the event loop → Core modules → Express and APIs → Errors and reliability → Performance and scaling → Data, security and configuration → Testing and deployment → Scenarios and coding), many with follow-ups. Source: `apps/api/prisma/seed-content/node-questions.ts` (replaces the earlier 17 Node.js questions, same addresses).
- **Content snapshot:** `yarn db:export` writes the database content (categories, sections, entries with tags and related links, tags, site settings) to `apps/api/prisma/data/*.json`; `yarn db:import` loads it into a new database together with the essentials (permissions, built-in roles, first admin) so migrate + import is all a new database needs; `yarn db:deploy` also creates the database if it is missing, and `yarn db:setup` runs both (`--prune` removes content not in the files). Users, sessions, tokens and the audit log are never exported. Round trip verified: import into a clean schema, export again, byte-identical files.
- **Sample content:** `yarn --cwd apps/api db:seed:demo` loads 9 categories, 21 sections, ~97 entries (mostly interview questions) covering every topic on the interview list. The content lives in `apps/api/prisma/seed-content/` (`frontend.ts`, `backend.ts`, `infra.ts`) and is safe to re-run.

- **API:** 67 endpoints in `apps/api` (and a web app with 22 routes in `apps/web`): system (2), auth (9), management (47: categories 6, sections 6, entries 8, Markdown preview 1, tags 7, users 7, roles/permissions 6, audit 3, jobs 1, settings 2), delivery (9), plus the Swagger UI and `/api-docs.json`. See [API.md](API.md) for the full plan and what is built.
- **Database:** 6 migrations, 12 models plus 3 join tables; a generated search column with a GIN index.
- **Roles:** `ADMIN` (all 18 permissions) and `EDITOR` (10) are built in; admins can create more from the console. Guests read the public API.
- **Docs:** [DESIGN.md](DESIGN.md) (design), [API.md](API.md) (endpoint plan), [interview-questions.md](interview-questions.md) (one section per step, with model answers).
- **Skills:** `prephub-teaching-mode`, `prephub-api-module`, `prephub-dto` in `.claude/skills/`.

---

## 4. Known gaps and decisions

- ⚠️ **No automated tests in the repo.** Every step was verified with throwaway scripts and the browser pane; none are saved. Phase 9.
- ⚠️ **Web gaps:** an entry's *related entries* can be shown but not edited in the admin UI (the API supports it; it needs an entry picker); entry reordering only works on a single, unfiltered page; public pages show the guest view even when logged in (they are cached and shared).
- ⚠️ **Table sorting** (click a column header: ascending, descending, off) sorts the rows that are loaded, so on a paged table (tags, users, entries) it sorts the current page only; the move up/down icons are disabled while a sort is active.
- ⚠️ **Entry page is rendered per request** (not cached as HTML) because it shows an edit icon to signed-in editors; the API data underneath is still cached. Category and section pages have no edit icon yet.
- ⚠️ **Web build** warns about two lockfiles (`apps/api` and `apps/web` are independent by design); set `outputFileTracingRoot` if it bothers you.
- ⚠️ **Category visibility `ROLES` is not supported** (it needs a list of allowed roles per category); it behaves as hidden. The role model now exists (Phase 6), so it can be built.
- ⚠️ **In-process queue** loses jobs if the process dies, its job counters reset on restart, and the email adapter only logs. Phase 7.
- ⚠️ **No rate limiting yet**: login lockout exists, but search and the public API are open.
- ⚠️ **`protect` hits the database on every authenticated request** (that is what makes revocation immediate). Step 5.3.
- ⚠️ **Reset links appear in the server log** in development (the log email provider); it is refused in production.
- 🕓 **Idea:** users cannot be deleted (only disabled), so the audit history always points at a real account. Add an erase-personal-data flow only if needed.
- 🕓 **Open question:** `AuditLog.actorId` has no foreign key (history survives user deletion). A foreign key with `Cascade` was suggested earlier and dropped; it would conflict with the append-only trigger.
- 🕓 **Ideas not planned yet:** entry revision history, moving an entry between sections, old-slug redirects, soft delete, learner accounts (progress, bookmarks, notes, quizzes).
- **Local setup:** Postgres runs in the `tbn-postgres-1` container (port 5432) and Redis in `ecom-redis` (6379, shared with an old project; use the `prephub:` prefix). The API runs on 5001 (5000 is taken by macOS AirPlay).
- **Workflow:** commits are made by the owner (not by Claude) from step 2.1 on.

---

## 5. How to keep this file current

At the end of each step:
1. Move the step's row to ✅ (or ⏸ if removed or deferred), with a one-line description.
2. Update the **Interview topics** table.
3. Add new gaps or decisions to section 4, and remove ones that were fixed.
4. Update `API.md` for new endpoints and `interview-questions.md` for the step's questions.

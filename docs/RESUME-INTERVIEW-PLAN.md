# Interview plan built from the current resume (Next.js Developer, 12+ years)

Source: `Bharath_Baisetty_Resume_NextJS_Developer` (read 2026-10-27). This plan does not repeat the topic schedule in
[INTERVIEW-PLAN.md](INTERVIEW-PLAN.md); it answers a different question: **what will an interviewer ask because of what the resume says**, and what to fix
or prepare first. Question lists: [REACT](REACT-INTERVIEW-QUESTIONS.md), [JavaScript](JS-INTERVIEW-QUESTIONS.md), [Node](NODE-INTERVIEW-QUESTIONS.md),
[reports](LINKEDIN-INTERVIEW-REPORTS.md).

## 1. Fix these on the resume first (interviewers will notice)

| Issue | Why it matters | Fix |
|---|---|---|
| Node.js is **3 years** under Core Expertise but **2 years** in the summary | One number must be true; a mismatch invites "which is it?" | Pick one and use it everywhere |
| AI-driven development is **2 years** in Core Expertise but **1 year** in the summary | Same | Pick one |
| Next.js **5 years** and React **7 years**, but full-stack work started in 2023 and Oracle JET ran until 2023 | They will ask where the Next.js and React years happened | Prepare the timeline: which project, which version, what you built (side projects, Oracle work, IBM) |
| "Days to minutes" and "70% faster" with AI | A claim with a number gets probed: how measured, what was reviewed by hand | Prepare the measurement story (see section 3, AI) |
| Prometheus, JAWS, Figma, JIRA appear only as tool names | A tool with no story reads as padding | Have one sentence for each, or remove it |
| IBM section has three generic bullets | The weakest section; they will ask for specifics | Add one concrete feature, one number, one problem you solved |

## 2. The profile they will build from the resume

A senior full-stack developer (Next.js, React, Node, PostgreSQL, Prisma, AWS) with an OTT/streaming back end (JWPlayer, SQS, cron, CDN) and an
unusual 7-year Oracle JET and accessibility background. Expect a **deep round** on Next.js, React and JavaScript, a **design round** on the OTT
pipeline, and a **behavioural round** on moving from UI developer to full stack and on AI-assisted delivery.

## 3. What each resume claim will trigger

Preparation level: **A** = expect a probe of 30 minutes or more, **B** = 10 to 20 minutes, **C** = a few questions.

### Next.js (5 years) and React (7 years): level A

- Rendering: SSR vs SSG vs ISR vs CSR, App Router vs Pages Router, Server vs Client Components, caching layers, `revalidate`, streaming, hydration
  (site: `rsc-ssr-ssg-isr-csr-ppr-explained`, `hydration-what-it-is-and-why-it-matters`, `layout-vs-template-nextjs`).
- React: reconciliation, re-renders and how to stop them (**React #1, #19, #20, #71**), Context vs Zustand vs Redux vs React Query (**#17**), effects (**#5, #6**), API calls and
  race conditions (**#23**), structuring a large codebase (**#42**), forms (**#54, #69, #70**).
- "You use **Zustand**": why not Redux or Context, how selectors avoid re-renders, persist, how you test it.
- "**MUI and DaisyUI** together": why two UI libraries, theming, bundle size, accessibility of each.
- Machine coding they might set: debounced search, infinite scroll, timer, toast, OTP, product cart (**React #46 to #52, #75**).

### JavaScript: level A (asked in every frontend round)

- The most asked first: closures and memory leaks (**JS #1, #5**), the event loop (**#4, #6**), event delegation (**#8**), debounce with cancel (**#35**),
  flatten (**#3**), `async` vs `defer` (**#95**), the critical rendering path (**#70**).

### Node.js, PostgreSQL, Prisma: level B

- Race conditions, e.g. two requests for the same asset or stock (**Node #3**; the working example is `apps/ReactExamples` PlaceOrder and its API).
- Prisma: migrations, `include` vs `select`, N+1, transactions, connection pooling (**Node #43**), raw SQL for hot queries ("optimized SQL queries" is on the resume).
- Express structure, error handling, auth and refresh tokens (**Node #5, #12, #44**).
- Resume says "LLM-generated optimized SQL": expect "show me how you verified the plan" (`EXPLAIN`, indexes).

### OTT platform, JWPlayer, SQS, cron: level A for the design round

This is the most distinctive part of the resume, so they will go deep. Prepare to draw it:

1. Ingestion: upload to S3, a message on SQS, a worker, JWPlayer asset creation, status tracking.
2. **Webhooks:** verifying the signature, idempotency (the same event twice), out-of-order events, retries, a dead-letter queue (**Node #17, #41, #42**).
3. Cron jobs: overlapping runs, locking so two instances do not run the same job, missed runs.
4. "**CDNType and HostingType logic**": be ready to explain the model and why it is a strategy (a type decides which delivery path is used), and how you add a third type.
5. Multi-CDN: failover, cache keys, invalidation, signed URLs.
6. Failure stories: payment-style problems map to the saga and the outbox (**Node #23, #24**), a circuit breaker for a failing vendor (**#21**).
7. Draw it in 5 minutes with: components, data flow, failure points, how you would scale to 10x.

### AWS (S3, ECS, ECR, SQS, CodeBuild, CodePipeline), Docker, CI/CD: level B

- ECS (Fargate vs EC2), ECR image flow, task roles, secrets, health checks, zero-downtime deploys (**Node #47**).
- A pipeline from commit to production: build, test, image, deploy, rollback.
- SQS: standard vs FIFO, visibility timeout, at-least-once delivery, dead-letter queues.
- Only 1 year of AWS: be honest about the depth and strong on the services you used.

### AI-driven development: level B (a likely differentiator)

- "How do you use AI agents day to day?" Have a concrete workflow: what you ask, what you review, what you never delegate (auth, money, migrations).
- "70% faster" and "days to minutes": how you measured, one before/after example, what went wrong (a wrong query, an invented API) and how you caught it.
- Quality: tests written with AI, reviews, security of generated code, secrets in prompts, licensing.
- Site: `using-github-copilot-and-ai-coding-tools-in-real-work`.

### Oracle JET, accessibility, AngularJS: level B/C

- Accessibility: roles and ARIA, focus order, keyboard navigation, screen-reader testing with JAWS, WCAG levels (**React #44**; site `accessibility-wcag-compliance-react-frontend`).
- Why you left Oracle JET for React/Next.js and what transferred (components, state, performance).
- AngularJS (2014 to 2016) is old: one sentence and move on unless asked; Angular questions are in Report 3.

### Behavioural: level A (it decides senior offers)

Prepare one STAR story each, with numbers: the OTT platform you designed; a production issue; a disagreement with design or product; mentoring;
a decision you regretted; moving from UI to full stack; delivering under a deadline; handling last-minute changes. The full list of behavioural prompts is in
`INTERVIEW-PLAN.md` section 6 and Reports 11, 13, 20, 21, 22 and 26.

## 4. A 14-day sprint (4 hours a day: learn 1.5, practise 1.5, speak 0.5, revise 0.5)

| Day | Focus | Output |
|---|---|---|
| 1 | Resume fixes (section 1); the career timeline; the 2-minute "tell me about yourself" | Updated resume and a spoken pitch |
| 2 | JavaScript: closures and memory leaks, event loop and output order (**JS #1, #4, #5, #6**) | Answer each out loud in 2 sentences |
| 3 | JavaScript: event delegation, debounce with cancel, flatten, `async` vs `defer`, critical rendering path (**JS #8, #35, #3, #95, #70**) | Write `debounce` and `flatten` from memory |
| 4 | React: reconciliation, re-renders, Context re-renders, memo/useCallback (**React #1, #19, #71, #11**) | The "find unnecessary re-renders" answer |
| 5 | React: effects, data fetching and race conditions, forms (**#5, #6, #23, #54, #70**) | A fetch hook with abort |
| 6 | React machine coding: autocomplete, infinite scroll, cart with coupon (**#46, #47, #75**) | Build one in 30 minutes |
| 7 | Next.js: rendering modes, caching, Server vs Client Components, revalidation | One diagram: which page uses which mode |
| 8 | Zustand, MUI/DaisyUI, accessibility, performance metrics (**React #44, #40**) | A 5-minute talk on your UI stack |
| 9 | Node: race conditions, Prisma, PostgreSQL, auth and refresh tokens (**Node #3, #43, #44**) | Explain the last-seat booking with three fixes |
| 10 | OTT design: ingestion, webhooks, SQS, cron (**Node #17, #41, #42, #23, #24, #21**) | Draw the pipeline and its failure points |
| 11 | AWS, Docker, CI/CD: ECS, ECR, SQS, pipelines, zero-downtime (**Node #47**) | The commit-to-production walkthrough |
| 12 | AI-driven development: workflow, measurement, risks | Two stories with numbers |
| 13 | Behavioural: eight STAR stories out loud | Recorded answers, trimmed to 2 minutes |
| 14 | Full 90-minute mock: 30 JS/React/Next.js, 30 design, 30 behavioural | A list of weak spots to revise |

If you have less than two weeks, keep days 1, 2 to 5, 10, 12 and 13, and add the others by level: A before B before C.

## 5. Checklist

- [ ] Resume numbers made consistent (Node, AI, Next.js and React timeline)
- [ ] The IBM section has one concrete story
- [ ] The OTT pipeline drawn from memory in 5 minutes, with webhook idempotency and a dead-letter queue
- [ ] The AI workflow answer, with a measured example and a mistake caught
- [ ] Eight STAR stories written down
- [ ] Top-10 JavaScript and top-10 React questions answered out loud in two sentences each
- [ ] One full mock completed and the weak spots logged

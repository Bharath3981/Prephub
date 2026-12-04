# Job description gap list

What to learn or add to the resume, compared with real job descriptions. Tick items off as they become true
(built in PrepHub and answerable in an interview). Only claim on the resume what you can explain.

## Virtusa: Next.js / React developer (6+ years), checked 2026-10-08

Resume baseline: Next.js 3 yrs, React 5, Node.js 2, AWS 1, AI-driven development 1, Oracle JET 7; 12+ years total.
Already covered: Next.js, React, Node.js, REST, Zustand, PostgreSQL + Prisma, AWS (S3, ECS, SQS, CodePipeline), Docker,
CI/CD (generic), reusable components, AI-assisted development.

Watch-out: the JD says "deep expertise" in Next.js; the resume shows 3 years, so expect depth questions.

| # | Done | JD item | State now | What to do |
|---|---|---|---|---|
| 1 | [ ] | Next.js depth: Server Components, Route Handlers, middleware (proxy), SSR/SSG/ISR/streaming/caching | Resume says only "Next.js" | Finish the curriculum (lesson 3 onward), then add the terms to the resume |
| 2 | [ ] | Testing: Jest/Vitest, React Testing Library, Playwright/Cypress | Not on resume, not in PrepHub | Add Vitest + RTL tests and one Playwright E2E to PrepHub (biggest gap) |
| 3 | [ ] | State management: TanStack Query, Redux Toolkit, Context | Only Zustand listed | Add TanStack Query (already in PrepHub admin) to the resume; small Redux Toolkit practice project |
| 4 | [ ] | Authentication and secure sessions | Not on resume | List PrepHub's JWT in httpOnly cookies, refresh rotation, RBAC |
| 5 | [ ] | React depth: Suspense, performance (memo, transitions, profiling) | Not stated | Revise; prepare examples |
| 6 | [ ] | Deployment: Vercel, S3/CloudFront, containers | AWS and Docker only | Deploy PrepHub web to Vercel; learn CloudFront caching |
| 7 | [ ] | GitHub Actions / Azure DevOps | "CI/CD pipelines" only | Name the tool used; add a GitHub Actions workflow (typecheck, test, build) |
| 8 | [ ] | Component library design | Not stated | Present PrepHub `components/ui` + Tailwind tokens; Storybook basics |
| 9 | [ ] | Database fundamentals and performance | Prisma and SQL only | Indexes, N+1, query plans; use the GIN tsvector search as the example |
| 10 | [ ] | Other backends: .NET, Supabase, serverless | Absent | Know Supabase and AWS Lambda and how Next.js calls them; do not claim .NET |
| 11 | [ ] | Soft skills: architecture decisions, mentoring, stakeholders | Absent | Add real leadership/mentoring bullets |

Suggested order: curriculum (1, 5, part of 4) -> tests + GitHub Actions in PrepHub (2, 7) -> Vercel deploy (6) -> resume
update (3, 4, 2, 6, 11).

Details form answer: Exp 12+ years total; Next.js 3, React 5, Node.js 2.

## Backend and system design topics to learn (added 2026-11-25)

Not tied to one job description: these come up in almost every senior interview and in every system design round.
Tick an item when you can explain it out loud with an example from your own work.

| # | Done | Topic | State now | What to do |
|---|---|---|---|---|
| 12 | [ ] | **Database design:** normalisation (1NF to 3NF), keys and relationships, indexes, transactions, multi-tenant schemas (a tenant id on every row, or a schema per tenant), migrations without downtime (expand and contract), when to denormalise | ShopHub phases 7 and 8 exist as plans only | Do ShopHub phase 7 (ER diagram, fix the flaws, history table) and phase 8; prepare to explain the data model of Media Backstage with its tenant column [FILL IN: the real tables, see WORK-CONTEXT.txt] |
| 13 | [ ] | **Caching:** layers (browser, CDN, app, Redis, database), patterns (cache-aside, write-through, write-behind, refresh-ahead), TTL and eviction (LRU), invalidation, stampede (single flight, a lock, stale-while-revalidate, TTL jitter), consistency | HTTP caching is built. Redis caching (step 5.1) was built, then removed on request | Redo step 5.1 with a stampede test; write a five-line answer for each pattern; learn the Next.js caching layers (curriculum lesson list) |
| 14 | [ ] | **Load balancing:** layer 4 vs layer 7, algorithms (round robin, least connections, IP hash, weighted), health checks, sticky sessions and why to avoid them, TLS termination, ALB vs NLB on AWS, stateless services, connection draining, how it differs from an API gateway | One unchecked line in INTERVIEW-PLAN.md ("load balancers"); nothing built | Run two PrepHub API instances behind nginx (no Docker needed) and watch requests alternate; then read the AWS ALB docs and compare ALB with API Gateway |
| 15 | [ ] | **API Gateway (AWS):** what it is (the managed front door of an API), HTTP API vs REST API vs WebSocket API, routes and integrations (Lambda proxy, an HTTP backend, AWS services, a VPC link to ECS or an ALB), stages, authorizers (IAM, Cognito, Lambda, JWT), throttling, usage plans and API keys, CORS, custom domains, CloudWatch logs, the default 29-second timeout | No AWS account yet. AWS on the resume is S3, ECS, ECR, SQS and CodePipeline | Create a free AWS account (a card is needed; turn on MFA for the root user and set a budget alert). One week of labs: a Lambda behind an HTTP API, a JWT authorizer, a route to an HTTP backend, a usage plan with an API key and a 429, then CORS, logs and a custom domain. Delete everything after each lab. Without an account: practise with SAM CLI (`sam local start-api`) or LocalStack |

Questions to be able to answer out loud:

- **Database design:** design the tables for a given product; 3NF vs denormalising; how to add a NOT NULL column to a table
  with 50 million rows; multi-tenant: a shared table with a tenant id, a schema per tenant, or a database per tenant.
- **Caching:** cache-aside vs write-through; how you invalidate; what a cache stampede is and four ways to stop it; what you
  do when Redis is down (fail open or closed, and how you protect the database).
- **Load balancing:** layer 4 vs layer 7; why services behind a load balancer should be stateless (session data lives in the
  database or Redis, not in one instance's memory); how a health check removes a bad instance; where sticky sessions are still needed.
- **API Gateway:** REST API vs HTTP API and when to pick each; the authorizer types; how you protect an API from abuse
  (throttling, usage plans, WAF, an authorizer); what you do when a backend takes longer than 29 seconds (answer 202 and
  process it through a queue, the same pattern as the S3 importer); API Gateway vs an ALB vs a reverse proxy such as nginx.

Suggested order for 12 to 15: database design (12), then caching (13), then load balancing (14), then API Gateway (15), which
uses the other three (caching on the gateway, routing to a load-balanced backend). Caching builds on the database
design (what is read most), and load balancing builds on caching (shared state must live outside the instances).

## Lead Ecommerce Engineer (client: CITY HOME), checked 2026-12-04

Client site notes and likely questions: [CITYHOME-INTERVIEW-PREP.md](CITYHOME-INTERVIEW-PREP.md).

Resume baseline: Next.js 5 yrs, React 7, Node.js 2+, AWS 1+ (S3, ECS, ECR, SQS, CodePipeline), 12+ years total, lead on OTT
projects. PrepHub now has Jest + React Testing Library (web), Jest + Supertest (API), and GitHub Actions that test, build and
deploy both apps to ECS Fargate (docs/AWS-CICD.md, docs/TEST-PLAN.md).

Watch-outs: the title is "Lead" and the JD leans hard on **AWS serverless, Elasticsearch and payments**, which are not on the
resume. Be honest: strong frontend, Node.js and event-driven work on ECS and SQS; serverless and search are being learned.
Do not claim items 21, 23 or 35 until they are built.

| # | Done | JD item | State now | What to do |
|---|---|---|---|---|
| 16 | [ ] | Lead: architecture decisions, mentoring, code reviews, stakeholders | Lead on Media Backstage and the OTT projects (unblocking the team, frontend lead) | Three STAR stories: one design decision (S3 importer: cron, SQS worker, one write path through the APIs), one mentoring story, one production incident |
| 17 | [ ] | Next.js App Router, SSR, SSG, ISR, React Server Components | On the resume; PrepHub uses App Router, ISR and Server Components | Be ready to say which PrepHub page uses which mode and why |
| 18 | [ ] | Redux Toolkit and RTK Query; when to use local state, Context or React Query | Zustand on the resume; TanStack Query in the PrepHub admin; no Redux | A small Redux Toolkit + RTK Query practice; one clear answer on "which state for what" |
| 19 | [ ] | Core Web Vitals (LCP, CLS, INP), images, code splitting, SEO | Theory only | Measure PrepHub with Lighthouse, fix one real issue, know the main cause and fix of each metric |
| 20 | [ ] | Accessibility (WCAG 2.1 AA), semantic HTML | A strength: 7 years of Oracle JET with JAWS testing | Lead with it; put the JAWS work in WCAG words (keyboard, focus, contrast, ARIA, labels) |
| 21 | [ ] | AWS serverless: Lambda, API Gateway, Step Functions, Batch, CloudFront, DynamoDB | S3, ECS, ECR, SQS only; no serverless | **Biggest gap.** API Gateway labs (item 15) with a Lambda; one Step Functions order workflow; DynamoDB keys and GSIs; CloudFront caching; Batch at "know it exists" |
| 22 | [ ] | Events: SQS, SNS, SES, DLQs, EventBridge; retries with backoff, idempotency, ordering, webhook signature checks | SQS, cron jobs and JWPlayer webhooks in Media Backstage | Learn SNS fan-out, DLQ and redrive, FIFO vs standard, idempotency keys, HMAC webhook signatures; tell it through the S3 importer |
| 23 | [ ] | Elasticsearch: index design, mappings, relevance, facets, reindex without downtime | Not used; PrepHub search is Postgres full-text (tsvector + GIN) | Learn the basics on a trial or local install; know the alias swap for reindexing; compare with Postgres search |
| 24 | [ ] | Redis: cache-aside, TTLs, invalidation, rate limiting | Planned in PrepHub; Redis caching was built, then removed | Same as item 13, plus a Redis rate limiter |
| 25 | [ ] | PostgreSQL and data modeling | A strength: Prisma + Postgres at work and in PrepHub; ShopHub is an e-commerce schema | Finish ShopHub phases 7 to 9 (design, indexes, transactions for stock reservation) |
| 26 | [ ] | IAM least privilege, OWASP Top 10, Secrets Manager or Parameter Store | PrepHub security middleware, JWT cookies, RBAC, the OAuth/OIDC example | Map each OWASP Top 10 item to a PrepHub example; check how the ECS tasks get their secrets; write a least-privilege policy for the deploy role |
| 27 | [ ] | Trunk-based development, feature flags | Not stated | Learn the practice; add one simple feature flag to PrepHub |
| 28 | [ ] | Jest, React Testing Library, Playwright or Cypress | Jest + RTL and Jest + Supertest in PrepHub; no end-to-end tests | Add two or three Playwright tests; then add testing to the resume |
| 29 | [ ] | Observability: structured logs, metrics, OpenTelemetry traces, alerts | Prometheus on the resume; PrepHub has request ids and an HTTP logger | Add OpenTelemetry tracing to the API and one CloudWatch alarm; know logs, metrics and traces |
| 30 | [ ] | CI/CD with test gates, previews, rollbacks | Done in PrepHub: GitHub Actions test, build, push to ECR, deploy to ECS | Put "GitHub Actions" on the resume; know an ECS rollback and how preview environments work |
| 31 | [ ] | Infrastructure as code: Terraform, CDK or SAM | Not used | Build the API Gateway lab with SAM or CDK, so you can talk about it |
| 32 | [ ] | Docker | Done: PrepHub images for ECS | Covered |
| 33 | [ ] | On-call, incidents, postmortems | Lead role | One incident story: timeline, root cause, fix, what changed afterwards |
| 34 | [ ] | Headless CMS (Builder.io, Contentful, Sanity, Strapi) | Strapi on the TCT project (details not confirmed); PrepHub is headless-CMS style | Fill in the Strapi story in WORK-CONTEXT.txt; know Builder.io's idea of registering React components |
| 35 | [ ] | Payments: Stripe or Adyen, 3-D Secure, idempotent requests, refunds, chargebacks, webhooks, reconciliation; PCI DSS | Not used | Stripe test-mode checkout with a signed webhook and idempotency keys (fits the demo shop in the portfolio plan); know how hosted checkout keeps card data out of your systems |
| 36 | [ ] | E-commerce domain: cart, checkout, inventory, orders, promotions | ShopHub schema (Postgres learning) | Prepare one system design: cart, checkout, stock reservation, order state machine, payment webhook |
| 37 | [ ] | AI-assisted development | A strength (resume: up to 70% faster module delivery) | Prepare how it was measured and what was reviewed by hand |

Prepare first: 21 (serverless), 22 (event reliability), 36 and 35 (checkout and payments design), 23 (Elasticsearch),
18 (Redux), 29 (observability). Lead with the strengths: 17, 20, 25, 30 and the S3 importer story.

Likely questions for this role:

- Design the checkout for an online store: cart, stock reservation, payment, order states, what happens when the payment
  webhook arrives twice or late.
- How do you make a payment or webhook handler idempotent, and how do you verify a webhook signature?
- SQS standard vs FIFO; what a DLQ is and how you redrive it; retries with exponential backoff and jitter.
- Lambda vs ECS for an API: cold starts, timeouts, cost, when you pick each.
- Reindex an Elasticsearch index with zero downtime (new index, bulk load, swap the alias).
- RTK Query vs React Query vs Context: which state goes where.
- LCP, CLS and INP: what each measures and how you improved one.
- Trunk-based development with feature flags: how you release half-finished work safely.
- Tell me about a production incident you led, and the postmortem.

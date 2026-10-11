# Next.js interview question checklist

Compiled 2026-10-08 from 2026 interview guides ([GreatFrontEnd, mid to senior](https://www.greatfrontend.com/blog/next-js-interview-questions),
[PracHub, senior](https://prachub.com/resources/next-js-interview-questions-for-senior-engineers-app-router-rsc-caching-and-deployment),
[Hyring, top 60](https://hyring.com/jobseeker-toolkit/interview-questions/technical/nextjs)), plus the PrepHub project (Next.js 16).
Tick a question when you can answer it out loud with an example. Model answers go in `docs/interview-questions.md`
and the site's Next.js Interview Questions section. Tip from the guides: state the Next.js version and whether Cache Components is on before any caching answer.

## TOP 25: the questions that matter most

Learn these first. "On site" means the question already has an answer in Next.js, Interview Questions; "To add" means it does not yet.

| # | Question | Status |
|---|---|---|
| 1 | App Router vs Pages Router: differences and how to migrate | On site |
| 2 | Server Components vs Client Components: what runs where, and where does `"use client"` go? | On site |
| 3 | SSR vs SSG vs ISR vs CSR: what, when, trade-offs | On site |
| 4 | What is hydration, and what causes a hydration mismatch? | On site |
| 5 | Streaming and Suspense: what does the user see and why does it help? | On site |
| 6 | Partial Prerendering and Cache Components: what changed in Next.js 16? | On site |
| 7 | Caching: `"use cache"`, `cacheLife`, `cacheTag` | On site |
| 8 | `revalidateTag` vs `updateTag` vs `revalidatePath`: on-demand revalidation | On site (`revalidatePath` to add) |
| 9 | "Why is my page showing stale data?" Walk through the layers | On site |
| 10 | Why does runtime data (`cookies`, `params`, `searchParams`) need Suspense? | On site |
| 11 | `generateStaticParams`: what for and why one result at least | On site |
| 12 | layout vs template vs page vs loading vs error vs not-found | On site |
| 13 | Why must `error.tsx` be a Client Component? `retry` vs `reset`; `global-error` | On site |
| 14 | `Link` vs `<a>` and how prefetching works | On site |
| 15 | Route groups, private folders, parallel routes, intercepting routes | On site |
| 16 | Server Actions: what they are and how to secure them | On site |
| 17 | Route Handlers vs Server Actions: when to use which | On site |
| 18 | `proxy.ts` (was middleware): what it does and what it should not do | On site |
| 19 | Authentication and sessions in the App Router (JWT in httpOnly cookies, protecting routes) | On site |
| 20 | `next/image`, fonts and Core Web Vitals | To add |
| 21 | Metadata API, SEO, `sitemap.ts`, `robots.ts` | To add |
| 22 | Rewrites, redirects and headers in `next.config` (and the order they run) | To add (in notes) |
| 23 | Deploying: Vercel vs AWS vs Docker, and what breaks outside Vercel | To add |
| 24 | Testing a Next.js app (Vitest + RTL, Playwright for async Server Components) | To add |
| 25 | State: URL vs server vs client; Context vs Zustand vs Redux Toolkit vs TanStack Query | To add |

The full list below is for later; this table is the shortlist.

## 1. Basics and routing
- [x] What is Next.js and what does it add on top of React? (on site)
- [ ] App Router vs Pages Router: differences, and how to migrate gradually.
- [ ] How does file-system routing work? Dynamic, catch-all and optional catch-all segments.
- [ ] Route groups `(x)`, private folders `_x`, parallel routes `@slot`, intercepting routes: what for?
- [ ] layout vs template vs page vs loading vs error vs not-found (nesting order, what persists).
- [ ] Why must `error.tsx` be a Client Component? `reset` vs `retry`; `global-error`.
- [ ] `Link` vs `<a>`, prefetching, `useRouter`, `redirect`, `notFound`.
- [ ] `usePathname`, `useSearchParams`, `useSelectedLayoutSegment`: where do they run and why Suspense?
- [ ] Project structure: `src`, `public`, colocation.

## 2. Rendering: SSR, SSG, ISR, CSR, streaming
- [ ] SSR vs SSG vs ISR vs CSR: what, when, trade-offs.
- [ ] What is hydration? What causes a hydration mismatch and how do you debug it?
- [ ] Streaming and Suspense: what does the user see, and why does it help TTFB/LCP?
- [x] Partial Prerendering (PPR) and the static shell: what problem does it solve? (on site)
- [x] Static vs dynamic rendering: what makes a route dynamic? (on site)
- [x] What is the RSC payload? How does it differ from HTML? (on site)
- [ ] Request waterfalls: how do you find and avoid them (parallel fetching, preload)?

## 3. Server vs Client Components
- [ ] Server vs Client Components: what runs where, what can each do?
- [ ] What does `"use client"` really mark (a boundary, not a single file)? Where should you put it?
- [x] Can a Client Component import a Server Component? Passing Server Components as `children`. (on site)
- [ ] Serialization rules for props crossing the boundary. Keeping secrets server-side (`server-only`).
- [x] Context and third-party providers in the App Router. (on site)
- [ ] How do Server Components change bundle size and data exposure?

## 4. Data fetching and caching (version-sensitive!)
- [ ] How do you fetch data in Server Components? Parallel vs sequential.
- [ ] Caching layers: request memoization, Data Cache, Full Route Cache, Router Cache. (Pre-16)
- [ ] What changed in Next.js 15 (no default fetch cache) and 16 (Cache Components)?
- [ ] `cacheComponents: true`: dynamic by default; `"use cache"`, `cacheLife`, `cacheTag`.
- [ ] `revalidateTag` vs `updateTag` vs `revalidatePath`; time-based vs on-demand revalidation.
- [ ] "Why is my page showing stale data?" Walk through the layers.
- [ ] `generateStaticParams`, `dynamicParams` (and what replaces them with Cache Components).
- [ ] Why does runtime data (`cookies`, `headers`, `searchParams`) need Suspense?
- [ ] Caching when running multiple instances/containers (shared cache handler, Redis).
- [ ] `instant` / instant navigation validation.

## 5. Mutations and APIs
- [ ] Server Actions: what are they, how are they secured (they are public endpoints), validation, auth inside the action.
- [ ] Server Actions vs Route Handlers: when to use which.
- [ ] Route Handlers (`route.ts`): methods, caching behaviour, streaming, webhooks.
- [ ] `useActionState`, `useFormStatus`, `useOptimistic`, `useTransition`: purpose of each.
- [ ] Forms: progressive enhancement, error handling, revalidation after mutation.
- [ ] Integrating a decoupled REST API (rewrites/proxy, CORS, cookies). PrepHub: `/api/*` rewrite.

## 6. Auth, security, middleware
- [ ] Middleware / `proxy.ts` (Next.js 16): what it is, what it should and should not do, matcher.
- [ ] Authentication in the App Router: sessions, JWT in httpOnly cookies, refresh rotation.
- [ ] Protecting routes: proxy check vs checking in the data layer/Server Component (defence in depth).
- [ ] Authorization: RBAC checks in the API, never trust the client.
- [ ] CSRF, XSS (`dangerouslySetInnerHTML`), CSP headers, environment variables (`NEXT_PUBLIC_`).
- [ ] Security headers, rate limiting, secrets handling.

## 7. Performance and optimization
- [ ] `next/image`: what it does, `priority`, `sizes`, remote patterns.
- [ ] `next/font`, `next/script` strategies; avoiding layout shift.
- [ ] Core Web Vitals (LCP, CLS, INP) and how Next.js helps each.
- [ ] Code splitting, `next/dynamic`, lazy loading, bundle analysis.
- [ ] React performance: memo, `useMemo`/`useCallback`, transitions, React Compiler.
- [ ] Reducing client JavaScript: pushing logic to the server.

## 8. SEO, metadata, i18n
- [ ] Metadata API, `generateMetadata`, Open Graph, `sitemap.ts`, `robots.ts`.
- [ ] Canonical URLs, structured data, dynamic OG images.
- [ ] Internationalization routing.

## 9. Config, build and deployment
- [ ] `next.config.ts`: rewrites, redirects, headers; order of evaluation.
- [ ] Turbopack vs webpack; `next build` output (what the route symbols mean).
- [ ] Deploying on Vercel vs AWS (S3/CloudFront, ECS) vs Docker: what breaks outside Vercel.
- [ ] `output: "standalone"`, environment variables at build vs runtime.
- [ ] Edge vs Node.js runtime: limits and when to choose each.
- [ ] CI/CD for a Next.js app (typecheck, lint, tests, build, deploy).
- [ ] Observability: logging, error tracking, `instrumentation.ts`.

## 10. Testing and quality
- [ ] How do you unit test Client Components (Vitest/Jest + React Testing Library)?
- [ ] How do you test async Server Components? (E2E with Playwright is the usual answer.)
- [ ] Testing Server Actions and Route Handlers; mocking `next/navigation`.
- [ ] E2E with Playwright/Cypress: auth setup, stable selectors.
- [ ] TypeScript: typing params/searchParams, typed routes, API DTO types.

## 11. State management and React (asked together with Next.js)
- [ ] Where does state live in an App Router app (server, URL, client)? URL as state.
- [ ] Context vs Zustand vs Redux Toolkit vs TanStack Query: when each.
- [ ] TanStack Query with Server Components: prefetch and hydrate.
- [ ] Hooks rules; `useEffect` pitfalls; Suspense and error boundaries.

## 12. Scenario and architecture questions
- [ ] Design a blog/e-commerce site: which pages static, ISR, dynamic, streamed?
- [ ] A page is slow in production: how do you investigate?
- [ ] A page shows stale data after an edit: how do you fix it?
- [ ] Migrating a Pages Router app to the App Router: plan and risks.
- [ ] A decoupled Next.js front end with a Node API: auth, caching, error handling.
- [ ] Reusable component library design inside a Next.js app.
- [ ] What would you change when the app runs on 10 containers instead of one laptop?

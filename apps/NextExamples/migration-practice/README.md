# Migration practice: Pages Router to App Router

Everything here uses the **Pages Router**. Your job is to move it to the App Router, one route at a time.
Data is in memory (`src/lib/data.ts`), so there is no database. Next.js 16.

## Run

```bash
yarn
yarn dev            # http://localhost:3300
yarn build && yarn start   # needed to see SSG and ISR behaviour
```

Log in with `asha` or `ravi` (no password). The login is deliberately fake: practice only.

Before you start, commit this folder, so you can compare and go back.

## The app

"DeskKit", a small desk-gear shop styled with Tailwind 4 (`postcss.config.mjs`, `src/styles/globals.css`).
Data calls have an 800 ms delay (`DELAY_MS` in `src/lib/data.ts`) so loading states are visible.

| Loading state today | Where | App Router version |
|---|---|---|
| Top bar and "Loading page..." badge | `RouteProgress` (router.events) | `loading.tsx`, `<Suspense>` |
| Post skeleton | `/blog/third-post` (fallback: true) | `loading.tsx` |
| Result skeletons | `/search` | client state or `<Suspense>` |
| Component skeleton | `/browser` (next/dynamic) | the same, in a Client Component |

## What to migrate

| # | URL | Pages Router feature | Look for in the App Router |
|---|---|---|---|
| 1 | all | `_app.tsx`: providers, global CSS, font, web vitals | root `layout.tsx`, a `"use client"` providers file, `useReportWebVitals` |
| 2 | all | `_document.tsx`: `lang`, body class, meta | `<html>`/`<body>` in the layout, `viewport` export |
| 3 | all | `router.events`, `useRouter` in the header | `usePathname`, `useSearchParams`, `<Suspense>` |
| 4 | `/about` | static page, `next/head` | `page.tsx`, `metadata` |
| 5 | `/` | `next/image`, `next/script`, CSS module | same components, `metadata.openGraph` |
| 6 | `/blog` | `getStaticProps` | async Server Component |
| 7 | `/blog/[slug]` | `getStaticPaths`, `fallback: true`, `router.isFallback`, ISR | `generateStaticParams`, `loading.tsx`, `generateMetadata`, `notFound()` |
| 8 | `/products` | ISR | `revalidate` export |
| 9 | `/products/[id]` | `fallback: "blocking"`, context in the page | `params` Promise, `dynamicParams`, a small client button |
| 10 | `/search` | client rendering, `router.query`, `isReady`, shallow routing | `useSearchParams`, `router.replace`, or server `searchParams` |
| 11 | `/orders` | `getServerSideProps`: cookies, query, headers, `res.setHeader`, redirect | `cookies()`, `headers()`, `searchParams`, `redirect()` |
| 12 | `/account`, `/login` | protected page, form posting to an API route | Server Actions, `useActionState` |
| 13 | `/admin` | mutations, `router.replace(router.asPath)` | Server Actions, `revalidatePath`, `router.refresh()` |
| 14 | `/dashboard` | `getLayout` | nested `layout.tsx` |
| 15 | `/docs/...` | optional catch-all, `fallback: false` | `[[...slug]]`, `dynamicParams = false` |
| 16 | `/clock` | `getInitialProps` | Server Component (decide what "runs in the browser" should become) |
| 17 | `/browser` | `next/dynamic` with `ssr: false` | the same, but only inside a Client Component |
| 18 | `404`, `500` | custom error pages | `not-found.tsx`, `error.tsx`, `global-error.tsx` |
| 19 | `/api/*` | API routes, `res.revalidate` | Route Handlers (`route.ts`), `revalidatePath` |
| 20 | `/dashboard/*` | `proxy.ts` | stays as it is |
| 21 | `/old-blog/x`, `/store` | redirects and rewrites in `next.config.ts` | stay as they are |

## Suggested order

1. Root layout and providers (keep `_app.tsx` and `_document.tsx` until the end).
2. `/about`, then `/`.
3. `/blog`, `/blog/[slug]`, `/docs`.
4. `/products`, `/products/[id]`.
5. `/dashboard`.
6. `/search`, `/browser`, `/clock`.
7. `/orders`, `/account`, `/login`, `/admin`.
8. API routes, error pages, then delete `src/pages`.

Put the new folder at `src/app`. Delete each old page in the same change that adds the new one.
Do **not** turn on `cacheComponents` until the router migration is finished.

## Check after each step

- The URL works by direct load and by clicking a link.
- Title and meta tags are the same (view source).
- `yarn build` shows the route as static or dynamic, as you expect.
- A missing item still returns a 404 status.
- Protected pages still redirect when logged out, and each Server Action checks the user itself.

## Things that will surprise you (watch for them)

- Moving between an old page and a new page reloads the whole page, so the cart count resets.
- The header and cart are in `_app.tsx`, so both routers need them during the migration.
- The header uses `useRouter` from `next/router`, which does not work in `app`. You need a version that works there.

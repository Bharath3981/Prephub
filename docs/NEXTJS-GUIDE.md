# The Next.js app, step by step

A guided tour of `apps/web`, the PrepHub website and admin console. Every explanation points at the real
files, so read this next to the code. Paths are relative to `apps/web/src` unless they say otherwise.

**Versions:** Next.js 15.5 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · TanStack Query 5 ·
react-hook-form + Zod · Radix UI primitives.

| Step | Chapter |
|---|---|
| 1 | Architecture: the big picture and the request flows |
| 2 | Configuration: every config file and setting |
| 3 | The App Router: folders, layouts, route groups, special files |
| 4 | Server Components vs Client Components in this project |
| 5 | Data fetching and caching (ISR, tags, revalidation) |
| 6 | Dynamic pages (`[category]`, `[entry]`, `searchParams`, metadata, 404) |
| 7 | Authentication, end to end |
| 8 | The admin console (client side) |
| 9 | Server Actions |
| 10 | SEO, theming and styling |
| 11 | Errors and status codes |
| 12 | Build, run and deploy |
| 13 | Bugs we hit and what they taught us |

---

## Step 1: Architecture

### 1.1 Two independent apps

```
Browser ──▶ Next.js website (apps/web, :3000) ──▶ Express API (apps/api, :5001) ──▶ PostgreSQL
```

- **`apps/api`** owns the data, the rules and the security (JWT, RBAC, validation, audit log).
- **`apps/web`** owns what the visitor sees. It has **no database**; it only talks to the API over HTTP.
- They share **no code**. The web app keeps its own copy of the API types in `lib/api/types.ts` and `lib/admin/types.ts`.
  (That is deliberate: they are deployed separately.)

### 1.2 The most important trick: one origin

The browser never talks to the API directly. `next.config.ts` **rewrites** `/api/*` to the API:

```ts
{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }
```

So from the browser's point of view everything lives at `http://localhost:3000`:

- **No CORS** to configure (same origin).
- The API's `Set-Cookie` headers become **first-party cookies of the website**, so login "just works".
- The API address never reaches the browser, and changing it means changing one environment variable.

### 1.3 Two ways the website calls the API

| Caller | Helper | Runs where | Used for |
|---|---|---|---|
| Server Components, server actions | `lib/api/server.ts` → `serverFetch` | **on the server**, straight to `API_URL` | public pages: cached, tagged |
| Client Components | `lib/api/client.ts` → `apiFetch` | **in the browser**, to `/api/...` (the rewrite) | admin console, login: cookies, silent token refresh |

### 1.4 Where each kind of page lives

```
src/app
 ├─ layout.tsx                 root layout (html, body, theme script, providers)
 ├─ (public)/…                 the public site: Server Components, cached (ISR)
 ├─ (auth)/…                   login, forgot password, reset password
 ├─ admin/…                    the admin console: one client-side shell, many client pages
 ├─ actions.ts                 the one Server Action (purge the public cache)
 ├─ sitemap.ts, robots.ts, icon.svg
 └─ not-found.tsx
src/middleware.ts              guards /admin
src/components/{ui,public,auth,admin}
src/lib/{api,auth,admin}       API clients, auth context, admin helpers
```

### 1.5 The route table (from a real `next build`)

| Symbol | Meaning |
|---|---|
| `○` Static | built once, served as a file (and refreshed: "Revalidate 1m") |
| `●` SSG | built with `generateStaticParams` (and refreshed) |
| `ƒ` Dynamic | rendered on every request |

| URL | File | Mode | Why |
|---|---|---|---|
| `/` | `(public)/page.tsx` | ○ ISR 60 s | `export const revalidate = 60` |
| `/[category]` | `(public)/[category]/page.tsx` | ● ISR 60 s | `generateStaticParams` returns `[]`, pages are built on first visit, then cached |
| `/[category]/[section]` | `…/[section]/page.tsx` | ƒ | reads `searchParams` (filters, paging) |
| `/[category]/[section]/[entry]` | `…/[entry]/page.tsx` | ƒ | `EditEntryLink` reads cookies (editor-only icon) |
| `/questions`, `/search`, `/tags/[tag]` | `(public)/…` | ƒ | read `searchParams` |
| `/tags` | `(public)/tags/page.tsx` | ○ ISR | no request data |
| `/login`, `/reset-password` | `(auth)/…` | ƒ | read `searchParams` (`?next=`, `?token=`) |
| `/forgot-password` | `(auth)/…` | ○ | static form |
| `/admin/**` | `admin/…` | ○ / ƒ | thin server pages that render **client** components |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `robots.ts` | ○ | generated from code and the API |
| Middleware | `middleware.ts` | ƒ | runs before every `/admin` request |

Notice that **data caching** (ISR, the data cache) and **page rendering mode** are different things. A `ƒ` page can still
reuse cached API data (all of this site's public pages do, through `serverFetch`).

### 1.6 Three request flows

**A. A reader opens `/react/concepts/usestate-basics`**

1. Next.js renders the **Server Component** `[entry]/page.tsx` (dynamic route).
2. It calls `serverFetch("/api/v1/delivery/categories/react/sections/concepts/entries/usestate-basics", { tags: ["content"] })`
   straight to the API. The response lands in the **Data Cache** for 60 s, tagged `content`.
3. The same render also fetches the section's entry list for the **side panel** (`SectionShell`) and the **Previous/Next**
   links, plus the header's category list and the site settings, all cached.
4. HTML is sent. Client JavaScript only exists for small islands (header menu, theme toggle, account link).

**B. An editor opens `/admin/tags`**

1. `middleware.ts` checks the `access_token` cookie **exists**. No cookie → redirect to `/login?next=/admin/tags`.
2. The page renders the **client** `AdminShell`: `AuthProvider` asks `/api/v1/auth/me` (through `apiFetch`).
3. If the access token expired, `apiFetch` gets a 401, calls `/auth/refresh` once, and retries (silent refresh).
4. `Guard` shows the menu (filtered by permissions) and the page; `TagsPage` loads its table with TanStack Query.

**C. An admin saves an entry**

1. The editor calls the API with `apiFetch` (PATCH).
2. `useAdminMutation` invalidates the affected admin queries and calls the **Server Action** `revalidatePublicSite()`.
3. The action checks the caller's session, then `revalidateTag("content")`: the cached public pages are stale, so the next
   visitor sees the change in seconds.

---

## Step 2: Configuration

### 2.1 `package.json` (`apps/web`)

- **Scripts:** `dev` (`next dev`), `build`, `start`, `lint` (`eslint`), `typecheck` (`tsc --noEmit`). Each has a `//` comment key above it.
- **Exact versions** (no `^`): `next`, `react`, `react-dom`, `typescript`, `@types/node` are pinned, because newer minors have
  broken builds before.
- **`server-only`** is a tiny package: importing a file that imports it into a client component **fails the build**.

### 2.2 `next.config.ts` in depth

**What it is.** The framework's settings file. Next.js loads it **once, when the server starts** (`next dev`, `next build`, `next start`),
in Node.js. It is never sent to the browser, and **changing it needs a restart**. It may be TypeScript (`next.config.ts`, Next 15+)
and it default-exports a `NextConfig` object (type-checked).

```ts
import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:5001";   // plain Node code runs here, read at server start

// Swagger UI loads these with relative URLs (see "Why the docs need extra rules" below)
const SWAGGER_FILES = ["swagger-ui.css", "swagger-ui-bundle.js", "swagger-ui-standalone-preset.js", "swagger-ui-init.js", "favicon-16x16.png", "favicon-32x32.png"];

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${API_URL}/api/:path*` },
      { source: "/api-docs", destination: `${API_URL}/api-docs/` },
      { source: "/api-docs/:path*", destination: `${API_URL}/api-docs/:path*` },
      ...SWAGGER_FILES.map((file) => ({ source: `/${file}`, destination: `${API_URL}/api-docs/${file}` })),
    ];
  },
};
export default nextConfig;
```

**`distDir`**: where Next writes its build output (default `.next`). Two dev servers on the **same** folder overwrite each other's
chunks (we saw `404 /_next/static/chunks/...`), so tests use `NEXT_DIST_DIR=.next-e2e` (git-ignored, ESLint-ignored).

**`poweredByHeader: false`**: removes `X-Powered-By: Next.js` from responses (no free hint for attackers scanning for frameworks).

**`rewrites()`**: an async function returning rules. Each rule has a `source` pattern and a `destination`:
- `:path*` is a **named wildcard** matching zero or more segments; whatever matched is substituted into the destination.
  `/api/v1/auth/login` becomes `${API_URL}/api/v1/auth/login`.
- The destination can be **external**: Next.js then acts as a **reverse proxy** (server to server), and the browser's address bar never changes.
- **Why the docs need extra rules (a bug we fixed).** Swagger UI is served by the API at `/api-docs/` and its HTML loads its files with
  **relative** URLs (`./swagger-ui.css`). Next.js removes trailing slashes, so the browser's page URL is `/api-docs`, and
  `./swagger-ui.css` resolves to **`/swagger-ui.css` on the website**, which does not exist: four 404s and a **blank page** (the HTML itself
  returned 200, so a status-code check looked fine). The fix is one rewrite per root-level Swagger file
  (`/swagger-ui.css` → `${API_URL}/api-docs/swagger-ui.css`, and so on). Lesson: when proxying an HTML page, check how it references its assets
  and **test it in a real browser**, not only with `curl`.
- **Order:** by default rewrites run **after** the filesystem (pages and `public/` files win). The longer form
  `{ beforeFiles: [], afterFiles: [], fallback: [] }` controls this. This project has no `app/api` folder, so `/api/*` always falls through to the rewrite.

**Verified live:** `GET :3100/api/v1/delivery/categories` returned the same JSON as `GET :5001/...`, `/does-not-exist` returned 404, and
responses had no `X-Powered-By`. The Swagger page was verified **in a browser** after the fix: it renders and its four files return 200.

**Rewrite vs redirect:** a *redirect* tells the browser to go somewhere else (the URL changes); a *rewrite* serves other content under
the **same URL**. We want the second.

**Caveats of proxying through a rewrite**
- One extra network hop for browser-to-API calls.
- It carries ordinary HTTP only (no WebSocket upgrade) and has a proxy timeout, so it is for request/response APIs, not long-lived streams.
- The API sees the **Next.js server** as its caller; the original client address arrives in `X-Forwarded-For`. When you add rate limiting
  to the API, set Express `trust proxy` and check the logs for the real IP.
- `API_URL` is read at **server start**: change it, restart.

**Options this project does not use yet (and when you would)**

| Option | Purpose |
|---|---|
| `images: { remotePatterns }` | allow `next/image` to optimise images from other domains |
| `output: "standalone"` | small self-contained server folder for Docker (Phase 10) |
| `redirects()` | permanent/temporary redirects (moved pages) |
| `headers()` | security headers (HSTS, CSP, nosniff) or cache headers |
| `experimental.staleTimes` | tune the browser Router Cache lifetime |
| `experimental.ppr` | Partial Prerendering (static shell + dynamic holes) |
| `serverActions: { allowedOrigins, bodySizeLimit }` | behind-a-proxy Origin checks; upload size |
| `basePath`, `trailingSlash` | serve under a sub-path; slash behaviour |
| `transpilePackages` | compile a dependency that ships untranspiled code |
| `typedRoutes` | type-checked `href`s |
| `reactStrictMode` | on by default in the App Router (double render and effect mount-unmount in development) |
| `typescript.ignoreBuildErrors` / `eslint.ignoreDuringBuilds` | **avoid**: they hide real problems |

**Other config "surfaces"** (not in this file): `.env.local` (Step 2.3), `middleware.ts` `config.matcher`, `tsconfig.json` paths,
and **route segment config** exports inside a page or layout such as `export const revalidate = 60`,
`export const dynamic = "force-dynamic"`, `export const dynamicParams = false`.

### 2.2b Redirects and rewrites, in detail

Both live in `next.config.ts` as async functions (`redirects()`, `rewrites()`), and both are **declarative rules** matched against the
incoming path. Everything below was **tested on a throwaway lab project** (same Next.js version), not just read from the docs.

**Redirect = "go somewhere else"** (the browser makes a second request; the URL changes)

```ts
async redirects() {
  return [
    { source: "/old-docs", destination: "/new", permanent: true },        // 308
    { source: "/temp",     destination: "/new", permanent: false },       // 307
    { source: "/legacy",   destination: "/new", statusCode: 301 },        // choose the code yourself
    { source: "/blog/:slug", destination: "/new/:slug", permanent: true },
  ];
}
```

- `permanent: true` → **308**, `false` → **307** (both keep the HTTP method, so a POST stays a POST). `statusCode` allows 301/302.
- **Browsers and search engines cache permanent redirects aggressively.** Use `permanent: false` until you are sure.
- Search engines treat a permanent redirect as "this page moved": ranking signals transfer. A rewrite does not tell them anything.
- The destination may be another site (`https://example.org/...`).

**Rewrite = "serve something else under the same URL"** (one request; the browser never knows)

```ts
async rewrites() {
  return {
    beforeFiles: [ … ],   // before pages/public files: can override a real page
    afterFiles:  [ … ],   // after pages/public files, before dynamic routes  (what a plain array means)
    fallback:    [ … ],   // only when nothing else matched
  };
}
```

The plain array form (`return [ … ]`, what PrepHub uses) means `afterFiles`.

**Matching syntax (works for both)**

| Pattern | Meaning |
|---|---|
| `/blog/:slug` | one segment, available as `:slug` in the destination |
| `/files/:path*` | zero or more segments |
| `/files/:path+` | one or more segments |
| `/post/:id(\\d+)` | a segment matching a regex (digits only) |
| `has: [{ type: "query" \| "cookie" \| "header" \| "host", key, value }]` | only when the request has this |
| `missing: [ … ]` | only when the request does **not** have this |

**Real results from the lab (`curl`)**

| Request | Rule | Result |
|---|---|---|
| `/old-docs` | redirect `permanent: true` | **308** → `/new` |
| `/temp` | redirect `permanent: false` | **307** → `/new` |
| `/legacy301` | `statusCode: 301` | **301** → `/new` |
| `/blog/hello` | `/blog/:slug` → `/new/:slug` | 308 → `/new/hello` |
| `/files/a/b/c` | `/files/:path*` | 307 → `/new/a/b/c` |
| `/post/42` · `/post/abc` | `:id(\\d+)` | 307 → `/new/post-42` · **404** (regex did not match) |
| `/promo?ref=twitter` · `?ref=facebook` | `has: query ref=twitter` | 307 → `/new?ref=twitter&from=twitter` · 404 |
| `/members` without / with cookie `session` | `missing: cookie session` | 307 → `/new?login=1` · 404 (rule skipped) |
| `/ext` | external destination | 307 → `https://example.org/landing` |
| `/temp/` | built-in trailing-slash handling | **308** → `/temp` |
| `/shortcut`, `/shortcut?x=1` | rewrite | **200**, URL unchanged, content of `/new`; the query is **merged** (`{x:"1", via:"afterFiles"}`) |
| `/proxy/v1/delivery/categories` | rewrite to `http://localhost:5001/api/...` | **200** with the API's JSON (reverse proxy) |

**Order of evaluation** (confirmed in the lab):

```
1. headers()                      add response headers
2. redirects()                    ← wins even over a real page (/exists?go=1 was redirected although app/exists exists)
3. middleware.ts                  (our /admin guard runs here)
4. rewrites().beforeFiles         ← can override a real page (/exists-b served /new)
5. filesystem routes              public/ files, app/ and pages/ routes
6. rewrites().afterFiles          ← LOSES to a real page (/exists kept its own page)
7. dynamic routes                 /[category]/[section] …
8. rewrites().fallback            only when nothing above matched (/nowhere/page); a path that still matches nothing → 404
```

Two details seen in the lab: a query string on the **source** is carried over to the destination, and any `:param` you did **not** use in
the destination is appended as a query parameter (the fallback case appeared as `path=page`).

**Experiment: what if the API rule were a redirect instead of a rewrite?** (tested in a real browser on a throwaway site on port 3200 with a test API on 5002 that allowed that origin)

| Test | Result |
|---|---|
| `curl /api/v1/delivery/categories` | `307`, `Location: http://localhost:5002/api/...`: the website no longer answers, it only points elsewhere |
| browser `fetch("/api/v1/delivery/categories")` | works **only because** the API's CORS allowed the site: `redirected: true`, final URL `http://localhost:5002/...` (the API address is now visible) |
| browser `fetch` POST with JSON (a login-like call) | reached the API and got its 401, again only thanks to CORS |
| **cookie test:** a cookie was set for `localhost`, then `fetch("/api/v1/auth/me")` | the API answered **"Authentication required"** = the cookie was **not sent** after the redirect. The same cookie sent directly with `credentials: "include"` gave "Invalid access token" (so the cookie reached the API) |
| open `/api-docs` in the browser | **works**: the browser lands on `http://localhost:5002/api-docs/` and Swagger renders (it needs none of the extra asset rewrites) |

What that means for the real app if `/api/*` became a redirect:
1. **Login would not work.** `apiFetch` uses default credentials (same-origin). After a redirect to another origin the browser sends **no cookies**, and
   (by the Fetch rules) ignores `Set-Cookie` on that cross-origin response, so the access/refresh cookies never get stored.
   You would have to change every call to `credentials: "include"` and configure the API for credentialed CORS.
2. **CORS becomes mandatory** (allowlist the web origin on the API); with the rewrite it is not needed at all.
3. **The API address is exposed** and must be reachable by every visitor's browser (no private API behind the website).
4. **Cookies stop being first-party**; in production (different domains) `SameSite` rules would block them, and a refresh cookie restricted to `/api/v1/auth`
   would then be scoped to the API's site.
5. **Every browser call costs two round trips** (the redirect, then the real request), and a CORS-preflighted request adds a third.
6. Server Components are unaffected (they call `API_URL` directly), so the **public site would still render**, but login, the admin console and
   silent refresh would fail.

A redirect *is* fine for the docs (`/api-docs` → the API's `/api-docs/`) because it is a plain page navigation with no cookies,
but only when `API_URL` is reachable from the visitor's browser (not for an internal address such as `http://api:5001` in Docker).

**Three places to redirect, and when to use each**

| Where | Use it for | Example here |
|---|---|---|
| `redirects()` in `next.config.ts` | static, known URL moves; cheapest; runs first | (none yet) old slug → new slug, `www` → apex |
| `middleware.ts` (`NextResponse.redirect`) | per-request logic on cookies/headers, **before** rendering | `/admin/*` → `/login?next=…` when the access cookie is missing |
| `redirect()` / `permanentRedirect()` from `next/navigation` | inside a Server Component or Server Action, after you have looked something up (307 / 308) | after a mutation, or "this slug was renamed" |
| `router.replace()` (client) | after something happens in the browser | after login: `router.replace(next)` |

**Guidelines for this project**
- Keep the API proxy as a **rewrite**; it is the architecture (Step 1).
- If an entry's slug changes (idea: old-slug redirects), add a `redirects()` rule or a lookup + `permanentRedirect()`; use 307 first.
- A rewrite is **not** a security tool: it does not hide the destination from your own server logs, and anything you proxy must still be authenticated by the API.
- Never build a redirect from user input without validating it (open redirect): see `safeNext()`.

### 2.3 Environment variables

| File | Variable | Meaning |
|---|---|---|
| `apps/web/.env.local` (git-ignored) | `API_URL` | where the API runs (server to server). Default `http://localhost:5001` |
| | `SITE_URL` | the public address of this site (sitemap, canonical URLs, social previews). Default `http://localhost:3000` |
| `apps/web/.env.example` | | committed template |

`lib/env.ts` wraps them:

```ts
import "server-only";
export const env = { API_URL: process.env.API_URL ?? "http://localhost:5001", SITE_URL: (process.env.SITE_URL ?? "…").replace(/\/$/, "") };
```

Rules to remember:
- Variables **without** `NEXT_PUBLIC_` exist **only on the server**. This project needs **no** `NEXT_PUBLIC_*` variables.
- `NEXT_PUBLIC_*` values are baked into the browser bundle **at build time** and are visible to everyone: never put secrets there.
- `.env.local` changes need a **dev-server restart**.

### 2.4 `tsconfig.json`

- `"strict": true`, `"moduleResolution": "bundler"`, `"jsx": "preserve"` (Next compiles JSX).
- **Path alias** `"@/*": ["./src/*"]`: write `import { env } from "@/lib/env"` instead of `../../../lib/env`.
- `plugins: [{ name: "next" }]` gives editor help for Next.js APIs. `include` lists the generated `.next/types`.

### 2.5 ESLint (`eslint.config.mjs`)

Flat config using `next/core-web-vitals` and `next/typescript`. It ignores build folders (`.next`, `.next-e2e`).
This catches things such as hooks called conditionally and `<img>` instead of `next/image`.

### 2.6 Tailwind CSS 4 and PostCSS

`postcss.config.mjs` just registers `@tailwindcss/postcss`. There is **no `tailwind.config`**: Tailwind 4 is configured in CSS.
`app/globals.css` starts with `@import "tailwindcss";`, defines **design tokens** as CSS variables
(`--background`, `--surface`, `--accent`, `--danger`…), and maps them into Tailwind with `@theme inline`
so classes like `bg-surface`, `text-muted`, `border-border` exist. Dark mode is a second set of the same variables under
`:root[data-theme="dark"]`.

### 2.7 `middleware.ts` config

```ts
export const config = { matcher: ["/admin/:path*"] };   // only these paths run the middleware
```

### 2.8 Running it

```bash
yarn web:dev            # from the repo root; or: cd apps/web && yarn dev   → http://localhost:3000
yarn build && yarn start   # production build and server
```

After adding a **new route folder**, restart `next dev` if the page 404s (the dev route table can be stale).

---

## Step 3: The App Router

### 3.1 Folders are URLs

A route exists only when its folder has a `page.tsx` (or `route.ts`). Folder names in `[brackets]` are **dynamic segments**,
names in `(parentheses)` are **route groups** (organisation only, not in the URL).

### 3.2 Layout hierarchy

```
app/layout.tsx                         html, body, theme script, <Providers>
 ├─ (public)/layout.tsx                Announcement + SiteHeader + <main> + SiteFooter
 │    └─ [category]/[section]/…        pages (the side-panel shell is a component, see Step 6)
 ├─ (auth)/layout.tsx                  centered card (login, forgot, reset)
 └─ admin/layout.tsx                   <AdminShell> (client: auth + menu)
```

- **Layouts persist** across navigation inside their folder: the header does not re-render when you click a topic.
- **Route groups** give `(public)` and `(auth)` completely different shells while the URLs stay clean (`/login`, not `/auth/login`).
- `app/layout.tsx` is the **root layout**: it renders `<html>`/`<body>`, a tiny inline script that sets the saved theme
  **before first paint** (no flash), and `<Providers>`.
- `generateMetadata` in the root layout builds the default title template (`%s · PrepHub`) from the site settings.

### 3.3 `Providers` (`app/providers.tsx`)

A **client** component (state cannot live in a Server Component). It creates one `QueryClient` per browser tab with
`useState(() => new QueryClient(...))` and wraps the app in `QueryClientProvider` and `ToastProvider`. Defaults: data is fresh for
15 s, no refetch on window focus, and **no retries for 4xx errors** (asking again changes nothing).

### 3.4 Special files

| File | Role here |
|---|---|
| `(public)/error.tsx` | client error boundary for public pages ("Something went wrong" + Try again; logs the error) |
| `(public)/not-found.tsx`, `app/not-found.tsx` | rendered by `notFound()` with a real 404 |
| `loading.tsx` | **deliberately absent**: it would make pages stream and return status 200 for missing pages (Step 11) |
| `icon.svg` | the favicon |

---

## Step 4: Server Components vs Client Components

**Default = Server Component.** A file becomes a Client Component only with `"use client"` at the top, and that makes the file
**and everything it imports** part of the client bundle.

| Server Components (no JS shipped) | Client Components (`"use client"`) |
|---|---|
| all `app/**/page.tsx` and layouts | `providers.tsx`, `auth-context.tsx` |
| `components/public/*`: `SiteHeader`, `Announcement`, `SiteFooter`, `SearchForm` (a plain GET form), `EntryCard`, `Pagination`, `FilterLinks`, `Breadcrumbs`, `TagChip`, `SectionShell`, `EntryPager`, `EditEntryLink` | **small interactive islands**: `AccountLink`, `TopicsMenu`, `LiveSearch`, `ThemeToggle`; UI pieces `modal`, `select`, `toast`; `(public)/error.tsx` |
| `lib/api/server.ts`, `lib/env.ts`, `lib/site.ts` (`server-only`) | `components/auth/*`: login, forgot, reset, `SessionGate` |
| | **almost all of `components/admin/*`** (tables, forms, editor, dialogs) and `lib/admin/hooks.ts` |

Patterns to notice:

- **Server page, client island.** `SiteHeader` (server) fetches the categories and passes a plain array to `TopicsMenu` (client,
  a Radix dropdown). Only the menu is hydrated.
- **Props crossing the boundary must be serialisable** (data, not functions).
- **Admin pages are thin server files** (`app/admin/tags/page.tsx` just renders `<TagsPage />`), because the whole admin UI is
  interactive and uses TanStack Query.
- `import "server-only"` in `lib/env.ts`, `lib/api/server.ts` and `lib/site.ts` guarantees secrets and server fetching can never
  leak into the browser bundle.

---

## Step 5: Data fetching and caching

### 5.1 `serverFetch` (`lib/api/server.ts`)

```ts
serverFetch<T>(path, { revalidate?: number | false, tags?: string[], cookie?: string, query?: {...} })
```

- Builds the URL from `API_URL` + path + query.
- **Cached** by default: `fetch(url, { next: { revalidate: options.revalidate ?? 60, tags } })`: the **Data Cache**, 60 s, labelled with tags.
- If you pass `cookie`, the response is **personal**, so it uses `cache: "no-store"`.
- **One retry** after 400 ms for network errors and 5xx (the API restarting must not give a visitor an error page).
- Throws `ApiRequestError` (status, code, message, `fieldErrors`) from `lib/api/errors.ts`.
- `serverFetchOrNull` returns `null` for **404 and 422** so a page can call `notFound()` instead of crashing (a request for
  `/favicon.ico` as a category slug is a 422 from the API, which to a visitor is just "not found").

### 5.2 Tags

Every public fetch is tagged `content` (or `settings`). One call, `revalidateTag("content")`, makes every cached page and list stale.

### 5.3 ISR in this project

- `export const revalidate = 60` on `/` and `/[category]` → "static, refreshed in the background at most every 60 s".
- `generateStaticParams() { return []; }` on `/[category]` → nothing is pre-built, but the route becomes cacheable: the first visitor
  triggers the render, the result is stored, then refreshed.
- On-demand refresh after an admin saves: the Server Action (Step 9).

### 5.4 Request memoization

`generateMetadata` and the page both call the same loader (`load(slug)`). During one render Next.js **memoizes** identical `fetch`
calls, so the API is hit once.

### 5.5 Graceful failure

`getSiteSettings()` (`lib/site.ts`) catches errors and returns a **FALLBACK** object, so the page shell still renders if the API is down.
`SectionShell` swallows errors too: the side panel is a convenience and must never break the page.

### 5.6 `apiFetch` in the browser (`lib/api/client.ts`)

Used by Client Components. Calls `/api/...` (the rewrite), JSON in and out, throws `ApiRequestError`, and handles the **silent token
refresh** (Step 7).

---

## Step 6: Dynamic pages

### 6.1 Dynamic segments and `params`

`app/(public)/[category]/[section]/[entry]/page.tsx` has three segments. In Next.js 15 `params` is a **Promise**:

```tsx
type Props = { params: Promise<{ category: string; section: string; entry: string }> };
const { category, section, entry } = await params;
```

### 6.2 `searchParams` → shareable state

`/questions?category=react&difficulty=HARD&tag=react&page=2`:

```tsx
export default async function QuestionsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  … serverFetch("/api/v1/delivery/questions", { query: { page: intParam(sp.page, 1), category: first(sp.category), … } })
```

- `lib/url.ts` has `first()` (a repeated param becomes an array), `intParam()` (clamps `?page=abc`), and `buildHref()` (builds links, leaving out empty values).
- **`FilterLinks`** renders each filter as a plain `<Link>`: the page stays a **Server Component**, every filtered view is a **shareable URL**, and changing a filter drops `?page`.
- **`Pagination`** works the same way.
- **`LiveSearch`** (client) keeps the typed text in state and updates `?q=` **350 ms after typing stops** (`useDebouncedValue` + `router.replace`); the Server Component then re-renders with the new results. The URL is the single source of truth.
- Reading `searchParams` makes a route **dynamic** (`ƒ`), but its data is still cached.

### 6.3 `generateMetadata`

Per-page titles, descriptions and canonical URLs, built from the same API data as the page (`[category]`, `[entry]`, `tags/[tag]`).
A missing item returns `{ title: "Not found" }`. The `search` page sets `robots: { index: false }`.

### 6.4 `notFound()` and real 404s

```tsx
const res = await load(slug);
if (!res) notFound();       // renders not-found.tsx with HTTP 404
```

### 6.5 The entry page and the section side panel

- `SectionShell` (server) fetches the section's entries once (`limit=100`) and renders the **side panel** grouped by `meta.group`,
  highlighting the current entry. On small screens it folds into an "In this section" `<details>`. Sections with fewer than 2 entries
  show no panel.
- `EntryPager` renders **Previous/Next** in the same order as the panel (it reuses `groupEntries`).
- `EditEntryLink` (server, inside `<Suspense>`) reads the visitor's cookies; only a signed-in user holding `entry.edit` gets the pencil.
  That is why the entry page is dynamic.
- Entry bodies are rendered with `dangerouslySetInnerHTML`: **safe** because the API converts Markdown and **sanitizes** it with an
  allowlist; the same applies to search snippets (the API escapes them and only adds `<mark>`).

### 6.6 `sitemap.ts` and `robots.ts`

`app/sitemap.ts` walks the API (categories → sections → entries, paged, plus tags) and returns every public URL; it is cached for an hour and
returns the static URLs if the API is down. `app/robots.ts` allows the site and disallows `/admin`, `/login`, `/api/`, `/search`.

---

## Step 7: Authentication, end to end

### 7.1 The pieces

| Piece | File | Job |
|---|---|---|
| Cookies | set by the API | `access_token` (JWT, ~15 min, httpOnly) and a refresh cookie (httpOnly, `Path=/api/v1/auth`) |
| Cheap gate | `middleware.ts` | redirect `/admin/*` to `/login?next=…` if the access cookie is **missing** |
| Login form | `components/auth/login-form.tsx` | react-hook-form + Zod → `POST /api/v1/auth/login` |
| Session gate | `components/auth/session-gate.tsx` | on `/login`: try to renew the session silently; skip the form if it works |
| Browser client | `lib/api/client.ts` | on 401 call refresh **once**, then retry (single-flight) |
| Session state | `lib/auth/auth-context.tsx` | `AuthProvider`, `useAuth()` (`user`, `can()`, `logout`) |
| Admin guard | `components/admin/admin-shell.tsx` | no user → `/login?next=…`; no `admin.access` → "No access" |
| UI permissions | `lib/admin/nav.ts`, `RequirePermission` | show only what the user may use |
| Open-redirect guard | `lib/safe-redirect.ts` | `?next=` must be a same-site path |
| Real authority | the API | verifies every request and every permission |

### 7.2 Login, step by step

1. `/login?next=/admin/tags` renders the server page, which passes `safeNext(first(sp.next))` to the client.
2. `SessionGate` (client) calls `fetchSession()` → `apiFetch("/api/v1/auth/me")`.
   - Valid session → `router.replace(next)`. A user with an expired access token but a valid refresh cookie is renewed silently here.
   - No session → the form is shown (after 4 s at most, even if the API is slow).
3. The visitor submits. `LoginForm` calls `apiFetch("/api/v1/auth/login", { method: "POST", json })`.
   The API replies with `Set-Cookie` headers; through the rewrite they become cookies of the website.
4. On success: `queryClient.setQueryData(SESSION_KEY, user)` (so the admin shell finds the user already cached) and `router.replace(next)`.
5. Errors: 401 → "Invalid email or password"; 429 → "Too many failed attempts"; other API errors are mapped onto fields.

### 7.3 What `middleware.ts` can and cannot do

It runs on the server before `/admin` requests and only checks `request.cookies.has("access_token")`. It **cannot verify** the JWT
(the API does that) and **cannot renew** it, because the refresh cookie is restricted to `/api/v1/auth` and the browser never sends
it to `/admin`. So an expired access token sends the visitor to `/login`, where `SessionGate` renews the session and sends them back.
It also sets `Cache-Control: no-store` and `X-Robots-Tag: noindex` on admin responses.

**It is a convenience, not the security boundary.**

### 7.4 Silent refresh and single flight (`lib/api/client.ts`)

```ts
let refreshing: Promise<boolean> | null = null;
const refreshSession = () => (refreshing ??= fetch("/api/v1/auth/refresh", { method: "POST" })…finally(() => (refreshing = null)));
```

- `apiFetch` sends the request; on **401** (except for login/refresh/logout/forgot/reset, listed in `NO_REFRESH_RETRY`) it
  awaits `refreshSession()` and **retries once**.
- **Single flight:** five parallel requests failing together share **one** refresh promise. The API rotates refresh tokens and treats a
  **reused** one as theft; five refreshes would look like reuse and revoke the session.

### 7.5 `AuthProvider` and `useAuth`

`AuthProvider` runs `useQuery({ queryKey: ["session"], queryFn: fetchSession, staleTime: 5 min })`. `useAuth()` returns
`{ user, isLoading, can(permission), logout }`. `logout` calls the API, clears the **whole** query cache (nothing of this user stays in
memory) and navigates to `/login`.

### 7.6 Authorization in the UI

- `NAV` in `lib/admin/nav.ts` is **data**: each item lists the permission it needs; `canSee(item, can)` filters the menu.
- `RequirePermission` wraps admin pages and shows "You do not have access to this page".
- Buttons check `can("entry.delete")` and so on.
- **Hiding is only convenience**: the API returns 403 for anything the user may not do.

### 7.7 Authentication on the server (public pages)

`EditEntryLink` is a Server Component that reads `cookies()`, skips everything if there is no `access_token`, otherwise calls
`/api/v1/auth/me` (via `serverFetch` with the cookie, so never cached) and renders the pencil only for `entry.edit`. A guest's HTML
contains nothing about editing. Cost: the entry page is rendered per request (its data is still cached).

### 7.8 Forgot and reset password

`forgot-form.tsx` and `reset-form.tsx` post to `/api/v1/auth/forgot-password` and `/reset-password` (the invite link uses the same
page). The API always answers the same way (no account enumeration). In development the email is printed in the **API terminal**.

### 7.9 Gotchas

- Cookies are **host-based, not port-based**: another app on `localhost:3000` or `:3001` shares cookie names with this one.
- The login page is `ƒ` because it reads `searchParams`.
- `SESSION_KEY` is a shared constant so the login form and the provider agree on the cache key.

---

## Step 8: The admin console (client side)

- **Shell:** `AdminShell` = `AuthProvider` + `Guard`. Responsive: a sidebar on large screens, a menu panel on small ones. Sidebar styling uses plain headings and an accent-tinted active item.
- **Data:** `useQuery` with keys such as `["entries", sectionId, page, status]`; `placeholderData: previous` keeps the old page visible while the next loads.
- **Mutations:** `useAdminMutation` (`lib/admin/hooks.ts`) does the same for every save: run the request → **invalidate** affected query keys → optionally **purge the public cache** (`revalidatePublic`) → toast → `onSuccess`.
- **Forms:** react-hook-form with Zod schemas (`lib/admin/schemas.ts`). `applyApiError` (`lib/forms.ts`) maps the API's field errors (a 422) onto inputs.
- **Select/dropdowns:** `components/ui/select.tsx` wraps Radix Select; `FormSelect` connects it to react-hook-form; options are read from `<option>` children.
- **Tables:** `lib/admin/sort.ts` (`useTableSort`) + `SortTh` for click-to-sort; actions are `IconButton`s.
- **Modals:** native `<dialog>` (`components/ui/modal.tsx`); dropdowns inside it portal **into** the dialog.
- **Audit log:** `useInfiniteQuery` with a cursor ("Load more").
- **Tags input:** a small combobox with suggestions from existing tags.

---

## Step 9: Server Actions

`app/actions.ts` holds the only one:

```ts
"use server";
export async function revalidatePublicSite() {
  const cookie = (await cookies()).toString();
  const { data } = await serverFetch("/api/v1/auth/me", { cookie });      // who is calling? (the API decides)
  if (!data.user.permissions.includes("admin.access")) throw new Error("Not allowed");
  revalidateTag("content"); revalidateTag("settings");
}
```

- A Server Action is a **public HTTP endpoint**: anyone can POST to it, so it **authenticates and authorises inside**.
- It is called from the client in `useAdminMutation` (`revalidatePublic: true`). Failure never fails the admin's own save (`.catch(() => undefined)`).
- Why a Server Action here: the cache lives in the **web server**; the API cannot purge it.

---

## Step 10: SEO, theming and styling

- **Metadata:** root `generateMetadata` (title template, `metadataBase`, Open Graph), per-page `generateMetadata`, `robots`, `sitemap`.
- **Structured data:** the entry page injects JSON-LD (`<script type="application/ld+json">`, with `<` escaped).
- **Theme:** `data-theme` on `<html>`. An inline script in the root layout sets it from `localStorage` **before paint**; `ThemeToggle` reads it with `useSyncExternalStore` and saves the choice. `suppressHydrationWarning` on `<html>` allows the attribute to differ between server and client.
- **Design tokens:** CSS variables in `globals.css`; classes like `bg-surface`, `text-muted`. A theme change is made in one place.
- **Typography for content:** `.prose-content` styles the sanitized HTML from the API.

---

## Step 11: Errors and status codes

| Situation | What happens |
|---|---|
| Missing category/entry | `serverFetchOrNull` → `null` → `notFound()` → real **404** |
| API down | `serverFetch` retries once, then throws → nearest `error.tsx` ("Something went wrong") |
| Invalid slug (`/favicon.ico` as category) | API returns 422 → treated as not found |
| Unauthorized in the browser | `apiFetch` 401 → refresh once → retry → else `/login` |
| Server Action not allowed | throws; the mutation helper ignores purge failures |

**Why there is no `loading.tsx`:** a `loading.tsx` makes the route **stream**: the response (status **200**) starts before the page knows
whether the entry exists, so a later `notFound()` still returns 200 (a "soft 404", bad for SEO). Public pages resolve their data first.

---

## Step 12: Build, run and deploy

- `yarn build` prints the route table (Step 1.5) and type-checks and lints. Run it before shipping.
- **Environment at run time:** `API_URL`, `SITE_URL` (read when the server starts).
- **Self-hosting caveat:** the Data Cache and ISR pages are **per server instance** by default. With several instances, `revalidateTag` clears only the instance that handled it; use a shared cache handler (Redis/S3) or a CDN.
- **Docker plan (Phase 10):** `output: "standalone"`, multi-stage image, non-root user, run `node server.js`, set `HOSTNAME=0.0.0.0`.
- **Edge:** `middleware.ts` is small and fast by design (no DB calls). Newer Next.js versions rename the convention to `proxy`.

---

## Step 13: Bugs we hit and what they taught us

| Symptom | Cause | Lesson |
|---|---|---|
| Static routes (`/questions`) answered by `[category]` | stale dev route table after adding folders | restart `next dev` |
| Missing pages returned 200 | a shared `loading.tsx` made responses stream | no `loading.tsx` for pages that must 404 |
| `/favicon.ico` crashed a page | API answered 422 for an invalid slug | `serverFetchOrNull` treats 404 and 422 as "not found" |
| Silent refresh did nothing | `apiFetch` skipped retries for every `/auth/*` path, including `/auth/me` | an explicit `NO_REFRESH_RETRY` list |
| Random `Something went wrong` | the API restarted for a moment | one retry in `serverFetch` |
| 404 for `/_next/static/chunks/...` | two `next dev` servers wrote to the same `.next` folder | `NEXT_DIST_DIR` for a second server |
| Dropdown in a modal showed no value | Radix's hidden control reported `""` and wiped the form default | ignore `onValueChange("")` |
| Dropdown hidden behind a dialog | portal rendered outside the dialog's top layer | portal into the dialog |
| Page still showed the old database | `.env` changed but `tsx watch` does not reload `.env` | restart the API |
| Login "not loading" | wrong port (another app on 3000) / cookies shared by host | know your ports |

---

## Where to practise

1. Add a new public page (for example `/about`) with `generateMetadata` and ISR, and find it in the `next build` table.
2. Add a filter to `/questions` using `FilterLinks`.
3. Add an admin page: type in `lib/admin/types.ts`, a client component, a thin `app/admin/x/page.tsx`, a `NAV` entry.
4. Trace one login in the browser's Network tab (login → me → refresh) and match each call to the file that makes it.
5. Change an entry in the admin, then watch the public page update without waiting 60 seconds.

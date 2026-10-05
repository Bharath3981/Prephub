import { md, type CategoryDef, type Difficulty, type EntryDef } from "./types.js";

/** An interview question; `group` is the stage heading in the section's side panel. */
const nq = (
  group: string,
  slug: string,
  title: string,
  summary: string,
  difficulty: Difficulty,
  tags: string[],
  body: string,
  followUps: string[] = [],
  related: string[] = [],
): EntryDef => ({
  slug,
  title,
  summary,
  difficulty,
  tags,
  body: md(body.trim()),
  related: related.length ? related : undefined,
  meta: { group, ...(followUps.length && { followUps }) },
});

const G1 = "1. Fundamentals";
const G2 = "2. Routing and layouts";
const G3 = "3. Rendering and components";
const G4 = "4. Data fetching and caching";
const G5 = "5. Mutations, APIs and forms";
const G6 = "6. Performance, SEO and assets";
const G7 = "7. Security, auth and configuration";
const G8 = "8. Production and deployment";
const G9 = "9. Scenarios and trade-offs";

/** Next.js (App Router, version 15) interview questions, from basic to advanced. */
export const nextQuestions: CategoryDef[] = [
  {
    slug: "next-js",
    name: "Next.js",
    description: "",
    sections: [
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "Next.js interview questions from the basics to scenarios, with answers you can say out loud.",
        entries: [
          // ------------------------------------------------------------------ 1. Fundamentals
          nq(G1, "what-is-nextjs-why-use-it", "What is Next.js, and why use it over plain React?", "A React framework that adds routing, rendering, data and deployment.", "EASY", ["Basics"],
`**Short answer:** React is a UI library; **Next.js is a framework** built on it that supplies what you would otherwise assemble yourself.

What it adds:
- **File-based routing** and nested layouts.
- **Server rendering** (static, on-request, or incrementally refreshed) for speed and SEO.
- **React Server Components**, so less JavaScript reaches the browser.
- **Data fetching and caching** built in, plus **Server Actions** and **Route Handlers** for server code.
- Image, font and metadata optimisation, code splitting, and a production build.

**When I would not use it:** a small internal client-only tool behind a login, where SEO and first-load speed do not matter and a Vite SPA is simpler.`,
            ["What does a client-only React app lose compared to Next.js?", "Is Next.js a backend?"]),
          nq(G1, "nextjs-vs-vite-spa", "Next.js vs a plain React SPA (Vite)", "Server-rendered framework versus client-rendered app.", "EASY", ["Basics", "Rendering"],
`A Vite/CRA SPA ships an **empty HTML shell and a JavaScript bundle**; the browser downloads, runs it and then fetches data, so the first meaningful paint is **late** and crawlers see little.

Next.js sends **ready HTML** (rendered on the server or at build time), then **hydrates** it. Benefits: faster first paint, better **SEO**, smaller bundles with Server Components, and an integrated server layer.

Costs: a **server or serverless runtime** to run and understand, more concepts (server vs client components, caching), and framework conventions. Rule of thumb: **public, content or SEO-sensitive** sites → Next.js; **private dashboards** → either, and the SPA is the simpler choice.`),
          nq(G1, "app-router-vs-pages-router", "App Router vs Pages Router", "Server Components by default versus client pages with data functions.", "MEDIUM", ["Rendering", "Routing"],
`The **App Router** (§app/§) is built on **React Server Components**: components are server components by default, layouts nest, data is fetched with §async§ components and §fetch§, and you get streaming, Server Actions and route handlers.

The **Pages Router** (§pages/§) is the original: every page is a client-rendered component, with §getServerSideProps§ / §getStaticProps§ for data, and a single §_app§ wrapper.

New projects should use the App Router. Both can **coexist** during a migration. Key differences I would mention: nested layouts that keep state, per-segment loading and error files, Server Actions, and a different caching model.`,
            ["How would you migrate a big Pages app?", "Which APIs from the Pages Router no longer exist?"], ["nextjs-migrate-pages-to-app"]),
          nq(G1, "nextjs-project-structure", "How is a Next.js (App Router) project organised?", "app/, public/, special files and co-location.", "EASY", ["Basics", "Routing"],
`- **§app/§**: routes. A folder is a URL segment; a route exists only when it has **§page.tsx§** (or **§route.ts§** for an API).
- **Special files**: §layout.tsx§, §template.tsx§, §loading.tsx§, §error.tsx§, §not-found.tsx§, §global-error.tsx§.
- **§public/§**: static files served from §/§.
- **§next.config.ts§**: redirects, rewrites, headers, image domains, output mode.
- **§middleware.ts§** at the root.
- **Co-location**: components, tests and helpers can sit **next to** a page because only §page§ and §route§ files become routes. Private folders (§_components§) and route groups (§(marketing)§) organise without changing URLs.
- A **§src/§** folder is optional.`),
          nq(G1, "hydration-explained", "What is hydration?", "Attaching React's event handling to server-rendered HTML.", "MEDIUM", ["Rendering"],
`The server sends **HTML**. The browser shows it immediately, but it is **inert**: clicks do nothing yet. **Hydration** is React running in the browser, **matching its component tree to the existing HTML** and attaching event handlers and state, making it interactive.

Why it matters: hydration costs JavaScript download and execution time, so **less client JavaScript means faster interactivity**. That is the point of Server Components: they are rendered on the server and **never hydrated**.

A **hydration mismatch** happens when the server HTML differs from what the client renders first (see the hydration-errors question).`,
            ["What is selective hydration?", "What makes a component not need hydration?"], ["hydration-errors-causes"]),
          nq(G1, "ssr-ssg-isr", "SSR vs SSG vs ISR: what is the difference?", "When the HTML is produced: per request, at build time, or refreshed in the background.", "MEDIUM", ["Rendering", "ISR", "Caching"],
`- **SSG** renders **once at build time**: fastest and cacheable on a CDN, but stale until the next build.
- **SSR** renders on **every request**: always fresh and can be personalised, but slower and costlier.
- **ISR** is SSG that is **refreshed in the background** after a time (§revalidate: 60§) or **on demand** (§revalidateTag§): static speed with reasonably fresh content.

In the App Router these are results, not separate APIs: a route with no dynamic APIs and cached fetches is static; reading §cookies()§ or using §cache: "no-store"§ makes it dynamic.

Examples: docs and marketing → SSG; a logged-in dashboard → SSR; a blog or content site that editors update → **ISR with on-demand revalidation**.`,
            ["How do you revalidate on demand?", "Which fits a blog, which a dashboard?"], ["server-vs-client-components", "static-vs-dynamic-rendering"]),

          // ------------------------------------------------------------------ 2. Routing
          nq(G2, "nextjs-file-based-routing", "How does routing work in the App Router?", "Folders are segments; page.tsx makes them public.", "EASY", ["Routing"],
`The **folder structure is the route structure**. §app/blog/page.tsx§ serves §/blog§; §app/blog/first/page.tsx§ serves §/blog/first§. A folder without a §page§ file is not reachable.

Beyond that: **dynamic segments** (§[slug]§), **catch-all** (§[...parts]§), **optional catch-all** (§[[...parts]]§), **route groups** (§(group)§, no URL effect), **private folders** (§_name§), and §route.ts§ for HTTP handlers.

Navigation uses **§Link§** (client-side, with prefetching) and **§useRouter§** from §next/navigation§ (not §next/router§).`),
          nq(G2, "nextjs-dynamic-routes", "Dynamic routes and catch-all segments", "[id], [...slug] and [[...slug]].", "EASY", ["Routing"],
`§§§text
app/blog/[slug]/page.tsx        /blog/hello           params.slug = "hello"
app/shop/[...parts]/page.tsx    /shop/a/b             params.parts = ["a","b"]   (needs at least one)
app/docs/[[...parts]]/page.tsx  /docs and /docs/a/b   optional catch-all
§§§

In Next.js 15, §params§ (and §searchParams§) are **Promises**: §const { slug } = await params§.

Treat segments as **user input**: validate them, and return **§notFound()§** when the record does not exist so the status is a real 404. Use **§generateStaticParams§** to pre-build known values.`,
            ["How do you pre-render dynamic pages?", "What changed about params in Next.js 15?"]),
          nq(G2, "layouts-vs-templates", "Layouts vs templates", "A layout persists across navigation; a template re-mounts.", "MEDIUM", ["Routing", "Layouts"],
`A **layout** wraps its page and nested pages and is **not re-rendered or re-mounted** when you navigate between them: its **state is preserved** (a sidebar's scroll, an open menu). The **root layout** is required and renders §<html>§ and §<body>§. Layouts **nest**.

A **template** looks the same but creates a **new instance on every navigation**, so state resets and effects re-run. Use it for per-page enter animations, logging page views in an effect, or resetting a form.

Layouts **cannot read §searchParams§** or the current path directly (they do not re-render on navigation), so use a client component with §usePathname()§ for that.`),
          nq(G2, "route-groups-parallel-intercepting", "Route groups, parallel routes and intercepting routes", "Advanced routing features and when to use them.", "HARD", ["Routing"],
`- **Route groups** §(name)§: organise folders and apply **different layouts** to sibling routes **without changing the URL** (§(marketing)§ and §(app)§).
- **Parallel routes** (§@slot§): render **several pages in the same layout at once** (a dashboard with §@analytics§ and §@team§ panels), each with its own loading and error states.
- **Intercepting routes** (§(.)photo§, §(..)photo§): show another route **inside the current layout** (a photo opening in a **modal** over the feed) while a direct visit or refresh shows the full page. Often combined with parallel routes for modals that have shareable URLs.

I would reach for route groups often, parallel routes for complex dashboards, and intercepting routes for modal-with-URL patterns.`),
          nq(G2, "link-prefetching-navigation", "How does Link work, and what is prefetching?", "Client-side navigation that loads pages ahead of time.", "MEDIUM", ["Routing", "Performance"],
`§<Link href="/x">§ navigates **without a full page reload**: Next.js fetches the new route's payload and swaps it in, keeping shared layouts mounted.

**Prefetching**: when a link **enters the viewport** (in production), Next.js loads that route in the background, so clicking feels instant. Static routes are prefetched fully; dynamic routes up to the nearest **loading boundary**. Disable with §prefetch={false}§ for huge link lists.

For code-driven navigation: §router.push§, §router.replace§, §router.refresh()§ (re-fetch server data for the current route) in client code from §next/navigation§; §redirect()§ in server code. Use a real §<a>§ only for external links.`),
          nq(G2, "loading-error-not-found", "What do loading.tsx, error.tsx and not-found.tsx do?", "Built-in UI for waiting, failing and missing.", "MEDIUM", ["Routing", "Errors"],
`- **§loading.tsx§**: wraps the page in a **Suspense** boundary; the fallback shows **instantly** while the route's data loads (**streaming**).
- **§error.tsx§**: a **client component** error boundary for the segment; it receives §error§ and §reset()§ (retry). §global-error.tsx§ covers the root layout.
- **§not-found.tsx§**: rendered when you call **§notFound()§** (or nothing matches), with a **404** status.

Gotcha: a §loading.tsx§ makes the route **stream**, so the **200 status is sent before** your data is known; a later §notFound()§ cannot change it. If a page must return a true 404 (SEO), avoid a loading file for it or check existence before streaming.`,
            ["Why can a missing page still return 200?", "Where would you put an error boundary for just one widget?"], ["streaming-and-404-status"]),
          nq(G2, "params-searchparams-async", "What changed with params and searchParams in Next.js 15?", "They are Promises now.", "MEDIUM", ["Routing", "Next.js 15"],
`In Next.js 15, **§params§ and §searchParams§ are asynchronous**. You must §await§ them:

§§§tsx
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string }> }) {
  const { id } = await params;
  const { q } = await searchParams;
}
§§§

Why: it lets Next.js **start rendering before the request data is available** and makes the cost of dynamic access explicit. Reading §searchParams§ (like §cookies()§ and §headers()§) makes the page **dynamic**. In client components use the §use()§ hook or §useParams()§ / §useSearchParams()§. A codemod (§npx @next/codemod§) migrates old code.`),

          // ------------------------------------------------------------------ 3. Rendering
          nq(G3, "server-vs-client-components", "Server Components vs Client Components", "Where code runs, and what it can do.", "MEDIUM", ["Rendering", "Server Components"],
`**Server Components** (the default) run **only on the server**. They can be §async§, read a database or secrets directly, and their code and dependencies are **never sent to the browser**. They cannot use state, effects, browser APIs or event handlers.

**Client Components** (§"use client"§ at the top) are **also hydrated in the browser**, so they can use state, effects and handlers.

Rules of thumb: keep **pages, data fetching and static UI on the server**; push §"use client"§ **down** to small interactive leaves (a menu, a form). Server → client props must be **serialisable** (no functions). A client component **cannot import** a server component, but can receive one as **§children§**.`,
            ["Can a client component render a server component?", "What does 'use client' really mark?"], ["ssr-ssg-isr", "use-client-boundary"]),
          nq(G3, "use-client-boundary", "What exactly does \"use client\" do?", "It marks a module boundary, not a single component.", "MEDIUM", ["Rendering", "Server Components"],
`§"use client"§ declares a **boundary in the module graph**: that file **and everything it imports** become part of the **client bundle**. You do not need it in every client file, only at the **entry point** of a client subtree.

Consequences:
- Putting it **high in the tree** pulls a lot of code to the browser. Put it **on leaf components**.
- Imported **libraries that use hooks** need a client boundary (wrap them in a small client component).
- Context providers are client components; wrap §children§ so the rest can stay server-rendered.
- A shared helper imported by both sides runs in both environments: keep server-only code out of it (the **§server-only§** package makes accidental imports fail at build time).
- The directive does **not** mean "render only in the browser": client components are still **pre-rendered to HTML on the server**.`),
          nq(G3, "server-component-as-children", "How can a client component contain server components?", "Pass them as children or props.", "HARD", ["Rendering", "Server Components"],
`A client component cannot **import** a server component (that would pull it into the client bundle). But it can **receive one as a prop**, because the server component is already rendered on the server and arrives as an opaque payload.

§§§tsx
// layout.tsx (server)
<Modal>               {/* client component: handles open/close state */}
  <ServerCart />      {/* server component passed as children: still rendered on the server */}
</Modal>
§§§

This **composition** pattern keeps interactivity (client) and heavy or secret-using content (server) separate. It also explains why context providers wrap §{children}§ in the root layout without making the whole app client-side.`),
          nq(G3, "static-vs-dynamic-rendering", "Static vs dynamic rendering: how does Next.js decide?", "Dynamic APIs and uncached fetches opt a route into per-request rendering.", "MEDIUM", ["Rendering"],
`A route is **static** (rendered at build time or cached) unless it uses something that depends on the **request**: **dynamic APIs** (§cookies()§, §headers()§, §searchParams§, §connection()§) or fetches with **§cache: "no-store"§** / §revalidate: 0§. Then it is **dynamic** (rendered per request). You can force with route options: §export const dynamic = "force-dynamic"§ or §"force-static"§.

The §next build§ output shows each route: **○** static, **●** SSG with params, **ƒ** dynamic.

Principle: **stay static as long as possible** and **isolate** dynamic parts (a small component inside Suspense) so one personalised detail does not make a whole page dynamic.`,
            ["How can one cookie read make a whole page dynamic?", "How do you keep most of a page static?"], ["partial-prerendering"]),
          nq(G3, "streaming-suspense-nextjs", "What is streaming and why does it help?", "Send the shell first, fill slow parts in as they finish.", "MEDIUM", ["Rendering", "Suspense"],
`Without streaming the server must finish **all** data before sending any HTML, so one slow query delays everything. With **streaming**, the server sends the **page shell immediately**, and **Suspense boundaries** (or §loading.tsx§) stream each slow section in when it resolves.

§§§tsx
<Suspense fallback={<StatsSkeleton />}>
  <Stats />          {/* async server component: streamed when ready */}
</Suspense>
§§§

Benefits: better **TTFB and first paint**, no all-or-nothing wait, independent slow parts. Trade-offs: the **HTTP status is sent first** (so a later §notFound()§/redirect cannot change it), and layout shift if fallbacks do not match the final size.`, [], ["streaming-and-404-status"]),
          nq(G3, "partial-prerendering", "What is Partial Prerendering (PPR)?", "A static shell with dynamic holes, in one response.", "HARD", ["Rendering", "Caching"],
`Traditionally a route is **entirely static or entirely dynamic**. **PPR** combines them: Next.js **prerenders a static shell** at build time (layout, nav, product info) and leaves **dynamic holes** (cart, personalised banner) wrapped in **Suspense**. The static shell is served instantly from the edge, and the dynamic parts **stream in** on the same request.

You mark the dynamic parts simply by using dynamic APIs inside Suspense boundaries. It is the logical end of "isolate the dynamic part". Availability depends on the version (experimental in 15, evolving into the **Cache Components / §use cache§** model in later releases), so I would check the current docs before relying on it.`),
          nq(G3, "hydration-errors-causes", "What causes hydration errors and how do you fix them?", "Server HTML and the first client render must match.", "MEDIUM", ["Rendering", "Debugging"],
`A **hydration mismatch** means the HTML from the server differs from what React renders on the client's first pass.

Common causes:
- Using **§Date.now()§, §Math.random()§** or locale/time-zone formatting during render.
- Reading **§window§, §localStorage§** or screen size during render (only exists in the browser).
- **Invalid HTML nesting** (a §<div>§ inside a §<p>§, a §<a>§ in an §<a>§).
- Browser extensions injecting markup.

Fixes: compute browser-only values in **§useEffect§** (after hydration) or with §useSyncExternalStore§; render the same placeholder first; format dates with a **fixed locale/time zone** or on the server; fix the HTML nesting; for an unavoidable single difference use **§suppressHydrationWarning§** on that element (as done for the theme attribute).`),
          nq(G3, "generate-static-params-dynamicparams", "generateStaticParams and dynamicParams", "Pre-build dynamic pages and control unknown ones.", "MEDIUM", ["Rendering", "Routing"],
`§generateStaticParams§ returns the list of param values to **pre-render at build time** for a dynamic route. For a URL **not** in the list:
- default (§dynamicParams = true§): rendered **on demand at first request**, then **cached**.
- §dynamicParams = false§: returns **404**.

Returning an **empty array** still makes the route cacheable: every page is built lazily on first visit and then served from cache (and refreshed with ISR). This is handy when there are too many pages to build up front or content changes often.

Parent params are available to child routes, so nested dynamic routes can pre-build top-down. Pair it with §revalidate§ or tags for freshness.`),

          // ------------------------------------------------------------------ 4. Data and caching
          nq(G4, "fetching-in-server-components", "How do you fetch data in the App Router?", "async components, fetch or direct database access.", "EASY", ["Data fetching"],
`In a **Server Component** you simply make it §async§ and §await§ the data:

§§§tsx
export default async function Posts() {
  const res = await fetch("https://api.example.com/posts", { next: { revalidate: 60 } });
  const posts = await res.json();
  return <PostList posts={posts} />;
}
§§§

You can also query a **database or ORM directly** (the code never reaches the browser). Fetch **where the data is needed**; start independent requests together (§Promise.all§) to avoid **waterfalls**. Handle failure with §error.tsx§ and missing data with §notFound()§.

On the **client** (interactive, user-specific or frequently changing data) use **TanStack Query/SWR** or pass initial data from the server.`,
            ["How do you avoid request waterfalls?", "When fetch on the client instead?"]),
          nq(G4, "nextjs-caching-layers", "What caching layers does Next.js have?", "Request memoization, Data Cache, Full Route Cache and Router Cache.", "HARD", ["Caching", "Rendering"],
`1. **Request memoization**: identical §fetch§ calls within **one render** run once (so §generateMetadata§ and the page share a request). Per request, in memory.
2. **Data Cache**: fetch results stored **on the server across requests and deploys**, until revalidated (§revalidate§, tags).
3. **Full Route Cache**: the rendered **HTML and RSC payload** of **static** routes, built at build time or by ISR.
4. **Router Cache**: the **browser's** in-memory cache of visited and prefetched route payloads, for instant back/forward.

Invalidate with §revalidateTag§ / §revalidatePath§ (clears Data and Full Route caches for the affected pages), §router.refresh()§ for the Router Cache.

In **Next.js 15** the defaults became **less aggressive**: §fetch§ is **not cached by default** and the router cache's stale time for pages is 0, which removed many "why is it stale?" surprises.`,
            ["What changed about caching in Next.js 15?", "How do you clear each layer?"], ["fetch-cache-defaults-next15", "router-cache-staleness"]),
          nq(G4, "fetch-cache-defaults-next15", "What are the fetch caching defaults in Next.js 15?", "Not cached unless you opt in.", "HARD", ["Caching", "Next.js 15"],
`Next.js 13-14 cached **GET fetches by default** (§force-cache§), which surprised many people. **Next.js 15 reversed it**: a §fetch§ is **not cached unless you opt in**, and GET Route Handlers are not cached by default either.

Opt in per request:
- §fetch(url, { cache: "force-cache" })§
- §fetch(url, { next: { revalidate: 60, tags: ["posts"] } })§

or per route: §export const revalidate = 60§, §export const fetchCache§, §dynamic = "force-static"§.

Because uncached fetches are fine for dynamic routes, the practical advice is: **decide caching explicitly** for every data source (time-based, tagged, or none) and **tag** anything you will want to purge on demand. Also remember request memoization still dedupes identical fetches within one render.`),
          nq(G4, "revalidate-time-vs-on-demand", "Time-based vs on-demand revalidation", "Refresh after N seconds, or the moment data changes.", "MEDIUM", ["Caching", "ISR"],
`**Time-based**: data is reused for N seconds; after that the **next request** gets the stale copy while a fresh one is generated in the background (**stale-while-revalidate**). Simple, but content can be old up to N seconds.

**On-demand**: after a write, **purge** what changed: §revalidateTag("posts")§ (everything labelled "posts") or §revalidatePath("/blog")§, typically inside a **Server Action** or Route Handler.

Best practice: **combine** them: a modest time window as a safety net plus on-demand purges for instant freshness. Remember that an on-demand endpoint is **public**, so authenticate it (a secret token for a webhook, a session check in an action).`),
          nq(G4, "revalidatetag-vs-revalidatepath", "revalidateTag vs revalidatePath", "Purge by label or by URL.", "MEDIUM", ["Caching"],
`- **§revalidatePath("/blog/hello")§** invalidates the cache for **one route** (or a layout with a second argument). Easy, but you must know every path affected.
- **§revalidateTag("posts")§** invalidates **every cached fetch labelled** with that tag, across all routes that use it. **More precise and scalable**: one change to a post can affect the list, the detail, the sitemap and a related-posts widget.

Tag fetches when you write them (§next: { tags: ["posts", "post:" + id] }§). Granular tags (§post:42§) avoid purging more than needed; broad tags (§content§) are simpler. After revalidation the next visit regenerates the page; it does not rebuild eagerly.`),
          nq(G4, "request-memoization-metadata", "Why can generateMetadata and the page both call fetch without doing it twice?", "Request memoization dedupes identical fetches in one render.", "MEDIUM", ["Caching", "SEO"],
`During a single server render, Next.js **memoizes** identical §fetch§ calls (same URL and options). So §generateMetadata§ and the page component can both call §getPost(slug)§ and the network request happens **once**.

It lasts only for that render and applies to §fetch§ (and functions wrapped in React's **§cache()§**, which you use for database calls or non-fetch sources). It is **not** the persistent Data Cache.

Practical consequence: write simple, **self-contained data functions** and call them wherever needed instead of drilling data through props just to avoid duplicate requests.`),
          nq(G4, "parallel-vs-sequential-fetching", "Parallel vs sequential data fetching", "Avoid waterfalls.", "MEDIUM", ["Data fetching", "Performance"],
`A **waterfall** is when request B waits for request A although it does not depend on it.

§§§tsx
// Sequential: total = a + b
const user = await getUser();
const posts = await getPosts();

// Parallel: total = max(a, b)
const [user, posts] = await Promise.all([getUser(), getPosts()]);
§§§

Sequential is correct only when the second request **needs the first result** (posts for that user id). Other tools: start promises early and §await§ later; split slow parts into **separate Suspense components** so each fetches in parallel and streams; **preload** data in a parent. Also dedupe with memoization. Check the **network panel** and server timings for accidental waterfalls, including nested components that each fetch in turn.`),
          nq(G4, "client-vs-server-data-fetching", "When should you fetch on the client instead of the server?", "Interactivity, user state and live updates.", "MEDIUM", ["Data fetching"],
`**Prefer the server** for initial page data: no loading spinners, secrets stay hidden, fewer client requests, great for SEO and caching.

**Fetch on the client** (TanStack Query, SWR) when data is:
- **Highly interactive**: filters, infinite scroll, polling, optimistic updates.
- **User-specific behind a login** where caching shared HTML makes no sense (an admin console).
- **Live**: refetch on focus, real-time.
- Triggered by **user events** after load.

Hybrid: render the first page of data on the server and **hydrate it into the query cache** so the client takes over without a flash. In PrepHub the public pages are server-fetched and cached, while the admin console uses client queries with invalidation after each change.`),
          nq(G4, "router-cache-staleness", "What is the Router Cache and why might a page look stale?", "The browser remembers visited and prefetched routes.", "HARD", ["Caching"],
`The **Router Cache** lives **in the browser memory** for the session. It stores the RSC payload of routes you visited or prefetched so back/forward and repeat navigations are instant.

Symptom: you change data (a Server Action or another tab) and navigating to a page still shows **old** content.

Fixes:
- After a mutation call **§revalidatePath/Tag§** inside the Server Action (it also invalidates the Router Cache for the affected routes) or **§router.refresh()§** on the client.
- In **Next.js 15**, the default **stale time for page segments is 0** (dynamic data is refetched on navigation; layouts and loading states are still reused, and back/forward restores).
- Configure with §experimental.staleTimes§ if needed.

A hard refresh bypasses it, which is a good first diagnostic for "is this a client-side cache problem?".`),

          // ------------------------------------------------------------------ 5. Mutations and APIs
          nq(G5, "server-actions", "What are Server Actions?", "Async functions that run on the server, called from forms or events.", "MEDIUM", ["Server Actions", "Forms"],
`A **Server Action** is an async function marked **§"use server"§**. Used as a form's §action§, it submits to the server (even **without JavaScript**, progressive enhancement); from a client component you can call it in an event handler.

§§§tsx
"use server";
export async function createPost(formData: FormData) {
  await requireUser();                                   // authenticate and authorise INSIDE
  const data = PostSchema.parse(Object.fromEntries(formData));   // validate
  await db.post.create({ data });
  revalidateTag("posts");
}
§§§

Benefits: no hand-written API route, type-safe calls, automatic integration with caching (revalidate in the same function). **Security caveat:** every action is a **public HTTP endpoint**, so authenticate, authorise and validate inside it.`,
            ["How do you secure a Server Action?", "Server Action vs Route Handler?"], ["server-actions-security", "route-handlers-vs-server-actions"]),
          nq(G5, "server-actions-security", "How do you secure Server Actions?", "They are public endpoints.", "HARD", ["Server Actions", "Security"],
`Next.js generates a **POST endpoint** for each action; anyone who finds its id can call it, so **never assume only your form calls it**.

Checklist:
1. **Authenticate** inside the action (read the session/cookie) and **authorise** the specific operation and **object** (ownership), not just "is logged in".
2. **Validate all input** with a schema (Zod): FormData is untrusted.
3. **Do not trust hidden fields** or client-passed ids/roles.
4. **CSRF**: Next.js compares the **Origin** header with the host and actions are POST-only; keep cookies **SameSite**; configure §allowedOrigins§ if behind a proxy.
5. Return **safe error messages**; never leak internals.
6. Treat **closed-over variables** carefully: Next.js encrypts them, but do not capture secrets needlessly.
7. **Rate limit** sensitive actions.
8. Only **exports** from a "use server" file become endpoints: keep helpers out of it.

Example from PrepHub: the "purge the public cache" action first asks the API who the caller is and requires an admin permission.`),
          nq(G5, "route-handlers-vs-server-actions", "Route Handlers vs Server Actions", "An HTTP API versus RPC-style mutations.", "MEDIUM", ["API", "Server Actions"],
`**Route Handlers** (§app/api/x/route.ts§) export §GET§, §POST§… and give you a real **HTTP endpoint** with full control of the request and response. Use for: **webhooks**, third-party callbacks, public APIs, mobile apps or other clients, file streaming, non-React consumers.

**Server Actions** are functions called from your React UI: less boilerplate, typed arguments, tight caching integration, progressive enhancement. Use for: **your own forms and buttons** that mutate data.

Rule of thumb: **UI-to-server mutations → Server Actions; anything other clients call → Route Handlers.** If a separate backend (Express) already exists, you may need neither: proxy with a **rewrite** or call it from Server Components.`),
          nq(G5, "forms-useactionstate-useformstatus", "How do forms work with useActionState and useFormStatus?", "Pending state and results without manual state plumbing.", "MEDIUM", ["Forms", "Server Actions"],
`§§§tsx
"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

const [state, formAction] = useActionState(createPost, { error: null });   // state = the action's last return value

<form action={formAction}>
  <input name="title" />
  {state.error && <p role="alert">{state.error}</p>}
  <SubmitButton />
</form>

function SubmitButton() {
  const { pending } = useFormStatus();          // must be rendered INSIDE the form
  return <button disabled={pending}>{pending ? "Saving…" : "Save"}</button>;
}
§§§

Return **validation errors as data** from the action (§{ error }§) instead of throwing, so the form can show them; throw only for unexpected failures. The form works **before hydration** (progressive enhancement) and stays accessible.`),
          nq(G5, "optimistic-updates-useoptimistic", "What is useOptimistic?", "Show the expected result immediately, reconcile afterwards.", "HARD", ["Forms", "React"],
`**Optimistic UI** updates the screen **before** the server confirms, so the app feels instant. §useOptimistic(state, reducer)§ gives you a temporary copy of state to render while an action is pending; when the action finishes, the **real state replaces it** (and if it failed, the optimistic change disappears).

§§§tsx
const [optimisticLikes, addLike] = useOptimistic(likes, (current, delta: number) => current + delta);
async function onLike() {
  addLike(1);              // instantly shows +1
  await likeAction();      // real update; revalidation brings the true value
}
§§§

Use it for likes, todos, chat messages. Always handle **failure** (revert and tell the user) and keep the server as the **source of truth**.`),
          nq(G5, "file-uploads-nextjs", "How would you handle file uploads in Next.js?", "Direct-to-storage with presigned URLs usually wins.", "MEDIUM", ["API", "Security"],
`Options:
1. **Server Action / Route Handler receiving FormData**: simple, but the file **passes through your server** (body-size limits, memory, serverless time limits).
2. **Direct upload to object storage (S3) with a presigned URL**: the server authorises and **issues a short-lived URL**, the browser uploads straight to storage, and a callback or event records it. **Best for large files.**

Either way: **validate** type and size server-side (never trust the client file name or MIME type), generate your own **keys**, store files **outside** the app filesystem (serverless instances are ephemeral), **scan or process asynchronously**, and serve through a CDN. Configure body size limits (§serverActions.bodySizeLimit§) deliberately.`),

          // ------------------------------------------------------------------ 6. Performance, SEO and assets
          nq(G6, "nextjs-image-font-optimisation", "How does Next.js optimise images and fonts?", "next/image and next/font remove common performance mistakes.", "EASY", ["Performance", "Assets"],
`**§next/image§**: serves **resized, modern-format** (WebP/AVIF) images for the requesting device, **lazy-loads** by default, and **reserves space** (width/height or §fill§) to prevent **layout shift (CLS)**. Use §priority§ for the **main (LCP) image**, §sizes§ for responsive layouts, and allow remote domains in §images.remotePatterns§.

**§next/font§**: downloads fonts **at build time** and serves them from your own domain: **no extra request** to Google Fonts, **no layout shift**, with an automatic fallback font metric match.

Both improve **Core Web Vitals** with almost no effort.`),
          nq(G6, "core-web-vitals-nextjs", "How do you improve Core Web Vitals in a Next.js app?", "LCP, INP and CLS.", "MEDIUM", ["Performance"],
`- **LCP** (largest contentful paint): server-render or statically generate; **§priority§ on the hero image**; fast data (cache, CDN); preload fonts with §next/font§; avoid blocking scripts.
- **INP** (interaction responsiveness): ship **less JavaScript** (Server Components, small client islands), split code with §next/dynamic§, avoid heavy work in event handlers, use transitions for non-urgent updates.
- **CLS** (layout shift): give images and embeds **dimensions**, reserve space for ads and fallbacks, use §next/font§.

Tools: **Lighthouse**, **PageSpeed Insights**, §useReportWebVitals§ for real-user data, the bundle analyzer, and the React Profiler. Measure **real users** (field data), not just a fast laptop.`),
          nq(G6, "metadata-seo-nextjs", "How do you handle SEO and metadata?", "generateMetadata, sitemap, robots and structured data.", "MEDIUM", ["SEO"],
`- **§export const metadata§** (static) or **§generateMetadata§** (dynamic, per page) set **title, description, canonical, Open Graph and Twitter** tags.
- **§app/sitemap.ts§** and **§app/robots.ts§** generate those files from code (a sitemap can list every entry from your API).
- **JSON-LD** structured data in a §<script type="application/ld+json">§ (escape §<§).
- **Real status codes**: §notFound()§ gives a true 404; redirects for moved pages.
- **Canonical URLs** to avoid duplicates; sensible **semantic HTML** and headings.
- Server-rendered HTML means crawlers see content without running JavaScript.

Things that hurt SEO: client-only content, soft 404s (200 for missing pages), slow LCP, blocking §noindex§ left from staging.`),
          nq(G6, "dynamic-import-code-splitting", "How do you split code and lazy-load components?", "next/dynamic and React.lazy.", "MEDIUM", ["Performance"],
`Next.js already **splits code per route**. For heavy components inside a page (a chart, a rich-text editor, a map) load them **only when needed**:

§§§tsx
import dynamic from "next/dynamic";
const Chart = dynamic(() => import("./Chart"), { loading: () => <p>Loading chart…</p>, ssr: false });
§§§

§ssr: false§ skips server rendering for browser-only libraries (must be used inside a **client component**). §React.lazy§ with Suspense does the same without options. Also dynamic-import **libraries** inside event handlers (§await import("pdf-lib")§).

Check results with **@next/bundle-analyzer**, and keep an eye on first-load JS per route in the §next build§ output.`),
          nq(G6, "reduce-bundle-size", "How would you reduce a large JavaScript bundle?", "Measure, then remove or defer.", "MEDIUM", ["Performance"],
`1. **Analyse**: §@next/bundle-analyzer§ and the build's first-load JS table.
2. **Move work to the server**: convert components to **Server Components**; keep §"use client"§ on leaves.
3. **Dynamic imports** for heavy, rarely-used widgets.
4. **Replace heavy dependencies** (moment → date-fns/Intl, lodash → native or per-function imports); prefer tree-shakeable libraries and **named imports**.
5. **Configure** §optimizePackageImports§ for big icon/UI libraries.
6. Avoid importing **server-only code** into client components.
7. Drop unused polyfills and duplicated packages (check lockfile).
8. Use **images and fonts** properly, and load third-party scripts with §next/script§ (§lazyOnload§).

Set a **performance budget** in CI so regressions are caught.`),
          nq(G6, "third-party-scripts", "How do you load third-party scripts?", "next/script and its strategies.", "EASY", ["Performance"],
`Use **§next/script§** instead of raw §<script>§ tags:

§§§tsx
<Script src="https://example.com/analytics.js" strategy="afterInteractive" />
§§§

Strategies: **§beforeInteractive§** (critical, before hydration: rare), **§afterInteractive§** (default: soon after hydration, for analytics and tag managers), **§lazyOnload§** (idle time, chat widgets), **§worker§** (off the main thread, experimental). Add §onLoad§/§onError§ callbacks. Be skeptical of third-party code: it hurts INP, adds privacy risk and can break your CSP.`),
          nq(G6, "streaming-and-404-status", "Why can a missing page return HTTP 200, and how do you fix it?", "Streaming sends the status before the data is known.", "HARD", ["Rendering", "SEO"],
`When a route uses **streaming** (a §loading.tsx§ or Suspense around the data), Next.js **sends the response headers and shell immediately** with status **200**. If the data then turns out to be missing and you call §notFound()§, the 404 UI renders, but the **status is already 200**: a **soft 404**, bad for SEO (search engines may index an empty page).

Fixes:
- **Resolve the existence check before any streaming**: await the primary data in the page (outside Suspense) and call §notFound()§ there.
- Avoid a segment-level **§loading.tsx§** on pages that must return true 404s, using local Suspense for secondary content instead.
- Verify with §curl -I§ on a bad URL.

I hit exactly this in PrepHub: removing the shared §loading.tsx§ from the public pages made missing pages return a real 404.`,
            ["How would you test status codes?"], ["loading-error-not-found"]),

          // ------------------------------------------------------------------ 7. Security, auth, config
          nq(G7, "nextjs-middleware", "What can Next.js middleware do, and what should it not do?", "Code that runs before a request is handled.", "MEDIUM", ["Middleware", "Security"],
`**Middleware** (§middleware.ts§ at the project root, matching paths via §config.matcher§) runs **before** routing, close to the user (edge-style runtime). It can **redirect, rewrite, set headers/cookies**, or respond directly: auth gating, localisation, A/B tests, bot blocking.

Keep it **small and fast**: limited runtime APIs, no heavy libraries, **no database calls**. A quick "does a session cookie exist?" check is fine as a **convenience**.

It is **not a security boundary**: it cannot fully verify sessions cheaply, and (past vulnerabilities showed) it must not be your **only** protection. Enforce authorisation **where data is accessed** (server components, actions, route handlers, the API). Note: newer versions rename the file convention to §proxy§; the idea is the same.`,
            ["Why shouldn't auth rely only on middleware?", "What is the matcher for?"], ["protect-routes-and-data"]),
          nq(G7, "authentication-nextjs-approach", "How would you implement authentication in Next.js?", "Cookie sessions, server-side checks, a library or your own API.", "MEDIUM", ["Authentication", "Security"],
`A robust pattern:
1. **Login** (Server Action or API) verifies credentials and sets an **httpOnly, Secure, SameSite** cookie (session id or short-lived JWT + refresh).
2. **Middleware** does a cheap presence check and redirects visitors to login.
3. **Server code** (a **data access layer**, §getCurrentUser()§) **verifies the session** and the **permission** for each request.
4. The UI hides what the user cannot do, but the **server enforces** it.

Libraries: **Auth.js**, Clerk, Lucia, Supabase Auth, or your own backend (as in PrepHub, where the Express API issues cookies and the site proxies to it). Consider **CSRF** (SameSite, Origin checks), **token refresh** (single-flight), **logout** invalidating server-side state, and **open redirects** after login (validate §next§).`, [], ["jwt-cookie-authentication"]),
          nq(G7, "protect-routes-and-data", "How do you protect routes and data properly?", "Authorise at the data layer, not only at the edge.", "HARD", ["Authentication", "Security"],
`Layers, from convenience to enforcement:

1. **Middleware**: redirect unauthenticated visitors (UX and cheap protection).
2. **Layouts/pages**: check the session in a server component and redirect/§notFound()§.
3. **Data access layer (DAL)**: every function that reads or writes sensitive data **verifies the user and the permission itself** (§getInvoice(id)§ checks ownership). This is the real enforcement, and it protects **Server Actions and Route Handlers** too.
4. **The API/database**: row-level rules or scoped queries.

Why not only layouts? A layout does not re-render on navigation, and **actions/handlers are reachable directly**, so a missing check there is a hole (a common IDOR). Return **404 vs 403** deliberately, use **§server-only§** to keep secrets out of client bundles, and **test** by calling endpoints as the wrong user.`),
          nq(G7, "env-variables-next-public", "How do environment variables work in Next.js?", "Server-only by default; NEXT_PUBLIC_ goes to the browser.", "EASY", ["Config", "Security"],
`Next.js loads §.env§, §.env.local§, §.env.development§ and §.env.production§ (the **§.local§** file is git-ignored). Read with §process.env.NAME§.

- Variables **without a prefix** exist **only on the server**.
- Variables starting with **§NEXT_PUBLIC_§** are **inlined into the browser bundle at build time**, visible to everyone: **never put secrets there**.
- Because public values are inlined at **build** time, changing them needs a **rebuild**; server-side values are read at **run time**.

Validate required variables at start-up (Zod), commit a §.env.example§, and use the **§server-only§** package to keep server modules from being imported into client code.`, [], ["cfg-build-time-vs-runtime"]),
          nq(G7, "rewrites-vs-redirects", "Rewrites vs redirects (and proxying an API)", "Change the URL, or serve other content under the same URL.", "MEDIUM", ["Config", "Routing"],
`- **Redirect**: the browser is told to **go to a different URL** (301/308 permanent, 302/307 temporary); the address bar changes. Use for moved pages and canonicalisation.
- **Rewrite**: the **URL stays**, but content is served from another path or an **external origin**. Use for **proxying an API** (§/api/*§ → §http://localhost:5001/api/*§), gradual migrations, vanity URLs.

Both live in §next.config.ts§ (§redirects()§, §rewrites()§) or middleware.

Proxying through a rewrite means the browser talks to **one origin**: **no CORS** configuration and the backend's **cookies become first-party**. That is how PrepHub connects its Next.js site to its Express API.`),
          nq(G7, "security-headers-csp-nextjs", "How do you add security headers and a Content Security Policy?", "headers() in config or middleware, with nonces for CSP.", "HARD", ["Security"],
`Set headers globally with §headers()§ in §next.config§ (or in middleware): **§Strict-Transport-Security§**, **§X-Content-Type-Options: nosniff§**, **§X-Frame-Options§/frame-ancestors**, **§Referrer-Policy§**, **§Permissions-Policy§**.

A **Content Security Policy** restricts where scripts, styles and connections may come from, limiting XSS damage. Next.js inline scripts need a policy: use **nonces** — middleware generates a random nonce per request, sets it in the CSP header (§script-src 'nonce-…' 'strict-dynamic'§), and Next.js applies it to its scripts. Nonce-based CSP makes pages **dynamic** (a nonce per request), which is a trade-off versus static caching. Start in **report-only** mode, fix violations, then enforce.`),
          nq(G7, "cors-in-nextjs", "How do you handle CORS in Next.js?", "Usually you avoid it with a proxy; otherwise set headers.", "MEDIUM", ["Security", "API"],
`CORS only matters when a **browser on another origin** calls your endpoint. Options:

- **Avoid it**: serve the frontend and API from the **same origin** (Route Handlers, or a **rewrite** proxying to your backend).
- For public Route Handlers, add headers (§Access-Control-Allow-Origin§ with an **allowlist**, §Allow-Methods§, §Allow-Headers§) and **handle §OPTIONS§** preflight.
- Never use §*§ together with credentials; keep the origin list explicit.

Server Components and Server Actions are called from your own pages (same origin), so they do not need CORS. Remember CORS does not protect an API from non-browser clients, so keep real authentication.`),

          // ------------------------------------------------------------------ 8. Production
          nq(G8, "build-output-deploy-options", "How do you deploy a Next.js app?", "Vercel, a Node server, containers or static export.", "MEDIUM", ["Deployment"],
`§next build§ compiles and prerenders; §next start§ runs the production server.

Options:
- **Vercel**: first-class support for everything (ISR, middleware, image optimisation, edge).
- **Self-host a Node server** (EC2, ECS/Fargate, Kubernetes) with §next start§ behind a load balancer; use **§output: "standalone"§** for a small container.
- **Static export** (§output: "export"§): plain HTML/JS for hosting on S3/CDN, but **no** server features (no ISR, Server Actions, middleware, dynamic routes without params).
- **Other platforms** with adapters (Netlify, Cloudflare, AWS Amplify, SST/OpenNext).

Checklist: environment variables, health checks, a **shared cache** if running several instances, image optimisation capacity, logging to stdout, graceful shutdown, and CI running §next build§ (type checks and lint).`),
          nq(G8, "docker-standalone-output", "How do you containerise a Next.js app?", "Standalone output and a multi-stage Dockerfile.", "MEDIUM", ["Deployment", "Docker"],
`Set **§output: "standalone"§** in §next.config§: the build traces only the files needed and produces a self-contained server (§.next/standalone/server.js§) with minimal §node_modules§, ideal for small images.

§§§dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
CMD ["node", "server.js"]
§§§

Remember: read server-side env at **run time** (one image for all environments), expose a **health endpoint**, handle **SIGTERM**, and set §HOSTNAME=0.0.0.0§ and the port. Public (§NEXT_PUBLIC_§) values are baked at build time.`, [], ["docker-multistage-builds"]),
          nq(G8, "self-hosting-caching-multiple-instances", "What caching problems appear when self-hosting several instances?", "The data cache is per instance by default.", "HARD", ["Deployment", "Caching"],
`By default, ISR pages and the **Data Cache** are stored on **each server's local disk/memory**. With several instances behind a load balancer:
- A **revalidation** (§revalidateTag§) only clears the cache on **the instance that handled it**; others keep serving stale pages.
- Each instance **regenerates pages separately** (wasted work, inconsistent results).
- In ephemeral containers, the cache is **lost on every deploy**.

Solutions: configure a **shared cache handler** (§cacheHandler§ in §next.config§ backed by **Redis** or S3), put a **CDN** with proper cache headers in front, use **sticky routing** only as a stop-gap, or deploy on a platform that provides shared caching (Vercel). Also share **image optimisation** cache and make deployments consistent by using a **build id** strategy. Always test revalidation across two instances.`),
          nq(G8, "error-handling-nextjs", "How do you handle errors in Next.js?", "Boundaries, notFound, action results and logging.", "MEDIUM", ["Errors"],
`- **Missing data** → §notFound()§ (real 404, renders §not-found.tsx§).
- **Unexpected render/data errors** → the nearest **§error.tsx§** boundary (client component with a **Try again** button via §reset()§); §global-error.tsx§ for the root layout.
- **Server Actions**: return **expected failures as data** (§{ ok: false, errors }§) for forms; **throw** only for unexpected errors.
- **Route Handlers**: return proper status codes and a consistent JSON error shape.
- **Logging/monitoring**: log server errors with a request id; use §instrumentation.ts§ with Sentry/OpenTelemetry. In production the client only receives an error **digest** (no stack trace), which you match to server logs.

Never expose internals to users, and keep boundaries near risky widgets so one failure does not blank the page.`),
          nq(G8, "testing-nextjs-apps", "How do you test a Next.js application?", "Unit, component and end-to-end layers.", "MEDIUM", ["Testing"],
`- **Unit tests** (Vitest/Jest) for utilities, schemas and data functions.
- **Component tests** (React Testing Library) for **client components**. **Async server components** are awkward to unit test, so cover them with end-to-end tests or by testing their data functions.
- **End-to-end tests** (**Playwright**, Cypress) run the real app: login, create content, publish, check pages, **status codes** (a 404), metadata and redirects.
- **Server Actions and Route Handlers**: call them as functions/requests with prepared FormData/Request objects.
- **API mocking** (MSW) for external services.
- **CI** runs §next build§ (type-check + lint) and the test suites, ideally against the **production build**.

Test the **unhappy paths**: unauthorised access, validation errors, empty states.`),

          // ------------------------------------------------------------------ 9. Scenarios
          nq(G9, "scenario-blog-fresh-content", "Design a blog with fast pages that update when an editor publishes", "ISR with tags and on-demand revalidation.", "HARD", ["Rendering", "Caching", "ISR"],
`**Goal:** static speed for readers, updates within seconds of publishing.

Design:
- Public pages are **Server Components** fetching from a CMS/API with **tagged fetches** (§next: { revalidate: 3600, tags: ["posts"] }§) → served as **ISR** from the Full Route Cache/CDN.
- **§generateStaticParams§** (even empty) so pages are cached after the first visit.
- On publish, the CMS (webhook) or the admin app (**Server Action**) calls **§revalidateTag("posts")§**, **authenticated** by a secret or session.
- A long **time-based** revalidate is the safety net.
- **Real 404s** with §notFound()§, **metadata/sitemap** generated from the same data, images via §next/image§.
- If several instances: a **shared cache handler**.

This is essentially how PrepHub's public site works.`,
            ["What if the webhook fails?", "How do previews of drafts work?"], ["ssg-ssr-isr-explained"]),
          nq(G9, "scenario-dashboard-per-user", "How would you build a fast per-user dashboard?", "Static shell, streamed personalised parts, client interactivity.", "HARD", ["Rendering", "Performance"],
`The data is **user-specific**, so shared caching of HTML is out. Approach:
- Render the **layout and static shell** on the server; read the session with **§cookies()§** (dynamic).
- Split the dashboard into **independent widgets**, each an **async server component inside Suspense**, so slow ones **stream** and nothing blocks the rest; fetch **in parallel**.
- **Cache expensive shared queries** (Redis/data cache) separately from per-user ones; scope per-user caches by user id.
- Use **client components + TanStack Query** for interactive parts (filters, polling), hydrated with server data.
- **Skeletons** with fixed sizes to avoid layout shift; **pagination/virtualisation** for big tables.
- Authorise in the **data layer**; avoid leaking one user's data through shared caches (include the user in keys, mark responses §private§).
- Monitor with real-user Web Vitals.`),
          nq(G9, "nextjs-migrate-pages-to-app", "How would you migrate a large Pages Router app to the App Router?", "Incrementally, route by route.", "HARD", ["Routing", "Migration"],
`Both routers **coexist**, so migrate **gradually**:

1. Upgrade Next.js and React; fix deprecations; add §app/§ alongside §pages/§ (a path can exist in only one).
2. Create a **root layout** replacing §_app§/§_document§; move providers into a client component wrapper.
3. Migrate **simple, low-risk routes first**; convert data functions: §getStaticProps§ → async server component with cached fetch (+ §generateStaticParams§), §getServerSideProps§ → async component using dynamic APIs or §no-store§.
4. Replace **§next/router§** with **§next/navigation§**; §next/head§ with the **Metadata API**.
5. Move API routes to **Route Handlers** (or keep them in §pages/api§ for now).
6. Mark interactive components §"use client"§ and push the boundary down; watch **third-party libraries** needing it.
7. Re-check **caching and revalidation** behaviour, redirects/middleware, i18n and tests for each migrated route.

Ship in small steps, verify in staging, and keep rollbacks easy.`),
          nq(G9, "scenario-page-is-slow", "A Next.js page is slow. How do you diagnose it?", "Measure first: server, network, bundle, rendering.", "HARD", ["Performance", "Debugging"],
`1. **Reproduce and measure**: Lighthouse/DevTools for field-like conditions; note TTFB, LCP, INP, CLS, and the **Network** and **Performance** tabs.
2. **Is the server slow?** Check TTFB: slow database/API calls, **sequential waterfalls**, no caching, a dynamic page that could be static. Add timing logs; use §Promise.all§; cache or stream with Suspense.
3. **Is the bundle large?** Run the bundle analyzer; shrink client JS (Server Components, dynamic imports, lighter libraries).
4. **Is rendering/hydration slow?** React Profiler; avoid large client trees, expensive re-renders, huge lists (virtualise).
5. **Assets**: unoptimised images (§next/image§, §priority§), fonts, third-party scripts.
6. **Infrastructure**: region far from users, cold starts, no CDN, per-instance cache misses.

Fix the **biggest** cost first, re-measure, and add a **budget/monitoring** so it does not regress.`),
          nq(G9, "scenario-stale-data-after-update", "Users see old data after an update. How do you debug it?", "Find which cache layer holds the stale copy.", "HARD", ["Caching", "Debugging"],
`Walk through the layers:

1. **Browser**: hard refresh. If it fixes it → **Router Cache** or HTTP cache. Add §revalidatePath§/§Tag§ in the action or §router.refresh()§; check §Cache-Control§ headers.
2. **CDN**: check the response headers (§x-vercel-cache§, §age§, §cf-cache-status§); purge or fix §s-maxage§.
3. **Next.js Full Route Cache/Data Cache**: is the route static/ISR? Is the fetch tagged, and does the mutation call **§revalidateTag§ with the right tag**? Was it called **on the server** and **after** the write succeeded?
4. **Multiple instances**: revalidation only reached one instance (see shared cache).
5. **API/database layer**: a Redis cache or read replica lag.
6. **Time-based**: just waiting for §revalidate§?

Use logs and response headers to see where each response was served from, test the purge path in isolation, and make sure an **on-demand purge endpoint is authenticated and actually called**.`),
          nq(G9, "nextjs-internationalisation", "How would you add internationalisation (i18n) to a Next.js app?", "Locale in the URL, with message catalogues.", "MEDIUM", ["Routing", "i18n"],
`The App Router has no built-in i18n routing, so the common approach is a **locale segment** (§app/[locale]/…§) plus a library (**next-intl**, **next-i18next** alternatives, or Lingui).

Pieces:
- **Locale in the URL** (§/en/blog§, §/fr/blog§), detected from §Accept-Language§ or a cookie in **middleware**, which redirects/rewrites to the right prefix.
- **Message catalogues** loaded **on the server** per locale (no client bundle cost), with a hook for client components.
- **§generateStaticParams§** over the locales; **alternate links (§hreflang§)** and localised metadata/sitemaps for SEO.
- **Formatting** with §Intl§ (dates, numbers, plurals); **RTL** support; translated routes if needed.
- Store **content** per locale and fall back gracefully.`),
          nq(G9, "nextjs-tell-me-about-your-project", "Tell me about a Next.js project you built", "A structured answer using the PrepHub website.", "MEDIUM", ["Architecture", "Next.js"],
`**A model answer (PrepHub):** "A data-driven interview-prep site. The Next.js 15 app (App Router, TypeScript, Tailwind) is **independent** of a separate Express API.

- **Public pages** are **Server Components** that fetch published content from the API, cached for 60 seconds with **tags**; a **Server Action** purges the tag when an admin saves, so readers see changes in seconds (**ISR with on-demand revalidation**).
- **/api/* is rewritten to the API**, so the browser sees **one origin**: no CORS and first-party httpOnly cookies.
- **Auth**: middleware does a cheap cookie check; the login page does a **silent refresh** with a single-flight refresh; the API enforces permissions.
- **Admin console**: client components with **TanStack Query**, react-hook-form + Zod, sortable tables and a permission-driven menu.
- **SEO**: generateMetadata, sitemap, robots, JSON-LD, real 404s (I removed a shared loading file that caused soft 404s).
- A **server-rendered edit icon** appears for editors only, which makes that one page dynamic.

Trade-offs I would mention: ISR vs per-request pages, client vs server fetching, and the shared-cache question when scaling out."`,
            ["What would you change at larger scale?", "What did you learn from the 404 bug?"], ["prephub-isr-and-revalidation"]),
        ],
      },
    ],
  },
];

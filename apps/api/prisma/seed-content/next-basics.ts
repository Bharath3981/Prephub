import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started";
const G2 = "2. Routing";
const G3 = "3. Rendering";
const G4 = "4. Data and caching";
const G5 = "5. Mutations and APIs";
const G6 = "6. Styling, assets and SEO";
const G7 = "7. Security and configuration";
const G8 = "8. Production";
const G9 = "9. Next.js in PrepHub";

/** Next.js (App Router, version 15) from zero, in learning order. */
export const nextBasics: CategoryDef[] = [
  {
    slug: "next-js",
    name: "Next.js",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn Next.js from the basics, in order, then see how the PrepHub website uses it.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "what-is-nextjs", "What is Next.js?", "A React framework: routing, rendering, data and deployment in one package.", ["Basics"],
`**React** is a library for building UI. It does not decide how to route URLs, load data on the server, split code or deploy. **Next.js** is a **framework** built on React that makes those decisions for you.

What you get:
- **File-based routing**: folders become URLs.
- **Server rendering**: pages can be built on the server (or at build time) and sent as ready HTML: good for speed and SEO.
- **React Server Components**: run components on the server so the browser downloads less JavaScript.
- **Data fetching and caching** built into the framework.
- **Server Actions and Route Handlers** for writing to a database or building an API in the same project.
- Image, font and metadata optimisation, plus a production build and deploy story.

You write React; Next.js supplies the structure around it. This course uses the **App Router** (the §app/§ folder), the current standard.`, 3),
          lesson(G1, "create-next-app-and-structure", "Creating a project and its structure", "create-next-app, the folders, and the dev server.", ["Basics", "Tooling"],
`§§§bash
npx create-next-app@latest my-site     # choose TypeScript, ESLint, Tailwind, App Router
cd my-site
npm run dev                             # http://localhost:3000, with hot reload
§§§

What you get:

§§§text
app/
  layout.tsx        the root layout (wraps every page)
  page.tsx          the home page, "/"
  globals.css
public/             static files, served from "/"
next.config.ts      framework settings
package.json        scripts: dev, build, start
§§§

Scripts: §next dev§ (development), §next build§ (production build), §next start§ (run the build). In development, restart §next dev§ after adding **new route folders** if a page does not show up. Pin the exact Next.js and React versions in a real project.`, 3),
          lesson(G1, "app-router-vs-pages-router-basics", "App Router and Pages Router", "Two routing systems, and which to use.", ["Basics", "Routing"],
`Next.js has two systems in the same framework:

- **App Router** (§app/§): built on React Server Components, nested layouts, streaming, Server Actions. The recommended choice for new projects.
- **Pages Router** (§pages/§): the original. Every file is a client-rendered page with data functions (§getServerSideProps§, §getStaticProps§). Still supported; you will see it in older code.

They can coexist during a migration. If a tutorial says §getServerSideProps§ or imports §next/router§, it is about the Pages Router; the App Router uses §async§ components and §next/navigation§.`, 3, ["app-router-vs-pages-router"]),

          // ------------------------------------------------------------------ 2. Routing
          lesson(G2, "file-based-routing", "File-based routing", "A folder with a page.tsx is a URL.", ["Routing"],
`In the App Router the **folder structure is the route structure**. A route exists only when its folder contains a **§page.tsx§**.

§§§text
app/page.tsx                   ->  /
app/about/page.tsx             ->  /about
app/blog/page.tsx              ->  /blog
app/blog/first-post/page.tsx   ->  /blog/first-post
§§§

§§§tsx
// app/about/page.tsx
export default function AboutPage() {
  return <h1>About us</h1>;
}
§§§

A page is the **default export** of the file. Other files in the folder (components, helpers) are not routes, so you can keep them next to the page. Special file names have special jobs: §layout.tsx§, §loading.tsx§, §error.tsx§, §not-found.tsx§, §route.ts§ (an API endpoint).`, 3),
          lesson(G2, "layouts-and-templates", "Layouts", "Shared UI that persists between pages.", ["Routing", "Layouts"],
`A **layout** wraps its page **and every page below it**, and it **does not re-render or lose state** when you navigate between those pages.

§§§tsx
// app/layout.tsx  (required: the root layout renders <html> and <body>)
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}          {/* the current page (or nested layout) */}
        <Footer />
      </body>
    </html>
  );
}
§§§

Layouts **nest**: §app/dashboard/layout.tsx§ wraps only the dashboard pages and sits inside the root layout. Use them for headers, sidebars and providers. A **template** (§template.tsx§) is like a layout that **re-mounts on every navigation**, for when you want fresh state each time.`, 4),
          lesson(G2, "dynamic-routes", "Dynamic routes", "[slug] folders for URLs that depend on data.", ["Routing"],
`Wrap a folder name in square brackets to capture part of the URL:

§§§text
app/blog/[slug]/page.tsx        ->  /blog/hello-world   (slug = "hello-world")
app/shop/[...parts]/page.tsx    ->  /shop/a/b/c         (catch-all: parts = ["a","b","c"])
app/docs/[[...parts]]/page.tsx  ->  /docs and /docs/a/b (optional catch-all)
§§§

§§§tsx
// app/blog/[slug]/page.tsx
export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;          // in Next.js 15, params is a Promise
  const post = await getPost(slug);
  return <h1>{post.title}</h1>;
}
§§§

The same applies to §searchParams§ (the §?page=2§ part): in Next.js 15 you §await§ it. Always **validate** what comes from the URL: a slug is user input.`, 4),
          lesson(G2, "linking-and-navigation", "Links and navigation", "Link, useRouter and redirect.", ["Routing", "Navigation"],
`§§§tsx
import Link from "next/link";

<Link href="/blog/hello-world">Read</Link>      // client-side navigation, no full reload
§§§

**§Link§** also **prefetches** the page when it appears on screen, so clicking feels instant. Use it for all internal links (a plain §<a>§ reloads the whole page).

Navigate from code:
- In a **Client Component**: §const router = useRouter()§ from §next/navigation§, then §router.push("/dashboard")§, §router.replace(...)§, §router.back()§, §router.refresh()§.
- In a **Server Component or action**: §redirect("/login")§ (§next/navigation§).
- §usePathname()§ and §useSearchParams()§ read the current URL in client code.

Import from **§next/navigation§** in the App Router, not §next/router§.`, 3),
          lesson(G2, "loading-error-not-found-files", "loading, error and not-found files", "Built-in UI for waiting, failing and missing.", ["Routing", "Errors"],
`Special files next to a page define its **states**:

- **§loading.tsx§**: shown instantly while the page's data loads (Next.js wraps the page in a Suspense boundary).
- **§error.tsx§**: a **client component** error boundary for the route; receives §error§ and a §reset()§ function to retry.
- **§not-found.tsx§**: shown when you call **§notFound()§** (or no route matches), with a real **404** status.
- **§global-error.tsx§**: the last resort when the root layout itself fails.

§§§tsx
// app/blog/[slug]/page.tsx
const post = await getPost(slug);
if (!post) notFound();
§§§

Note: a §loading.tsx§ makes the page **stream**, so the HTTP status is sent as 200 before your data is known. If a page must return a true 404, avoid streaming it with a loading file.`, 4),
          lesson(G2, "route-groups-and-private-folders", "Route groups and private folders", "Organise files without changing URLs.", ["Routing"],
`- **Route group** §(name)§: parentheses make a folder that **does not appear in the URL**. Use it to share a layout between some pages only: §app/(public)/layout.tsx§ and §app/(admin)/layout.tsx§ give two different shells for URLs that look the same.
- **Private folder** §_name§: opted out of routing; a safe place for components and helpers.
- **Co-location**: components can sit next to the page that uses them, because only §page.tsx§ and §route.ts§ become routes.

§§§text
app/(auth)/login/page.tsx      ->  /login      (uses the auth layout)
app/(public)/page.tsx          ->  /           (uses the public layout)
app/_components/Card.tsx       ->  not a route
§§§`, 3),

          // ------------------------------------------------------------------ 3. Rendering
          lesson(G3, "server-and-client-components-basics", "Server Components and Client Components", "The default is the server; add \"use client\" only where you need the browser.", ["Rendering", "Server Components"],
`In the App Router **every component is a Server Component by default**: it runs on the server, can be §async§, can read a database or secrets, and its code is **not sent to the browser**.

A file that starts with **§"use client"§** is a **Client Component**: it is also hydrated in the browser, so it can use state, effects and event handlers.

§§§tsx
// app/page.tsx  (Server Component)
export default async function Home() {
  const posts = await getPosts();        // direct data access, no useEffect
  return <><PostList posts={posts} /><LikeButton /></>;
}

// components/LikeButton.tsx
"use client";
import { useState } from "react";
export function LikeButton() { const [n, setN] = useState(0); return <button onClick={() => setN(n + 1)}>{n}</button>; }
§§§

Rules: Server Components **cannot** use state, effects or event handlers; Client Components **cannot import** Server Components (but can receive them as §children§). Push §"use client"§ **down** to small interactive leaves. Props passed from server to client must be **serialisable** (no functions).`, 5, ["server-vs-client-components"]),
          lesson(G3, "static-and-dynamic-rendering", "Static and dynamic rendering", "When is the HTML built: at build time or per request?", ["Rendering"],
`Next.js decides for each route:

- **Static**: rendered **once at build time** (or cached) and served as a file. Fastest, cheapest, can sit on a CDN.
- **Dynamic**: rendered **on every request**, because the page needs request-specific information.

A route becomes **dynamic** when it uses a **dynamic API**: §cookies()§, §headers()§, §searchParams§, or fetches with §cache: "no-store"§. Otherwise it is static.

§§§text
Route         Size
○ /           (Static)    prerendered as static content
ƒ /dashboard  (Dynamic)   server-rendered on demand
●  /blog/[slug] (SSG)     prerendered with generateStaticParams
§§§

The build output prints these symbols for every route: read it. A page that is static **and** needs fresh data uses **ISR** (next lessons).`, 4),
          lesson(G3, "ssg-ssr-isr-explained", "SSG, SSR and ISR", "Three ways to produce a page and when to choose each.", ["Rendering", "ISR"],
`- **SSG (static generation)**: the page is built at **build time**. Choose it for content that rarely changes (docs, marketing).
- **SSR (server-side rendering)**: built **on every request**. Choose it for personalised or always-fresh pages.
- **ISR (incremental static regeneration)**: built statically, then **re-built in the background** after a time (§revalidate§) or **on demand** (§revalidateTag§). You get static speed with content that stays reasonably fresh.

In the App Router these are not separate APIs; they fall out of how you fetch:

§§§tsx
export const revalidate = 60;                       // ISR: re-generate at most every 60 s
fetch(url, { next: { revalidate: 60, tags: ["posts"] } });   // per-fetch version
fetch(url, { cache: "no-store" });                  // always fresh (dynamic)
§§§

For dynamic routes use §generateStaticParams§ to name the URLs to pre-build; other URLs are built on first visit and then cached.`, 5, ["ssr-ssg-isr"]),
          lesson(G3, "generate-static-params", "generateStaticParams", "Pre-build dynamic pages.", ["Rendering", "Routing"],
`For a route such as §app/blog/[slug]/page.tsx§, tell Next.js which slugs exist and it builds them at **build time**:

§§§tsx
export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}
§§§

- A slug **not** returned is rendered on demand at its first visit and then cached (this is the default; set §dynamicParams = false§ to return 404 instead).
- Returning an **empty list** still marks the route cacheable: pages are built lazily, then cached and refreshed (a trick for ISR with unknown content).
- Parent params are available to child routes, so nested dynamic routes can build from the top down.`, 3),
          lesson(G3, "streaming-and-suspense-next", "Streaming and Suspense", "Send the page in pieces as they become ready.", ["Rendering", "Suspense"],
`Waiting for the slowest query before sending anything makes the whole page slow. With **streaming**, the server sends the **shell** immediately and fills in slower parts as they finish.

§§§tsx
export default function Page() {
  return (
    <>
      <h1>Dashboard</h1>                          {/* sent at once */}
      <Suspense fallback={<p>Loading stats…</p>}>
        <Stats />                                 {/* an async Server Component: streamed when ready */}
      </Suspense>
    </>
  );
}
§§§

A §loading.tsx§ file is the same idea applied to a whole route. Benefits: faster first paint and no all-or-nothing waiting. Cost: once streaming begins, the **status code has already been sent**, so late §notFound()§ calls cannot change it.`, 4),

          // ------------------------------------------------------------------ 4. Data and caching
          lesson(G4, "fetching-data-in-server-components", "Fetching data in Server Components", "async components and plain fetch, no useEffect.", ["Data fetching"],
`A Server Component can be **async**, so you simply await your data:

§§§tsx
export default async function PostsPage() {
  const res = await fetch("https://api.example.com/posts");
  if (!res.ok) throw new Error("Could not load posts");   // triggers error.tsx
  const posts: Post[] = await res.json();
  return <ul>{posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}
§§§

You can also query a database directly (§prisma.post.findMany()§): the code never reaches the browser. Fetch **where the data is needed**; independent requests can start together with §Promise.all§ to avoid a **waterfall** (one waiting for the other).

Because it runs on the server, there is no loading state to manage by hand and no secrets exposed. Client-side fetching (TanStack Query) is still right for highly interactive, logged-in screens.`, 4),
          lesson(G4, "next-caching-explained", "The caching layers", "Four caches, and what each one does.", ["Caching"],
`Next.js has several caches. Knowing which is which explains most "why is it stale?" questions:

1. **Request memoization**: identical §fetch§ calls inside **one render** run once (so §generateMetadata§ and the page can both fetch the same URL).
2. **Data Cache**: fetch results stored **on the server across requests**, until revalidated.
3. **Full Route Cache**: the rendered HTML and payload of **static** routes, built at build time or by ISR.
4. **Router Cache**: pages the **browser** remembers for quick back/forward and prefetched links.

In **Next.js 15**, §fetch§ is **not cached by default**: opt in with §next: { revalidate: n }§ or §cache: "force-cache"§. Dynamic APIs (§cookies()§ etc.) make a route render per request, but cached fetches **inside** it can still be reused.`, 5, ["nextjs-caching-layers"]),
          lesson(G4, "revalidation-time-and-on-demand", "Revalidation: time-based and on demand", "Keep static pages fresh.", ["Caching", "ISR"],
`**Time-based**: data is reused for N seconds, then refreshed in the background (the next visitor still gets the cached copy while the new one builds: **stale-while-revalidate**).

§§§tsx
fetch(url, { next: { revalidate: 60 } });
§§§

**On demand**: purge when you **know** the data changed, usually after a write.

§§§tsx
fetch(url, { next: { tags: ["posts"] } });        // label the data

"use server";
import { revalidateTag, revalidatePath } from "next/cache";
export async function publish() {
  await savePost();
  revalidateTag("posts");          // everything labelled "posts" is stale now
  // or: revalidatePath("/blog");
}
§§§

Tags are more precise than paths: one change can affect many pages. Combine both: a modest time-based window as a safety net, plus on-demand purges for instant updates.`, 4),
          lesson(G4, "dynamic-apis-cookies-headers-searchparams", "Dynamic APIs: cookies, headers, searchParams", "Reading the request, and what it costs.", ["Rendering", "Data fetching"],
`Server code can read the incoming request:

§§§tsx
import { cookies, headers } from "next/headers";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;                  // ?q=...
  const token = (await cookies()).get("session");    // a cookie
  const agent = (await headers()).get("user-agent"); // a header
  /* ... */
}
§§§

In Next.js 15 these are **asynchronous**: §await§ them.

The trade-off: using any of them makes the route **dynamic** (rendered per request, no static HTML), because the output now depends on who is asking. Keep that to the pages that need it, and isolate it in a small component inside §<Suspense>§ so the rest stays fast. Never put a user-specific value into a page that is cached for everyone.`, 4),

          // ------------------------------------------------------------------ 5. Mutations and APIs
          lesson(G5, "server-actions-forms", "Server Actions and forms", "Run server code from a form or a button, with no API route.", ["Server Actions", "Forms"],
`A **Server Action** is an async function marked **§"use server"§** that the browser can call. Used as a form's §action§, it works even without JavaScript.

§§§tsx
// app/actions.ts
"use server";
import { revalidatePath } from "next/cache";

export async function addTodo(formData: FormData) {
  const text = String(formData.get("text") ?? "").trim();
  if (!text) return;
  await db.todo.create({ data: { text } });
  revalidatePath("/todos");
}

// app/todos/page.tsx
<form action={addTodo}>
  <input name="text" />
  <button>Add</button>
</form>
§§§

In a Client Component you can call it from an event handler, and use §useActionState§ / §useFormStatus§ for results and pending state.

**Security:** a Server Action is a **public HTTP endpoint**. Always authenticate and authorise **inside** it, and validate the input (Zod). Never trust that only your form calls it.`, 5, ["server-actions"]),
          lesson(G5, "route-handlers", "Route Handlers: API endpoints", "route.ts files for GET, POST and friends.", ["API", "Routing"],
`A **§route.ts§** file defines an HTTP endpoint instead of a page:

§§§ts
// app/api/health/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ status: "ok" });
}

export async function POST(request: Request) {
  const body = await request.json();
  /* validate, then save */
  return NextResponse.json({ saved: true }, { status: 201 });
}
§§§

Export a function named after each HTTP method. Use them for **webhooks**, **third-party callbacks**, public APIs, or when a non-React client needs to call you. For your own forms and buttons, a **Server Action** is simpler. When a separate backend (such as an Express API) already exists, Next.js can simply **proxy** to it with a rewrite, with no route handler needed.`, 4),

          // ------------------------------------------------------------------ 6. Styling, assets and SEO
          lesson(G6, "styling-in-nextjs", "Styling in Next.js", "Tailwind, CSS Modules and global CSS.", ["Styling"],
`Choices that work well with Server Components:

- **Tailwind CSS** (the default in create-next-app): utility classes compiled to plain CSS at build time, so there is no run-time styling cost.
- **CSS Modules** (§Button.module.css§): class names scoped to the component.
- **Global CSS** (§app/globals.css§): imported once in the root layout; good for design tokens (CSS variables) and resets.

Runtime **CSS-in-JS** (styled-components, Emotion) needs a client component and extra setup in the App Router, so it is a poorer fit. Put colours and spacing in **CSS variables** so light/dark themes are a few lines.`, 3),
          lesson(G6, "images-and-fonts-next", "Images and fonts", "next/image and next/font.", ["Performance", "Assets"],
`**§next/image§** serves correctly sized, modern-format (WebP/AVIF) images, lazy-loads them and reserves space to prevent layout shift.

§§§tsx
import Image from "next/image";
<Image src="/hero.jpg" alt="Our team" width={1200} height={630} priority />   {/* priority for the main image */}
§§§

Always give **width and height** (or §fill§) and a meaningful **alt**. For images from other domains, allow them in §next.config§ (§images.remotePatterns§).

**§next/font§** downloads fonts at build time and serves them from your own domain: no extra request to a font CDN and no flash of unstyled text.

§§§tsx
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"] });
// <body className={inter.className}>
§§§`, 4, ["nextjs-image-font-optimisation"]),
          lesson(G6, "metadata-and-seo", "Metadata and SEO", "Titles, descriptions, sitemap and structured data.", ["SEO"],
`Search engines and social previews read your page's **metadata**.

§§§tsx
// static
export const metadata = { title: "Blog", description: "Posts about Next.js" };

// dynamic, per page
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return { title: post.title, description: post.summary, alternates: { canonical: "/blog/" + slug } };
}
§§§

More SEO tools in the App Router:
- **§app/sitemap.ts§** and **§app/robots.ts§** generate those files from code.
- **Open Graph** fields in the metadata control link previews.
- **JSON-LD** structured data goes in a §<script type="application/ld+json">§ (escape §<§ in the JSON).
- Server-rendered HTML is already readable by crawlers, which is the main SEO advantage over a client-only app.
- Return a **real 404** for missing pages (§notFound()§).`, 4),

          // ------------------------------------------------------------------ 7. Security and configuration
          lesson(G7, "environment-variables-next", "Environment variables", ".env files and the NEXT_PUBLIC_ rule.", ["Config", "Security"],
`Next.js loads §.env§, §.env.local§, §.env.development§ and §.env.production§. Read values with §process.env.NAME§.

The key rule: **only variables starting with §NEXT_PUBLIC_§ are sent to the browser**. Everything else exists only on the server. So:

§§§text
DATABASE_URL=postgres://...        # server only: safe
API_SECRET=...                     # server only: safe
NEXT_PUBLIC_SITE_NAME=PrepHub      # visible to everyone: never put a secret here
§§§

Do not commit §.env.local§; commit a §.env.example§. Validate the variables you need once at start-up (Zod) so a missing one fails early, and mark server-only modules with the **§server-only§** package so they cannot be imported by a client component by accident.`, 4),
          lesson(G7, "next-config-redirects-rewrites", "Redirects, rewrites and headers", "Configure URLs in next.config.", ["Config", "Routing"],
`§next.config.ts§ can change how URLs behave **before** your pages run:

§§§ts
const nextConfig = {
  async redirects() {
    return [{ source: "/old-blog/:slug", destination: "/blog/:slug", permanent: true }];   // the browser's URL changes
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: "http://localhost:5001/api/:path*" }];   // the URL stays, content comes from elsewhere
  },
  async headers() {
    return [{ source: "/(.*)", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }] }];
  },
};
export default nextConfig;
§§§

A **redirect** tells the browser to go elsewhere (301/308 permanent, 302/307 temporary). A **rewrite** serves another destination under the same address: perfect for **proxying an API** so the browser sees one origin (no CORS, first-party cookies).`, 4),
          lesson(G7, "middleware-basics-next", "Middleware", "Code that runs before a request is handled.", ["Middleware", "Security"],
`A **§middleware.ts§** file at the project root runs **before** matching routes, close to the user. It can redirect, rewrite, set headers or cookies.

§§§ts
import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };     // only run for these paths
§§§

Keep it **fast and small**: no heavy libraries or database calls. It is good for a quick "is there a session cookie?" check, redirects, localisation and A/B routing. It is **not** a security boundary: real authorisation belongs where the data is served. (Newer Next.js versions rename this file convention to §proxy§; the idea is the same.)`, 4, ["nextjs-middleware"]),
          lesson(G7, "authentication-in-nextjs", "Authentication patterns", "Sessions, cookies, and checking permissions on the server.", ["Security", "Authentication"],
`A common, safe pattern:

1. Login sets an **httpOnly, Secure, SameSite cookie** (a session id or a short-lived JWT), so scripts in the page cannot read it.
2. **Middleware** does a cheap check (does the cookie exist?) and redirects visitors to the login page.
3. **Server code** (a Server Component, Server Action or route handler) verifies the session and the **permission** on every request: the API is the authority.
4. The UI hides what a user cannot do, but hiding is only convenience.

Libraries (**Auth.js**, Clerk, Lucia, or your own API) handle the details. Whatever you pick: protect **data access**, not just pages; validate **inputs**; and remember that Server Actions are public endpoints.`, 5, ["jwt-cookie-authentication"]),

          // ------------------------------------------------------------------ 8. Production
          lesson(G8, "error-handling-in-nextjs", "Error handling", "error.tsx, notFound and expected vs unexpected errors.", ["Errors"],
`Three layers:

- **Expected "missing" cases**: call §notFound()§ and render §not-found.tsx§ (a real 404).
- **Unexpected errors while rendering**: the nearest **§error.tsx§** boundary catches them and shows a fallback with a **Try again** button (§reset()§). §global-error.tsx§ covers the root layout.
- **Errors in Server Actions**: return a result object (§{ ok: false, message }§) for **expected** failures such as validation, and throw only for the unexpected ones.

Log server errors with enough context (request id) for debugging, and never show stack traces to users. In production, errors reaching the user carry only a **digest** that you can match against your logs.`, 4),
          lesson(G8, "performance-in-nextjs", "Performance", "Core Web Vitals and the usual wins.", ["Performance"],
`What matters to users is measured by **Core Web Vitals**: **LCP** (how fast the main content appears), **INP** (how quickly the page responds to input) and **CLS** (how much the layout jumps).

The usual wins in Next.js:
- Prefer **Server Components** and keep §"use client"§ islands small: less JavaScript.
- **Static or ISR** pages instead of dynamic ones when you can.
- **§next/image§** with correct sizes and **§priority§** on the main image; **§next/font§**.
- **Streaming** with Suspense for slow sections.
- **Dynamic imports** (§next/dynamic§) for heavy client-only widgets.
- Avoid **request waterfalls**: start independent fetches together.
- Analyse the bundle (§@next/bundle-analyzer§) and remove heavy dependencies.`, 4, ["react-performance"]),
          lesson(G8, "testing-nextjs", "Testing Next.js apps", "Unit, component and end-to-end tests.", ["Testing"],
`- **Unit tests** (Vitest/Jest) for plain functions, validators and helpers.
- **Component tests** with React Testing Library for **Client Components**. Async **Server Components** are easier to cover with end-to-end tests, because they run on the server.
- **End-to-end tests** (**Playwright**) start the real app and click through the main journeys: login, create, publish. They also check status codes (404 pages) and SEO tags.
- Test **Server Actions and route handlers** like normal functions: import them and call them with a prepared request or FormData.

Run the **production build** (§next build§) in CI: it type-checks and lints, and catches errors that §next dev§ hides.`, 4),
          lesson(G8, "building-and-deploying-nextjs", "Building and deploying", "next build, hosting options and Docker.", ["Production", "Docker"],
`§next build§ compiles the app, pre-renders static routes and prints the route table; §next start§ runs the result.

Where to host:
- **Vercel** (made by the Next.js team): the simplest, with everything supported.
- **A Node server or container**: run §next start§ behind a load balancer. For Docker, set **§output: "standalone"§** in §next.config§ to get a small self-contained server folder, and build in stages.
- **Static export** (§output: "export"§) for sites that need no server features.

Production checklist: set environment variables, run §next build§ in CI, add **health checks**, send logs to stdout, set caching headers for static assets, and handle **SIGTERM** for graceful shutdown. If several server instances run, remember that the data cache is **per instance** unless you configure a shared cache handler.`, 5, ["dockerfile-best-practices"]),

          // ------------------------------------------------------------------ 9. Next.js in PrepHub
          lesson(G9, "prephub-proxy-and-rewrites", "PrepHub: one origin for the site and the API", "A rewrite makes the Express API look like part of the website.", ["Config", "Architecture"],
`PrepHub's website (Next.js) and API (Express) are separate apps. The browser only ever talks to the website: §next.config.ts§ **rewrites** §/api/*§ to the API's address (from the §API_URL§ environment variable).

Why:
- **No CORS** to configure: from the browser's view everything is one origin.
- The API's **httpOnly cookies become first-party cookies** of the site, so SameSite rules just work.
- The API's address is **not exposed**, and changing it means changing one variable.

Server Components call the API **directly** (server to server), through one helper that adds caching tags; the browser's calls go through the rewrite.`, 4, ["next-config-redirects-rewrites"]),
          lesson(G9, "prephub-isr-and-revalidation", "PrepHub: cached pages that refresh when content changes", "ISR with tags and a server action that purges on save.", ["ISR", "Caching"],
`The public pages are rendered on the server and their API responses are cached for 60 seconds and **tagged** (§content§, §settings§). Nothing is pre-built (§generateStaticParams§ returns an empty list): the first visitor to each URL triggers the render and it is then cached.

When an admin saves a change, the admin app calls a **Server Action** that runs §revalidateTag("content")§, so readers see the update within seconds instead of waiting up to a minute. That action first asks the API who the caller is and requires the admin permission, because **a Server Action is a public endpoint**.

Details that matter: invalid URLs (§/favicon.ico§ as a category) are treated as 404, not crashes; and pages avoid a §loading.tsx§ so missing pages return a real **404 status**.`, 5, ["server-actions"]),
          lesson(G9, "prephub-middleware-and-session", "PrepHub: middleware and the silent session refresh", "A cookie check at the edge, and renewal on the login page.", ["Middleware", "Authentication"],
`§middleware.ts§ guards §/admin/*§. It can only check that the **access cookie exists**: it cannot verify the token (the API does that on every call) and cannot renew it, because the refresh cookie is restricted to the auth endpoints and never reaches middleware.

So when the 15-minute access token expires, the visitor is sent to §/login?next=…§. The login page first tries a **silent refresh** (a request that carries the refresh cookie); if it works, the visitor is sent straight on, and only a really signed-out visitor sees the form. In the browser, refreshes are **single-flight**: parallel requests share one refresh, because the API treats a reused refresh token as theft.

The §next§ parameter is checked so it can only be a path on the same site (no **open redirect**).`, 5, ["jwt-cookie-authentication", "refresh-token-rotation"]),
          lesson(G9, "prephub-per-request-edit-icon", "PrepHub: a per-user detail on a cached page", "A server-rendered edit icon for editors, only on the entry page.", ["Rendering", "Server Components"],
`Public pages are the same for everyone, so they are cacheable. But an editor reading an entry should see a small **Edit** pencil. Doing it in the browser would flash in late; instead it is a **Server Component**:

1. It reads the visitor's **cookies** on the server. No access cookie: render nothing and make no API call.
2. Otherwise it asks the API who the visitor is and whether they hold the **§entry.edit§** permission.
3. Only then does it output the link, so a guest's HTML contains nothing about editing.

The price: using §cookies()§ makes the **entry page render per request** instead of being served as cached HTML. The API data underneath is still cached, so the cost is small, and the other public pages stay fully cached. It is wrapped in §<Suspense>§ so it never blocks the rest of the page.`, 5, ["next-caching-explained", "static-and-dynamic-rendering"]),
        ],
      },
    ],
  },
];

import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started";
const G2 = "2. Routing";
const G3 = "3. Rendering";
const G4 = "4. Data and caching";
const G5 = "5. Mutations and APIs";
const G6 = "6. Styling, assets and SEO";
const GC = "7. Configuring Next.js (next.config)";
const GR = "8. Every next.config option, in simple words";
const G7 = "9. Security and configuration";
const G8 = "10. Production";
const G9 = "11. Next.js in PrepHub";
const GL = "12. Navigation and rendering: real-time examples";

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
          lesson(G1, "create-next-app-and-structure", "Creating a project and its structure", "Create a project, then learn the folders, the src and public folders, and the rules that turn folders into URLs.", ["Basics", "Tooling", "Project structure"],
`**The idea.** In the App Router, **folders are URLs and special file names are behaviours**. You do not write a router: you create a folder, put a §page.tsx§ in it, and the route exists. The rest of the project is your own organisation.

**1. Create a project**
§§§bash
npx create-next-app@latest my-site     # choose TypeScript, ESLint, Tailwind, App Router
cd my-site
npm run dev                             # http://localhost:3000, with hot reload
§§§
Scripts: §next dev§ (development), §next build§ (production build), §next start§ (run the build). In development, restart §next dev§ after adding **new route folders** if a page does not show up. Pin the exact Next.js and React versions in a real project.

**2. A project at a glance**
§§§text
my-app/
├─ src/                    optional: keeps your app code in one folder
│  ├─ app/                 the routes (App Router)
│  ├─ components/          your own folders: no special meaning
│  ├─ lib/
│  └─ proxy.ts             the request proxy (called middleware before Next.js 16)
├─ public/                 static files, served from "/"
├─ next.config.ts         Next.js settings
├─ package.json            dependencies and scripts
├─ tsconfig.json           TypeScript settings
├─ .env.local              environment variables and secrets (not committed)
└─ eslint.config.mjs, .gitignore, next-env.d.ts
§§§

**3. Top-level folders and files** (from the docs)
| Name | What it is |
|---|---|
| §app§ | The App Router: your routes |
| §pages§ | The older Pages Router |
| §public§ | Static assets, served from §/§ |
| §src§ | Optional folder for your application code |
| §next.config.ts§ | Configuration for Next.js |
| §package.json§ | Dependencies and scripts |
| §proxy.ts§ | The request proxy (runs before a request is completed) |
| §instrumentation.ts§ | OpenTelemetry and monitoring hooks |
| §.env§, §.env.local§, §.env.production§, §.env.development§ | Environment variables (should not be committed) |
| §eslint.config.mjs§ | ESLint configuration |
| §next-env.d.ts§ | TypeScript declarations Next.js generates (should not be committed) |
| §tsconfig.json§, §jsconfig.json§ | TypeScript or JavaScript configuration |

**4. How folders become URLs**
| Path | URL | Notes |
|---|---|---|
| §app/layout.tsx§ | none | The **root layout** wraps every route |
| §app/page.tsx§ | §/§ | Public route |
| §app/blog/page.tsx§ | §/blog§ | Public route |
| §app/blog/layout.tsx§ | none | Wraps §/blog§ and everything below it |
| §app/blog/authors/page.tsx§ | §/blog/authors§ | Nested route |
| §app/blog/[slug]/page.tsx§ | §/blog/my-first-post§ | Dynamic segment |

**A folder is not a public route until it contains a §page§ or §route§ file.** And even then, only what that file returns is sent to the browser.

**5. Colocation: keep helpers next to the page**
Because only §page§ and §route§ make a URL, you can safely put components, helpers and tests **inside the route folder**:
§§§text
app/blog/
├─ page.tsx          → /blog
├─ Card.tsx          not a route
├─ helpers.ts        not a route (so /blog/helpers is a 404)
└─ blog.test.tsx     not a route
§§§
You do not have to colocate: keeping shared code in §components/§ and §lib/§ outside §app/§ is equally valid.

**6. Private folders: §_name§**
Prefix a folder with an underscore, §_components§, and the folder **and everything under it** is removed from routing. Useful for separating UI logic from routing logic, sorting files in an editor, and avoiding clashes with future Next.js file names. To create a **real URL segment** that starts with an underscore, name the folder §%5Fname§ (the encoded underscore).

**7. Route groups: §(name)§**
Wrap a folder name in parentheses and it organises code and layouts but **does not appear in the URL**:
| Path | URL |
|---|---|
| §app/(marketing)/page.tsx§ | §/§ |
| §app/(shop)/cart/page.tsx§ | §/cart§ |
Use groups to organise by section or team, and to give different sets of routes different layouts (even several root layouts).

**8. The §src§ folder (optional)**
Move §app/§ to §src/app/§ to keep application code apart from configuration. The docs list these rules:
- §public/§ **stays in the project root**.
- §package.json§, §next.config§, §tsconfig.json§ and §.env.*§ **stay in the root**.
- **If §app/§ also exists in the root, §src/app/§ is ignored.**
- If you use the proxy, put §proxy.ts§ **inside §src§**.
- Update the §paths§ in §tsconfig.json§ (for §@/*§) and, with Tailwind, its §content§ paths to include §src/§.
- You will probably move §components/§ and §lib/§ into §src/§ too.

**9. The §public§ folder**
- Files in §public/§ are served from the site root: §public/avatars/me.png§ is §/avatars/me.png§.
- Next.js cannot safely cache them (they may change), so the default header is §Cache-Control: public, max-age=0§.
- In the App Router, use **special metadata files inside §app/§** for §robots§, §sitemap§, icons and Open Graph images, not §public/§ (the next lesson lists them).

**10. Three ways to organise code** (all valid; be consistent)
1. **Outside §app/§:** shared folders in the root or §src/§; §app/§ holds routing only.
2. **Inside §app/§ per route (colocation):** helpers live beside their page.
3. **By feature or section:** use route groups and private folders to gather what belongs together.

**11. In PrepHub**
§apps/web§ uses §src/app§ with route groups §(public)§ and §(auth)§ (their URLs have no group name), a plain §admin§ folder (its URLs really start with §/admin§), and a §[category]/[section]§ layout. §proxy.ts§ sits inside §src/§, and §icon.svg§, §robots.ts§ and §sitemap.ts§ are metadata files inside §app/§. Components live in §src/components§ and helpers in §src/lib§, outside §app/§.

**12. Practice (about 10 minutes; use any Next.js app)**
The expected results come from the docs, so tell me if anything differs.
1. **public:** create §public/hello.txt§ and open §/hello.txt§. *Expected: the text appears.*
2. **Wrong place:** create §src/public/decoy.txt§ and open §/decoy.txt§. *Expected: 404, because §public/§ must be in the root.*
3. **Colocation:** in §src/app/blog/§ create §page.tsx§, §helpers.ts§ and §Card.tsx§ and use both in the page. Open §/blog§, then §/blog/helpers§. *Expected: §/blog§ works, §/blog/helpers§ is a 404.*
4. **Private folder:** create §src/app/_internal/page.tsx§ and open §/_internal§. *Expected: 404.*
5. **Route group:** create §src/app/(shop)/cart/page.tsx§. Open §/cart§, then §/shop/cart§. *Expected: §/cart§ works, §/shop/cart§ is a 404.*

**Common mistakes**
1. Putting §public/§ inside §src/§.
2. Leaving an old §app/§ in the root after moving to §src/app§: the root one wins and §src/app§ is ignored.
3. Moving config files (§next.config§, §.env§) into §src§.
4. Forgetting that a folder with no §page§ is not a route, and then wondering why a URL gives 404.
5. Naming a helper §page.tsx§ or §layout.tsx§: those names are reserved (see the special files lesson).

**Official documentation**
- [Project structure and organization (Next.js)](https://nextjs.org/docs/app/getting-started/project-structure)
- [src folder](https://nextjs.org/docs/app/api-reference/file-conventions/src-folder) and [public folder](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder)
- [Route groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups)

**Next:** the reserved file names that give a folder its behaviour: *Special files in the App Router*.`, 12, ["special-files-app-router", "file-based-routing", "route-groups-and-private-folders"]),
          lesson(G1, "special-files-app-router", "Special files in the App Router: page, layout, template, loading, error, not-found, route and more", "Every reserved file name, what it does, how they nest, and the rules that trip people up.", ["Routing", "Project structure", "Special files"],
`**What a special file is.** Inside a route folder, a file with an **exact reserved name** (§page§, §layout§, §loading§ ...) gets a job from Next.js. Any other file in the folder is just your code. One folder is one **route segment**, and the special files in it combine into the UI of that segment.

**1. The special files**
| File | Extensions | Job |
|---|---|---|
| §page§ | §.js§ §.jsx§ §.tsx§ | The unique UI of a route. **Makes the route public** |
| §layout§ | §.js§ §.jsx§ §.tsx§ | Shared UI that wraps the pages below it; stays mounted |
| §template§ | §.js§ §.jsx§ §.tsx§ | Like a layout, but **re-created on every navigation** |
| §loading§ | §.js§ §.jsx§ §.tsx§ | Loading UI (a Suspense boundary) |
| §error§ | §.js§ §.jsx§ §.tsx§ | Error UI (an error boundary) for the segment |
| §global-error§ | §.js§ §.jsx§ §.tsx§ | Error UI for the whole app, including the root layout |
| §not-found§ | §.js§ §.jsx§ §.tsx§ | The 404 UI |
| §route§ | §.js§ §.ts§ | An API endpoint (no JSX) |
| §default§ | §.js§ §.jsx§ §.tsx§ | Fallback for parallel routes |

**2. How they nest** (the component hierarchy from the docs)
§§§text
<Layout>                         layout.tsx
  <Template>                     template.tsx
    <ErrorBoundary>              error.tsx
      <Suspense>                 loading.tsx
        <NotFoundBoundary>       not-found.tsx
          <Page />               page.tsx   (or the next nested layout)
§§§
The components of a segment are nested **inside** the components of its parent segment. Two consequences you must remember:
- **§error.tsx§ wraps §loading§, §not-found§, §page§ and nested layouts, but not the §layout§ or §template§ in the same segment.** To catch an error in a layout, put an §error.tsx§ in the **parent** segment, or use §global-error§ for the root layout.
- **§loading.tsx§ wraps §not-found§, §page§ and what is below it, but not the §layout§, §template§ or §error§ above it.**

**3. §page§: the route's UI**
- Required to make a segment **publicly accessible**. A folder without it is not a route.
- A **Server Component** by default (it can be a Client Component).
- It receives §params§ (the dynamic segments) and §searchParams§ (the query string). **Both are Promises**: use §async§/§await§, or React's §use§ in a Client Component.
- §searchParams§ is request-time data: reading it makes the page render per request.
§§§tsx
export default async function Page({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { slug } = await params;
  const { q } = await searchParams;
  return <h1>{slug} {q}</h1>;
}
§§§

**4. §layout§: shared UI that persists**
- The **root layout** (§app/layout.tsx§) must define §<html>§ and §<body>§ and wraps every page.
- It receives §children§ (required) and §params§. It does **not** receive §searchParams§.
- Layouts **stay mounted** and do **not re-render on navigation**, so they cannot read the current pathname (it would go stale). Use a Client Component hook for that.
§§§tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
§§§

**5. §template§: a layout that resets**
It wraps the same way a layout does, but gets a **unique key per segment**, so it **remounts on navigation**: Client Component state resets, §useEffect§ runs again, and Suspense fallbacks inside it show on every navigation (inside a layout they show only on the first load). Use it for per-page enter animations, page-view logging, or an input that must reset. Navigations to deeper segments do not remount the templates above them, and search params do not remount it.

**6. §loading§: an instant loading state**
It is a Suspense boundary around the page and below: Next.js shows it immediately while the page's data loads, and swaps in the content when ready. It is a Server Component by default and should be light. It lets the layout around it stay interactive and makes navigation to dynamic routes feel instant.
§§§tsx
export default function Loading() { return <p>Loading...</p>; }
§§§
*PrepHub choice:* it has no §loading.tsx§ and uses explicit §<Suspense fallback>§ where needed, because, on Next.js 15, a shared loading file turned missing pages into a soft 200 instead of a real 404.

**7. §error§: an error boundary for a segment**
- It **must be a Client Component** (§"use client"§), because error boundaries are.
- It receives §error§ and §retry§. §retry()§ re-fetches and re-renders the segment's children (the docs recommend it); §reset()§ is still available if you want to clear the error state without re-fetching.
- Errors bubble up to the **nearest parent** error boundary when a segment has none.
§§§tsx
"use client";
export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div>
      <h2>Something went wrong</h2>
      <button onClick={() => retry()}>Try again</button>
    </div>
  );
}
§§§

**8. §global-error§: the last resort**
Lives in the root of §app/§ and **replaces the root layout** when the root layout or template fails. Because of that it **must define its own §<html>§ and §<body>§**, and it does not get your global styles or theme. It is a Client Component, so it cannot export §metadata§.

**9. §not-found§: the 404 UI**
- Rendered when you call §notFound()§ (from §next/navigation§) in a segment. That throws a §NEXT_HTTP_ERROR_FALLBACK;404§ error, stops rendering that segment, and adds §<meta name="robots" content="noindex">§.
- **Status code:** the docs say streamed responses get **200** and non-streamed ones **404**. In this project, a missing entry returned HTTP 200 with the not-found UI, which matches that.
- For URLs that match **no route at all**, the docs describe §global-not-found§ (behind the §experimental.globalNotFound§ flag), useful when there are several root layouts.

**10. §route§: API endpoints**
Supports §GET§, §POST§, §PUT§, §PATCH§, §DELETE§, §HEAD§ and §OPTIONS§ (if you do not define §OPTIONS§, Next.js adds it). It uses the standard Web §Request§ and §Response§ APIs. A §route§ and a §page§ in the same folder would both claim the same URL, so keep them in different folders.
§§§ts
export async function GET() {
  return Response.json({ message: "Hello" });
}
§§§

**11. §default§: the parallel-routes fallback**
Used with parallel routes (§@slot§ folders). On a soft navigation Next.js remembers each slot's state; on a **full page load** it cannot, so it renders §default§ for slots it cannot recover. Without one, a named slot raises an error. §children§ is an implicit slot, so it may need a §default§ too. (Lesson 11 covers this in depth.)

**12. Special files that are not in a route folder**
| Where | File | Job |
|---|---|---|
| §app/§ | §favicon§, §icon§, §apple-icon§ | App and browser icons (files, or generated with code) |
| §app/§ | §opengraph-image§, §twitter-image§ | Social sharing images |
| §app/§ | §sitemap§, §robots§ | §sitemap.xml§ and §robots.txt§ (static or generated) |
| §app/§ | §manifest§ | Web app manifest |
| root or §src/§ | §proxy.ts§ | Runs before a request completes (called middleware before Next.js 16) |
| root or §src/§ | §instrumentation.ts§ | Monitoring and OpenTelemetry setup |
| root | §mdx-components.tsx§ | Components used when rendering MDX |

**13. Where does an error or a 404 go?**
| What happens | Who handles it |
|---|---|
| A page throws | The §error.tsx§ in the same segment (or the nearest parent) |
| A layout throws | The §error.tsx§ of the **parent** segment |
| The root layout throws | §global-error.tsx§ |
| §notFound()§ is called | The nearest §not-found.tsx§ |
| A page is slow | The nearest §loading.tsx§ (or an explicit §<Suspense>§) shows |

**14. In PrepHub**
- §app/layout.tsx§ is the root layout; §(public)/layout.tsx§, §(auth)/layout.tsx§, §admin/layout.tsx§ and §[category]/[section]/layout.tsx§ are the area layouts.
- §(public)/error.tsx§ (a Client Component) catches public page errors and §(public)/not-found.tsx§ renders public 404s; §app/not-found.tsx§ is the app-wide fallback.
- §sitemap.ts§, §robots.ts§ and §icon.svg§ are metadata files; §src/proxy.ts§ guards §/admin§.
- PrepHub has one §template.tsx§, in the entry folder (§[category]/[section]/[entry]/template.tsx§), which wraps each entry in a §<div>§ and is recreated when the entry changes; it sits below the section layout, so the side panel is unaffected. It does not use §loading.tsx§ or §global-error.tsx§.

**15. Practice (use any Next.js app; expected results come from the docs, so tell me if anything differs)**
1. **error:** add §error.tsx§ (with §"use client"§) beside a page and make the page throw. *Expected: the error UI replaces the page, and the layout stays.*
2. **layout error:** make the **layout** in the same folder throw instead. *Expected: that folder's §error.tsx§ does not catch it; the parent's does.*
3. **loading:** add §loading.tsx§ and an §await§ of a 2-second promise in the page. *Expected: the loading UI appears at once, then the page.*
4. **template vs layout:** put a counter button in a layout and in a template (both Client Components), click each, then navigate to a sibling page. *Expected: the layout's count survives; the template's resets. With Cache Components on, a page you **revisit** can get its old state back (the live example shows this).*
5. **not-found:** call §notFound()§ in a dynamic page for an unknown slug and add §not-found.tsx§. *Expected: your 404 UI.* Check the HTTP status with §curl -I§.
6. **route:** create §app/api/hello/route.ts§ with a §GET§ and open §/api/hello§. *Expected: JSON.*

**Common mistakes**
1. §error.tsx§ without §"use client"§.
2. Expecting §error.tsx§ to catch errors from the §layout§ in the **same** segment.
3. A §global-error§ without §<html>§ and §<body>§.
4. A shared §loading.tsx§ everywhere: it can hide real 404s behind a 200 and flash on every click.
5. Naming a helper §page.tsx§, §layout.tsx§ or §route.ts§.
6. A §route.ts§ and a §page.tsx§ in the same folder.

**Official documentation**
- [Project structure: routing files and the component hierarchy](https://nextjs.org/docs/app/getting-started/project-structure)
- [page](https://nextjs.org/docs/app/api-reference/file-conventions/page), [layout](https://nextjs.org/docs/app/api-reference/file-conventions/layout), [template](https://nextjs.org/docs/app/api-reference/file-conventions/template), [loading](https://nextjs.org/docs/app/api-reference/file-conventions/loading)
- [error and global-error](https://nextjs.org/docs/app/api-reference/file-conventions/error), [not-found](https://nextjs.org/docs/app/api-reference/file-conventions/not-found), [notFound()](https://nextjs.org/docs/app/api-reference/functions/not-found), [Error handling guide](https://nextjs.org/docs/app/getting-started/error-handling)
- [route](https://nextjs.org/docs/app/api-reference/file-conventions/route), [default](https://nextjs.org/docs/app/api-reference/file-conventions/default), [Parallel routes](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes)
- Metadata files: [icons](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons), [opengraph-image](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image), [sitemap](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap), [robots](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots), [manifest](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest)
- [proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy), [instrumentation](https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation), [mdx-components](https://nextjs.org/docs/app/api-reference/file-conventions/mdx-components)`, 14, ["create-next-app-and-structure", "loading-error-not-found-files", "layouts-and-templates", "route-handlers", "layout-vs-template-example"]),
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
          lesson(G3, "server-client-rendering-and-hydration", "Server rendering, client rendering and hydration", "Where each part of a page runs, what the browser receives, and how hydration makes it interactive.", ["Rendering", "Hydration", "Server Components", "Client Components"],
`**The three ideas**
| Term | In one sentence |
|---|---|
| **Server rendering** | The server runs your Server Components (and the first pass of your Client Components) and sends ready content |
| **Client rendering** | The browser runs React code (Client Components) to build and update the page |
| **Hydration** | React connects the server's static HTML to the running Client Components, so the page becomes interactive |

**What the browser receives on the first visit.** The official docs describe three pieces, used in this order:
1. **HTML**: shows a fast, **non-interactive** preview of the page at once.
2. **RSC payload**: a compact description of the rendered Server Components, used to line up the server and client component trees.
3. **JavaScript**: used to **hydrate** the Client Components and make the app interactive.

§§§text
Server                                     Browser
renders Server Components  → RSC payload
renders Client Components' first pass
builds HTML  ──────────────────────────►   shows the HTML            (you can SEE the page)
                                           downloads JavaScript
                                           HYDRATION                  (you can USE the page)
                                           later: useEffect, fetches, updates
§§§

**1. Server rendering (Server Components)**
- Pages and layouts are Server Components by default.
- They run **only on the server**, send **no JavaScript** to the browser, and can read a database, call an API with secrets, or use §async§/§await§ directly.
- They **cannot** use §useState§, §useEffect§, click handlers or browser APIs such as §window§ and §localStorage§.
- Their output is the **RSC payload**; together with the Client Components' first pass it is turned into the HTML you receive.

**2. Client rendering (Client Components)**
- You create one by writing §"use client"§ at the very **top of a file**, above the imports. It is a **file-level** directive: everything that file imports becomes part of the browser bundle too. It is not written on a single function.
- Client Components can use state, effects, event handlers and browser APIs.
- **A Client Component is not browser-only.** On the first visit it is rendered on the server **once**, so the first HTML already contains its content, and then again in the browser. The server pass cannot run §useEffect§ or any handler.
- To skip the server pass on purpose, use §next/dynamic§ with §ssr: false§ **inside a Client Component** (the docs say it is not allowed in Server Components).
- On **later navigations** with §<Link>§, Client Components are rendered entirely in the browser from the prefetched RSC payload, without server HTML.

**3. Hydration**
HTML is only text. It can show a button, but it **cannot hold the §onClick§ function or the §useState§ value**. Those must exist in the browser's memory. So React:
1. runs the Client Components again, in the browser;
2. walks the **existing** HTML next to the result and **adopts** each element instead of creating a new one;
3. attaches the event handlers and state;
4. runs the effects (§useEffect§).
Until step 3 is done, the page looks ready but is not interactive.

**A worked example**
§§§tsx
"use client";
export function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Clicked {n}</button>;
}
§§§
- **Server pass:** produces §<button>Clicked 0</button>§. The §onClick§ cannot be sent in HTML, so it is dropped.
- **Browser pass (hydration):** runs §Counter§ again, creates §n§ and the handler, finds the existing button and connects them.

**Why the output of both passes must match.** React compares what it rebuilt with the HTML it received. A difference is a **hydration mismatch** (a warning, and React may redo part of the page). The usual causes are values that differ between server and browser: §Date.now()§, §Math.random()§, §localStorage§, §window§, the time zone. The fix PrepHub uses: render the same neutral output first, then fill it in inside §useEffect§, which runs only in the browser.

**What hydration costs and how to reduce it**
- Every Client Component's code must download and run again.
- **Server Components never hydrate**, so move work to them wherever you can.
- Put §"use client"§ on the **smallest interactive piece**, not on a whole page. A Server Component can import a small client file, and can pass Server Components to it as §children§.
- Keep bundles small. §<Suspense>§ lets React hydrate separate parts independently and look after the part the user interacts with first.

**What was measured in the labs and in PrepHub**
- **Lab, server list:** its text was in the server HTML (one §<li>Event loop</li>§ match) and visible after about **21 to 34 ms**. **Client list:** the HTML had only its box and "Loading…", and the list appeared after about **1.95 s** (JavaScript, hydration, then its own API call; that test pane stretches client work).
- **A Client Component is in the server HTML:** the study checklist is a Client Component, and the server HTML already holds all **68 checkboxes** (disabled, unticked).
- **Hydration is visible in the DOM:** a checkbox in the server HTML had **no React properties**; after hydration the same element had three (§__reactFiber…§, §__reactProps…§) and was enabled.
- **Hydration is scheduled work:** in a background browser tab, the streamed part of a page did not hydrate until the tab was brought to the front.
- **Lab, hydration demo:** the page froze for about 1.5 s while it hydrated (the demo keeps the browser busy on purpose). Whether a click inside that window is delayed or lost was **not measured**.

**Where each is used in PrepHub**
| Part | Kind | Why |
|---|---|---|
| Home, topic and lesson pages, §SiteHeader§, §Announcement§ | Server | Same for everyone, no interactivity |
| §AccountLink§ ("Log in" or "Admin") | Client | The browser asks §/auth/me§, so the cached page stays identical for everyone |
| §LoginForm§, §SessionGate§ | Client | State, validation, calls to the API from the browser |
| Admin screens | Client | Login that only the browser can renew; tables and forms |
| Study checklist | Client | Ticks live in §localStorage§; boxes stay disabled until hydration |

**Common mistakes**
1. §"use client"§ on a whole page: everything below it hydrates.
2. Fetching in §useEffect§ content that the first paint or search engines need: fetch it in a Server Component.
3. Reading §localStorage§, §window§ or §Date.now()§ while rendering: the passes differ and hydration mismatches.
4. Believing a Client Component is browser-only: it is also rendered once on the server.

**Official documentation**
- [Server and Client Components (Next.js)](https://nextjs.org/docs/app/getting-started/server-and-client-components): how the server and the first load work, and what hydration is.
- [Glossary (Next.js)](https://nextjs.org/docs/app/glossary): RSC payload, hydration, prerendering, static shell, streaming.
- [Lazy loading, and ssr: false (Next.js)](https://nextjs.org/docs/app/guides/lazy-loading)
- [Streaming (Next.js)](https://nextjs.org/docs/app/guides/streaming)
- [Hydration errors (Next.js)](https://nextjs.org/docs/messages/react-hydration-error)
- [Server Components (React)](https://react.dev/reference/rsc/server-components), ["use client" (React)](https://react.dev/reference/rsc/use-client), [hydrateRoot (React)](https://react.dev/reference/react-dom/client/hydrateRoot), [Suspense (React)](https://react.dev/reference/react/Suspense)`, 9, ["server-and-client-components-basics", "lab-server-vs-client-and-hydration", "static-and-dynamic-rendering"]),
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

- A slug **not** returned is rendered on demand at its first visit and then cached (this is the default; set §dynamicParams = false§ to return 404 instead. With Cache Components on, §dynamicParams§ is not allowed: call §notFound()§ in the page instead).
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

          // ------------------------------------------------------------------ 7. Configuring Next.js (next.config)
          lesson(GC, "config-the-file", "next.config: the file, its formats and when it runs", "ts, mjs, js, function and async forms, and the phase argument.", ["Configuration", "next.config"],
`Next.js is configured in one file at the project root. It is **plain Node.js code**, not JSON, and it is used by the **server and build phases only**: it is never included in the browser bundle.

**Formats** (any one of):
- §next.config.ts§ (TypeScript, typed with §NextConfig§) — what PrepHub uses
- §next.config.mjs§ (ES module) and §next.config.js§ (CommonJS, §module.exports§)
- §.cjs§ and §.cts§ are **not** supported.

§§§ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* options */
};
export default nextConfig;
§§§

**A function instead of an object**, optionally async, receiving the **phase** (so development and production can differ):

§§§js
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default (phase, { defaultConfig }) => {
  if (phase === PHASE_DEVELOPMENT_SERVER) return { /* dev only */ };
  return { /* every other phase */ };
};
§§§

Things to remember:
- It is read **once when the server starts**, so a restart is needed after editing it (and after changing environment variables it reads).
- It is **not parsed by webpack or Babel**: avoid syntax your Node version does not support.
- None of the options are required; search the docs for the feature you need.
- Next.js 15.1+ has an **experimental helper** (§unstable_getResponseFromNextConfig§ from §next/experimental/testing/server§) to unit test your §headers§, §redirects§ and §rewrites§.`, 4, ["config-the-option-map"]),
          lesson(GC, "config-the-option-map", "The option map: what next.config can configure", "A one-screen overview of the important options, grouped by purpose.", ["Configuration", "next.config"],
`The official reference lists around 70 options. Grouped by what they do (status as listed in the Next.js **16.3** docs; this project runs **15.5**, see the version lesson):

| Group | Options |
|---|---|
| **Routing** | §redirects§, §rewrites§, §headers§, §basePath§, §trailingSlash§, §skipTrailingSlashRedirect§, §pageExtensions§ (Pages Router) |
| **Build output** | §output§ (§standalone§ / §export§), §distDir§, §generateBuildId§, §deploymentId§, §assetPrefix§, §outputHashSalt§ |
| **Assets** | §images§, §compress§, §crossOrigin§, §cssChunking§, §inlineCss§ |
| **Bundling** | §turbopack§, §webpack§, §transpilePackages§, §serverExternalPackages§, §optimizePackageImports§ (experimental), §productionBrowserSourceMaps§ |
| **React / language** | §reactStrictMode§, §reactCompiler§, §typedRoutes§, §typescript§ |
| **Caching** | §staleTimes§ (experimental), §cacheHandler§, §cacheMaxMemorySize§, §expireTime§, §cacheComponents§ and §cacheLife§ (16) |
| **Server Actions** | §serverActions§ (under §experimental§): §allowedOrigins§, §bodySizeLimit§ |
| **Development** | §allowedDevOrigins§, §logging§, §devIndicators§, §onDemandEntries§, §serverComponentsHmrCache§ |
| **Environment** | §env§ (legacy) |
| **Misc** | §poweredByHeader§, §generateEtags§, §httpAgentOptions§, §htmlLimitedBots§, §webVitalsAttribution§, §taint§, §authInterrupts§, §urlImports§ |

Three other places also configure the app: **environment files** (§.env.local§), **§middleware.ts§** (renamed §proxy§ in 16) with its §config.matcher§, and **route segment config** exported from a page or layout (§export const revalidate = 60§, §dynamic§, §dynamicParams§).

You will use a handful of these in most projects: **rewrites/redirects/headers**, **images**, **output**, **typedRoutes**, and the caching and server-action options when you self-host.`, 4),
          lesson(GC, "config-route-matching-syntax", "Matching syntax shared by redirects, rewrites and headers", "Path parameters, wildcards, regex, has and missing.", ["Configuration", "next.config", "Routing"],
`All three route options use the same pattern language (based on **path-to-regexp**). Patterns are **anchored at the start**: §/blog/:slug§ does not match §/archive/blog/x§.

| Pattern | Matches |
|---|---|
| §/blog/:slug§ | one segment (§/blog/a§, not §/blog/a/b§); reuse as §:slug§ in the destination or header value |
| §/blog/:slug*§ | zero or more segments |
| §/blog/:slug+§ | one or more segments |
| §/blog/:slug?§ | zero or one segment |
| §/post/:id([0-9]+)§ | a segment that matches a regex (digits only) |

Characters used by the syntax — §( ) { } : * + ?§ — must be escaped with §\\§ when you mean them literally.

**Conditions** with §has§ (must be present) and §missing§ (must be absent). Each item has a §type§ of §header§, §cookie§, §host§ or §query§, a §key§, and an optional §value§. **All** of §source§ and every §has§ must match, and no §missing§ may match.

§§§ts
{
  source: "/specific/:path*",
  has: [
    { type: "query", key: "page", value: "home" },
    { type: "cookie", key: "authorized", value: "true" },
  ],
  destination: "/another/:path*",
  permanent: false,
}
§§§

A §value§ can be a regex-like string with a **named capture group** (§first-(?<name>.*)§), usable as §:name§ in the destination. A rule can also set §basePath: false§ or §locale: false§ to opt out of those prefixes.`, 4, ["config-redirects", "config-rewrites", "config-headers"]),
          lesson(GC, "config-redirects", "redirects(): send the browser somewhere else", "Status codes, query pass-through, and when they run.", ["Configuration", "next.config", "Routing"],
`§redirects()§ returns an array (it can be async) of rules with §source§, §destination§ and §permanent§.

§§§ts
async redirects() {
  return [
    { source: "/about", destination: "/", permanent: true },
    { source: "/old-blog/:slug", destination: "/news/:slug", permanent: false },
  ];
}
§§§

- §permanent: true§ sends **308**, §false§ sends **307**. Next.js avoids 301/302 because older browsers could turn a POST into a GET; 307/308 **preserve the method**. If you must use another code, give §statusCode§ **instead of** §permanent§ (not both).
- A **permanent redirect is cached by browsers and search engines**: be sure before using it.
- **Query strings pass through**: §/old-blog/post-1?hello=world§ goes to §/blog/post-1?hello=world§.
- Redirects are checked **before the filesystem**, so they win over real pages and public files, and they run **after** §headers§ and **before** middleware (§proxy§).
- Always write the **slash before a colon** in parameters (§/:slug§); otherwise the text is literal and you risk an infinite redirect.
- Destinations can be **external** (§https://…§, with §basePath: false§ when a §basePath§ is configured).
- With the App Router you may list locales as **hard-coded paths** only; dynamic per-request locale redirects belong in middleware.
- In Route Handlers and Server Components use §redirect()§ from §next/navigation§ when the decision depends on data.`, 4, ["config-route-matching-syntax"]),
          lesson(GC, "config-rewrites", "rewrites(): serve other content under the same URL", "Three phases, query handling, external proxying and incremental adoption.", ["Configuration", "next.config", "Routing"],
`A rewrite maps a request path to a different destination **without changing the URL** (it acts like a proxy). Rewrites are applied to **client-side navigation** too: §<Link href="/about">§ can serve the content of §/§ while the URL stays §/about§.

**Plain array** = applied **after** the filesystem and **before** dynamic routes. An **object of three arrays** gives control:

§§§ts
async rewrites() {
  return {
    beforeFiles: [ /* can override real pages and public files */ ],
    afterFiles:  [ /* after pages/public files, before dynamic routes */ ],
    fallback:    [ /* after everything, including dynamic routes: last chance before a 404 */ ],
  };
}
§§§

**Order Next.js checks:** headers → redirects → middleware (§proxy§) → §beforeFiles§ → public files, §_next/static§ and static pages → §afterFiles§ → dynamic routes → §fallback§.

**Parameters:** if **none** of the matched parameters appears in the destination, they are appended to the **query string**; if **any** is used, none are appended (add them manually in the destination if you need them).

**External destinations** make Next.js a reverse proxy: §{ source: "/blog/:slug", destination: "https://example.com/blog/:slug" }§. With §trailingSlash: true§ include the slash in both source and destination.

**Incremental adoption**: a §fallback§ rewrite to your old site (§/:path*§ → §https://old-site.com/:path*§) lets you migrate page by page without changing the config each time.

PrepHub uses a rewrite for §/api/*§ so the browser sees one origin (no CORS, first-party cookies).`, 5, ["config-redirects", "config-route-matching-syntax"]),
          lesson(GC, "config-headers", "headers(): custom HTTP response headers", "Security headers, matching, precedence and the Cache-Control exception.", ["Configuration", "next.config", "Security"],
`§headers()§ returns rules with a §source§ and a list of §{ key, value }§ headers, and optional §has§/§missing§, §basePath§ and §locale§. They are checked **before the filesystem**.

§§§ts
async headers() {
  return [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ];
}
§§§

**Precedence:** when two rules match the same path and set the **same key**, the **last one wins**. Matched parameters can be used in values and keys (§value: ":slug"§).

**Common security headers:** §Strict-Transport-Security§ (HTTPS only), §X-Content-Type-Options: nosniff§, §Referrer-Policy§, §Permissions-Policy§, and a **Content-Security-Policy** (set per request with a nonce when scripts must be locked down). §X-Frame-Options§ is superseded by CSP §frame-ancestors§.

**CORS for Route Handlers** can be added here (§Access-Control-Allow-Origin§, §-Methods§, §-Headers§): list your real origin instead of §*§ when credentials are involved.

**Exception:** Next.js sets §Cache-Control: public, max-age=31536000, immutable§ on truly immutable, hashed assets and **you cannot override it**; you may set §Cache-Control§ for other responses.`, 4, ["config-route-matching-syntax", "security-headers-csp-nextjs"]),
          lesson(GC, "config-output", "output: standalone and static export", "Shrink deployments, or produce plain HTML files.", ["Configuration", "next.config", "Docker", "Deployment"],
`§output§ changes what §next build§ produces.

**§output: "standalone"§** — Next.js traces which files each page needs (with §@vercel/nft§) and copies only those, plus the needed parts of §node_modules§, into **§.next/standalone§**. That folder runs **without installing dependencies** and contains a minimal §server.js§ (use it instead of §next start§). It is ideal for **Docker**.

§§§bash
node .next/standalone/server.js            # PORT=8080 HOSTNAME=0.0.0.0 to choose the address
cp -r public .next/standalone/             # public/ and .next/static are NOT copied automatically:
cp -r .next/static .next/standalone/.next/ # normally a CDN serves them; otherwise copy them
§§§

**Tracing options** (for monorepos or missed files): §outputFileTracingRoot§ (trace from a parent folder), §outputFileTracingIncludes§ and §outputFileTracingExcludes§ (route-glob keys, glob values resolved from the project root; they do not affect fully static pages or Edge routes).

**§output: "export"§** — produces plain **static HTML/CSS/JS** you can host on any static server or S3. It cannot use server features: no Server Actions, middleware/proxy, ISR, or dynamic rendering without pre-known params. With §trailingSlash: true§ a page becomes §/about/index.html§.

**Related:** §distDir§ (build folder, default §.next§), §generateBuildId§ and §deploymentId§ (see the build-ids lesson).`, 4, ["docker-standalone-output"]),
          lesson(GC, "config-images", "images: configuring next/image", "Allowed sources, formats, sizes, caching and custom loaders.", ["Configuration", "next.config", "Performance", "Security"],
`The §images§ object configures the **Image Optimization API** (§/_next/image§) used by §next/image§.

**Allow lists (security).** Next.js only optimises images you explicitly allow:
- **§remotePatterns§**: external sources, with §protocol§, §hostname§, §port§, §pathname§ and §search§. Wildcards: §*§ = one segment or subdomain, §**§ = any number (at the **end** of a path or the **start** of a hostname). **Omitted fields mean "match anything"**, which is risky: be specific.
- **§localPatterns§**: allowed local paths (and exact query strings).
- §domains§ is **deprecated** (since 14) because it cannot restrict protocol, port or path.

§§§ts
images: {
  remotePatterns: [{ protocol: "https", hostname: "assets.example.com", pathname: "/account123/**", search: "" }],
}
§§§

**Output tuning**
- §formats§: default WebP; §["image/avif", "image/webp"]§ prefers AVIF (smaller but slower to encode, and each format is cached separately).
- §deviceSizes§ (default 640…3840) and §imageSizes§ (32…384) drive the generated §srcset§ widths.
- §qualities§: the allowed quality values (default §[75]§); **required** from Next.js 16 so users cannot request unbounded variants.
- §minimumCacheTTL§: cache lifetime of optimised images (default 4 hours in the 16 docs; **60 seconds in 15**, so check your version). There is no invalidation: keep it modest or change the §src§.
- §maximumRedirects§ (follow redirects when fetching remote images; 0 disables) and §maximumDiskCacheSize§.

**Other**: §loader§/§loaderFile§ (a custom or CDN loader: Cloudinary, Imgix, CloudFront…), §path§ (change §/_next/image§), §disableStaticImages§, §customCacheHandler§ (store optimised images with your §cacheHandler§).

If you self-host behind a proxy/CDN, it must **forward the §Accept§ header** so the right format is chosen.`, 5, ["nextjs-image-font-optimisation"]),
          lesson(GC, "config-basepath-trailing-slash-asset-prefix", "basePath, trailingSlash and assetPrefix", "Serve under a sub-path, control slashes, and put assets on a CDN.", ["Configuration", "next.config", "Routing"],
`**§basePath: "/docs"§** deploys the app under a **sub-path** of a domain. It is applied to links (§next/link§, the router) automatically, so §/about§ becomes §/docs/about§. It is **inlined at build time**: changing it needs a rebuild. For §next/image§ with a local file you must include the prefix in §src§ (§/docs/me.png§). Redirects, rewrites and headers are prefixed too unless a rule sets §basePath: false§ (allowed for external destinations only).

**§trailingSlash§** — by default Next.js redirects §/about/§ to §/about§ (308). Set §trailingSlash: true§ for the opposite (§/about§ → §/about/§). Files with extensions and §/.well-known/*§ are exempt. With §output: "export"§ a page is written as §/about/index.html§. If you use it, add slashes to rewrite sources and destinations too. **§skipTrailingSlashRedirect: true§** turns the automatic redirect off so you can handle slashes yourself in middleware.

**§assetPrefix§** serves the JavaScript and CSS under §/_next/static§ from a **CDN** (§https://cdn.example.com§). Upload the contents of §.next/static§ to the CDN as §_next/static§ and **never** the rest of §.next§. It does **not** affect files in §public/§; prefix those yourself. Prefer §basePath§ for sub-path hosting. It is often set only outside development, using the **phase** argument.

In this project a trailing-slash detail mattered: Swagger UI at §/api-docs/§ needed extra rewrites because the website normalises the slash away (see the PrepHub config lesson).`, 4, ["config-the-file"]),
          lesson(GC, "config-env-and-build-ids", "env, generateBuildId and deploymentId", "Inlined values, and a stable identity for multi-server builds.", ["Configuration", "next.config", "Deployment"],
`**§env§** (legacy) — values listed in §env: { customKey: "my-value" }§ are **inlined into the JavaScript bundle at build time** (§process.env.customKey§ becomes a literal), whether or not their name starts with §NEXT_PUBLIC_§. You cannot destructure §process.env§ for these. The docs call it a legacy API: prefer **environment variables** (§.env§ files; §NEXT_PUBLIC_*§ only for values meant for the browser) and read secrets only on the server.

**§generateBuildId§** — Next.js identifies each build with an id, and **the same build must be used by all containers** serving it. If you rebuild per environment, return a **stable id** (for example the git hash) so instances agree:

§§§ts
generateBuildId: async () => process.env.GIT_HASH ?? null,
§§§

**§deploymentId§** — a deployment identifier used for **version skew protection** and cache busting: when a visitor's open page was built by an older deployment than the server now running, Next.js can detect it (and refresh). When set, a constant build id is used and §generateBuildId§ has no effect.

**§distDir§** — a custom build folder instead of §.next§ (PrepHub uses an environment variable so a test server never overwrites the real build output).

**§outputHashSalt§** adds a salt to content-addressed output file names.`, 4, ["env-variables-next-public", "cfg-build-time-vs-runtime"]),
          lesson(GC, "config-language-and-compiler", "reactStrictMode, reactCompiler, typedRoutes and typescript", "React and TypeScript behaviour.", ["Configuration", "next.config", "React", "TypeScript"],
`**§reactStrictMode§** — React Strict Mode (development only: double renders and an extra mount/unmount of effects to expose impure code and missing cleanup). Since Next.js 13.5.1 it is **on by default with the App Router**; set §false§ only if you must (or wrap parts with §<React.StrictMode>§ instead).

**§reactCompiler§** — enables the **React Compiler**, which adds memoisation automatically. Install §babel-plugin-react-compiler§, then §reactCompiler: true§ (a top-level option in the 16 docs; in Next.js 15 it was configured under §experimental§). Next.js only runs it on files that contain JSX or hooks, so builds stay fast. For **opt-in mode** use §reactCompiler: { compilationMode: "annotation" }§ and mark components with §"use memo"§ (§"use no memo"§ opts out).

**§typedRoutes: true§** — statically typed links: TypeScript checks the §href§ of §<Link>§ against your real routes (stable top-level option).

**§typescript§**
- §ignoreBuildErrors§ (default §false§): when §true§, **type checking is skipped entirely** in §next build§. Dangerous: only do it if you type-check elsewhere in CI.
- §tsconfigPath§ (default §tsconfig.json§): a different file for builds (for example §tsconfig.build.json§).

**ESLint:** the 16 docs list no §eslint§ config option. Run the §eslint§ CLI yourself (as PrepHub does with §yarn lint§) rather than relying on the build.

**Other output options:** §compress§ (gzip by default with §next start§; set §false§ when nginx/CDN compresses), §poweredByHeader: false§ (drop §X-Powered-By§), §productionBrowserSourceMaps§ (ship source maps for debugging production), §crossOrigin§ (adds the attribute to §next/script§ tags).`, 5, ["config-the-option-map"]),
          lesson(GC, "config-bundling-and-packages", "Bundling: turbopack, webpack and package options", "Control how dependencies are compiled and bundled.", ["Configuration", "next.config", "Performance"],
`**§serverExternalPackages§** — dependencies used by Server Components and Route Handlers are bundled automatically. List packages that rely on **native Node.js features** to load them with plain §require§ instead. Next.js already opts out a built-in list that includes §@prisma/client§, §prisma§, §pg§, §express§, §pino§, §sharp§, §bcrypt§, §mongoose§ and more. It was called §experimental.serverComponentsExternalPackages§ before 15.

**§transpilePackages§** — compile a dependency that ships raw TypeScript/JSX (or modern syntax) from §node_modules§, or a workspace package in a monorepo. Package names only (no paths or globs). A package cannot be in both this list and §serverExternalPackages§.

**§optimizePackageImports§** (under §experimental§) — for packages with huge barrel files (icon sets, UI kits): only the modules you actually import are loaded. Popular ones (§lucide-react§, §date-fns§, §@mui/material§, §react-icons§…) are optimised by default.

**§turbopack§** (top-level since 15.3; §experimental.turbo§ before) — options for Next.js's Rust bundler: §root§ (project root; auto-detected from the lockfile), §rules§ (apply supported webpack loaders such as §@svgr/webpack§, with §as§, §condition§ and §type§), §resolveAlias§, §resolveExtensions§, §debugIds§. Turbopack needs no loaders for CSS or modern JavaScript.

**§webpack§** — a function §(config, { buildId, dev, isServer, nextRuntime, defaultLoaders, webpack }) => config§ to customise webpack. It runs **three times** (client, server, edge). Changes are **not covered by semver**, so prefer built-in features and plugins (§@next/mdx§, §@next/bundle-analyzer§).

**Measure:** use §@next/bundle-analyzer§ before and after changing any of these.`, 5, ["reduce-bundle-size"]),
          lesson(GC, "config-caching-options", "Caching options: staleTimes, cacheHandler, cacheComponents", "Tune the browser cache, share the server cache, and the 16 caching model.", ["Configuration", "next.config", "Caching"],
`**§experimental.staleTimes§** — overrides how long the **client (router) cache** keeps page segments: §dynamic§ (default **0 s** since 15) and §static§ (default **5 minutes**). Layouts are not refetched on every navigation, and back/forward still restores scroll position. It is **experimental**.

**§cacheHandler§** (stable since 14.1) — a module that stores and revalidates Next.js's **server cache** (ISR pages, route handler responses, optimised images, fetch data) in durable or shared storage such as **Redis**. Needed when **several instances** must share one cache. It implements §get(key, ctx)§, §set(key, data, ctx)§, §revalidateTag(tag)§ and §resetRequestCache()§; keys are **opaque**, preserve them exactly. Pair it with **§cacheMaxMemorySize§** (set §0§ to disable the default in-memory cache). With §images.customCacheHandler: true§ it also stores optimised images.

**§expireTime§** — the stale-while-revalidate **expire time** for ISR pages (seconds).

**§cacheComponents§ (16)** — turns on the **§use cache§** model: data is dynamic by default and you opt in to caching with §"use cache"§, §cacheLife§ and §cacheTag§; it makes **Partial Prerendering the default** (a static shell with dynamic holes) and replaces §experimental.ppr§, §dynamicIO§ and §useCache§. It needs the **Node.js runtime** and uses React's §<Activity>§ to preserve state across navigation. Its handlers are configured with **§cacheHandlers§ (plural)**; the singular §cacheHandler§ does not apply to §use cache§.

**§logging.fetches§** (development) can print full fetch URLs and cache hits, useful when debugging caching.

PrepHub today uses defaults. If you self-host with several instances, a shared §cacheHandler§ is the option to add (see the caching lesson in the concepts above).`, 5, ["next-caching-explained", "self-hosting-caching-multiple-instances"]),
          lesson(GC, "config-server-actions-options", "serverActions: allowedOrigins and bodySizeLimit", "CSRF origin checks behind proxies, and upload size.", ["Configuration", "next.config", "Server Actions", "Security"],
`Server Actions are configured under **§experimental.serverActions§** (as documented for 15 and 16):

§§§ts
experimental: {
  serverActions: {
    allowedOrigins: ["my-proxy.com", "*.my-proxy.com"],
    bodySizeLimit: "2mb",
  },
},
§§§

**§allowedOrigins§** — a Server Action is a public POST endpoint, so to prevent **CSRF** Next.js compares the **host in the §Origin§ header** with the app's own host (from §x-forwarded-host§ or §host§) and rejects the request if they differ. By default only the **same origin** is allowed. Add extra safe hosts here. Only the **host** is matched (hostname plus port if present): §my-proxy.com§ does **not** match §my-proxy.com:8443§. Wildcards: §*§ = exactly one label, §**§ = one or more (only at the start). A request with **no Origin header** is allowed through with a warning. The check runs in production too.

**Behind a reverse proxy**: no entry is needed if the proxy forwards the **public host** in §x-forwarded-host§. If it forwards its own host, the browser's host and the server's host differ and you must list the public one.

**§bodySizeLimit§** — the maximum request body for an action: **1 MB by default**; a number of bytes or a string like §"500kb"§ or §"3mb"§. It applies to the raw body including multipart overhead, so leave 10-20 KB of headroom for uploads. For big files prefer **presigned direct-to-storage uploads**.

Security still depends on the action itself: **authenticate, authorise and validate inside every action**.`, 4, ["server-actions-security"]),
          lesson(GC, "config-dev-options", "Development options: allowedDevOrigins, logging and friends", "Make local development safer and easier to debug.", ["Configuration", "next.config"],
`**§allowedDevOrigins§** — Next.js **blocks cross-origin requests to dev-only assets and endpoints** by default. If you open the dev server through another hostname (a tunnel, a local domain like §local-origin.dev§), list it: §allowedDevOrigins: ["local-origin.dev", "*.local-origin.dev"]§. Only the **hostname** is matched (no scheme or port); §*§ is one label, §**§ one or more at the start. §localhost§ and the hostname the server started with are always allowed. Remote tunnels may need the same host in §serverActions.allowedOrigins§ too.

**§logging§** (development only):
- §fetches: { fullUrl: true, hmrRefreshes: true }§ — log full fetch URLs, and fetches restored from the HMR cache.
- §incomingRequests: { ignore: [/\\/health/] }§ or §false§ — choose which requests are logged.
- §serverFunctions: false§ — hide Server Function call logs.
- §browserToTerminal§ (16.2+) — forward browser §console§ output (§"warn"§, §"error"§ or §true§) to the terminal.
- §logging: false§ turns it all off.

**§devIndicators§** configures the on-screen route indicator; **§onDemandEntries§** controls how long dev pages stay in memory; **§serverComponentsHmrCache§** keeps fetch responses across hot-reload refreshes so you do not hit your API on every edit.

**Two reminders:** restart §next dev§ after editing §next.config§ or env files, and use a separate §distDir§ when running a second dev server from the same folder.`, 4, ["config-the-file"]),
          lesson(GC, "config-version-differences", "Next.js 15 vs 16: what changes in the configuration", "This project runs 15.5; the docs describe 16.3.", ["Configuration", "next.config", "Migration"],
`The official page you read online documents the **latest** version (16.3 at the time of writing); PrepHub pins **15.5.27**. Know the differences when copying examples:

| Topic | 15.x (this project) | 16.x (latest docs) |
|---|---|---|
| Middleware file | §middleware.ts§ | renamed **§proxy§** (and §skipMiddlewareUrlNormalize§ became §skipProxyUrlNormalize§) |
| Turbopack option | §experimental.turbo§ until 15.2, top-level §turbopack§ from **15.3** | top-level §turbopack§ with more options (§rules.*.condition§, §debugIds§…) |
| React Compiler | under §experimental§ | top-level §reactCompiler§ |
| Caching model | §fetch§ **not cached by default** (since 15), router cache §dynamic§ stale time **0** | adds **§cacheComponents§** (§"use cache"§, §cacheLife§, §cacheTag§); replaces §experimental.ppr§, §dynamicIO§, §useCache§ |
| Images | §minimumCacheTTL§ default 60 s (check your version), §qualities§ optional | §minimumCacheTTL§ default 4 h, **§qualities§ required**, more limits (§maximumRedirects§, §maximumDiskCacheSize§) |
| Server Actions options | §experimental.serverActions§ | still under §experimental§ in the docs |
| §staleTimes§, §optimizePackageImports§ | experimental | still marked experimental |
| §serverExternalPackages§ | stable since 15 (was §experimental.serverComponentsExternalPackages§) | stable |
| §typedRoutes§ | stable top-level in recent 15.x | stable |
| Dev logging | §logging.fetches§, §incomingRequests§ (15.2) | adds §serverFunctions§, §browserToTerminal§ (16.2) |

How to stay safe: read the **Version History** table at the bottom of each option's page, check your installed version (§next -v§), and use the official codemods (§npx @next/codemod@latest§) when upgrading. Treat anything marked **experimental** as subject to change.`, 4, ["config-the-option-map"]),
          lesson(GC, "config-next-config-in-prephub", "PrepHub's next.config, and what we could add", "What the file does today, the Swagger bug, and sensible next options.", ["Configuration", "next.config", "Architecture"],
`**What the file does today** (§apps/web/next.config.ts§):

1. **§distDir§** from §NEXT_DIST_DIR§ so a second dev server (tests) does not overwrite §.next§.
2. **§poweredByHeader: false§**.
3. **§rewrites()§**: §/api/:path*§ → the API (one origin, no CORS, first-party cookies); §/api-docs§ and §/api-docs/:path*§ → the API's Swagger UI; plus **six rewrites for Swagger's root-level files** (§/swagger-ui.css§, §swagger-ui-bundle.js§, §swagger-ui-standalone-preset.js§, §swagger-ui-init.js§, two favicons).

**Why those six extra rules.** The API serves Swagger at §/api-docs/§ and its HTML references files **relatively** (§./swagger-ui.css§). Next.js strips trailing slashes, so the page is shown at §/api-docs§ and the browser asked for §/swagger-ui.css§ on the website: four 404s and a **blank page**, even though the HTML itself returned 200. Test proxied pages in a browser, not only with §curl§.

**Why not redirects for the API.** A redirect would make the browser call the API origin itself: CORS becomes mandatory, the API address is exposed, and a default §fetch§ sends **no cookies** to the redirected cross-origin URL, so login and silent refresh break.

**Options worth adding later**
- **§headers()§** — HSTS, §nosniff§, §Referrer-Policy§, §Permissions-Policy§ (and a CSP).
- **§output: "standalone"§** — for the Docker phase.
- **§images§** — if remote images are ever used (§remotePatterns§ with specific hosts).
- **§typedRoutes§** and **§reactCompiler§** — type-checked links and automatic memoisation (optional quality-of-life options).
- **§cacheHandler§** (+ §cacheMaxMemorySize§) — when running several instances so §revalidateTag§ reaches all of them.
- **§serverActions.allowedOrigins§** — if the site is served behind a proxy with a different host.
- **§redirects()§** — old-slug redirects if entry slugs ever change (start with **307**, switch to 308 when sure).
`, 5, ["config-redirects", "config-rewrites", "config-headers", "config-output"]),

          // ------------------------------------------------------------------ 8. Reference: every option in simple words
          lesson(GR, "ref-how-to-read", "How to read this reference", "Status labels, where options live, and the version warning.", ["Configuration", "next.config", "Reference"],
`This stage explains **every option** from the official §next.config§ reference in plain words, grouped by purpose. The earlier "Configuring Next.js" stage goes deeper on the most important ones; here you get the whole map.

**How each entry is written:** the option name, its status, then what it does **in simple words**, its **default**, and a tiny example.

**Status labels**
- **stable** — safe to use; lives at the top level of the config object.
- **experimental** — still changing; usually lives inside §experimental: { … }§ (the docs say it is not recommended for production).
- **legacy** — still works, but newer ways exist.
- **16+** — introduced in Next.js 16 (or later). This project runs **15.5**, so check §next -v§ and the option's "Version History" before using it.

**A reading tip:** an option name tells you where to put it. §basePath: "/docs"§ goes at the top level; §serverActions§ goes inside §experimental§ (as documented).

**Your safety net:** none of these are required. Add an option only when you hit the problem it solves, restart the server after editing §next.config§, and run §next build§ to see the effect.`, 2, ["config-the-option-map"]),
          lesson(GR, "ref-routing-and-urls", "Routing and URL options", "redirects, rewrites, headers, basePath, trailingSlash and friends.", ["Configuration", "next.config", "Routing", "Reference"],
`**§redirects§** *(stable)* — "if someone asks for this URL, tell the browser to go to that one." The address bar changes. Uses status 307 (temporary) or 308 (permanent).

**§rewrites§** *(stable)* — "if someone asks for this URL, quietly show that content instead." The address bar does **not** change. Can also forward requests to another server (a proxy).

**§headers§** *(stable)* — "add these HTTP headers to responses for these URLs" (security headers, CORS for APIs, custom headers).

**§basePath§** *(stable)* — run the whole app under a sub-folder URL, for example §basePath: "/docs"§ makes every page live under §/docs/…§. Set at build time; links update automatically.

**§trailingSlash§** *(stable)* — decide whether URLs end with a slash. Default: §/about/§ redirects to §/about§. Set §true§ for the opposite.

**§skipTrailingSlashRedirect§** *(stable, advanced)* — switch off those automatic slash redirects, so both §/about§ and §/about/§ work and you handle it yourself in middleware.

**§skipProxyUrlNormalize§** *(stable, advanced; was §skipMiddlewareUrlNormalize§ before 16)* — normally Next.js cleans the URL before your middleware sees it (removes internal parts like §_rsc§). Turn this on if the middleware must see the **raw** request. Most apps never need it.

**§pageExtensions§** *(stable)* — which file extensions count as pages. Default: §tsx, ts, jsx, js§. Add §md§/§mdx§ to use Markdown files as pages: §pageExtensions: ["tsx", "ts", "mdx"]§.

**§exportPathMap§** *(legacy)* — an old way to list pages for a static export. Replaced by §generateStaticParams§ in the App Router.

**§appDir§** *(legacy)* — used to switch on the App Router before it was stable. **Not needed since Next.js 13.4**; the §app/§ folder just works.

Deeper lessons: *redirects()*, *rewrites()*, *headers()*, *basePath, trailingSlash and assetPrefix*.`, 4, ["config-redirects", "config-rewrites", "config-headers"]),
          lesson(GR, "ref-build-and-deploy", "Build output and deployment options", "output, distDir, build ids, assetPrefix, source maps and ISR timing.", ["Configuration", "next.config", "Deployment", "Reference"],
`**§output§** *(stable)* — what the build produces. §"standalone"§ makes a small folder you can run with §node server.js§ (great for Docker). §"export"§ makes plain static HTML files (no server features).

**§outputFileTracingRoot / Includes / Excludes§** *(stable)* — with standalone output, Next.js figures out which files your pages need. These let you widen the search folder (monorepos) or force-include/exclude files it got wrong.

**§distDir§** *(stable)* — the build folder name. Default §.next§. Must stay **inside** the project.

**§generateBuildId§** *(stable)* — a function that returns the id of this build. Use a fixed value (like the git hash) when several servers must agree.

**§deploymentId§** *(stable)* — an id for this deployment. The browser compares it with the server's; if they differ (you deployed a new version while someone had the page open) it reloads fully instead of mixing old and new files. Also set with the §NEXT_DEPLOYMENT_ID§ environment variable.

**§assetPrefix§** *(stable)* — load the JS/CSS from another address, such as a CDN: §assetPrefix: "https://cdn.example.com"§. Does **not** apply to files in §public/§.

**§outputHashSalt§** *(16.3)* — extra text mixed into every hashed file name. Change it to force all browsers and CDNs to fetch new files. (Also §NEXT_HASH_SALT§.)

**§supportsImmutableAssets§** *(16.3, for platform/adapter authors)* — lets static files have a name that never changes in content, so browsers cache them forever. You normally do not touch it.

**§adapterPath§** *(16.x)* — plug in a custom **adapter**: a module that lets a hosting platform hook into the build. Also via §NEXT_ADAPTER_PATH§. For platform builders.

**§staticGeneration*§** *(experimental)* — tuning for building many static pages: §staticGenerationRetryCount§ (retries for a failed page), §staticGenerationMaxConcurrency§ (pages per worker), §staticGenerationMinPagesPerWorker§ (when to start another worker).

**§productionBrowserSourceMaps§** *(stable)* — publish source maps with the production JavaScript so error tools can show your original code. Default **off** (it exposes your source and makes builds slower and bigger).

**§expireTime§** *(stable)* — for ISR pages: how long (in seconds) a CDN may keep serving a stale page while a new one is made. Example: revalidate 15 min plus §expireTime: 3600§ sends §s-maxage=900, stale-while-revalidate=2700§.

**§env§** *(legacy)* — fixed values baked into the browser bundle at build time. Prefer real environment variables.`, 5, ["config-output", "config-env-and-build-ids"]),
          lesson(GR, "ref-images-and-assets", "Image and asset options", "Every images setting, plus compression, etags and cross-origin scripts.", ["Configuration", "next.config", "Images", "Reference"],
`All image settings live inside **§images: { … }§** *(stable)* and control the built-in optimiser behind §next/image§.

**Who may be optimised (safety)**
- **§remotePatterns§** — the list of outside image addresses you allow (protocol, hostname, port, path). Be specific; leaving fields out means "anything".
- **§localPatterns§** — the same idea for images in your own app (allowed paths and exact query strings).
- **§domains§** — *deprecated* since 14; a hostname-only list. Use §remotePatterns§.

**How images are produced**
- **§formats§** — which formats to create. Default §["image/webp"]§; add §"image/avif"§ for smaller files (slower to encode, and each format is cached separately).
- **§deviceSizes§** (default §640 … 3840§) — screen widths used to make responsive sizes.
- **§imageSizes§** (default §32 … 384§) — widths for smaller images that don't fill the screen.
- **§qualities§** — allowed quality numbers. Default §[75]§; **required from 16**.
- **§minimumCacheTTL§** — minimum seconds to keep an optimised image (default 4 hours in the 16 docs; 60 seconds in 15; check your version).
- **§disableStaticImages§** — turn off importing images like §import logo from "./logo.png"§.
- **§unoptimized§**-style behaviour is per image; see the §Image§ component docs.

**Where images are fetched / stored**
- **§loader§ + §loaderFile§** — use an outside service (Cloudinary, Imgix, CloudFront…) instead of the built-in optimiser.
- **§path§** — change the optimiser URL from §/_next/image§.
- **§maximumRedirects§** — how many redirects to follow when fetching a remote image (default 3; §0§ = none).
- **§maximumDiskCacheSize§** — cap the disk cache (bytes; §0§ disables it).
- **§customCacheHandler§** — store optimised images with your own §cacheHandler§.

**Other asset options**
- **§compress§** *(stable)* — gzip the responses from §next start§. Default **on**; set §false§ if nginx or a CDN already compresses.
- **§generateEtags§** *(stable)* — add an **ETag** (a fingerprint) to page responses so browsers can ask "has it changed?". Default **on**.
- **§crossOrigin§** *(stable)* — adds the §crossorigin§ attribute (§"anonymous"§ or §"use-credentials"§) to scripts made by §next/script§.
- **§poweredByHeader§** *(stable)* — the §X-Powered-By: Next.js§ header. Default **on**; only added to **HTML page** responses. Set §false§ to hide it.`, 5, ["config-images"]),
          lesson(GR, "ref-css-and-styles", "CSS and styling options", "How CSS is split, inlined and compiled.", ["Configuration", "next.config", "Styling", "Reference"],
`**§cssChunking§** *(experimental, under §experimental§)* — how Next.js splits your CSS into files.
- §true§ (default): merge CSS files where it is safe, for fewer requests.
- §false§ (webpack only): do not merge or reorder.
- §"strict"§ (webpack only): keep the exact import order (more files). Use it if you see odd styling caused by CSS order.
- §"graph"§ (Turbopack only): a smarter grouping that balances bytes against requests; tune with §requestCost§ (default 20000) and §weightDistribution§ (default 0.1).

**§inlineCss§** *(experimental)* — put CSS **inside the HTML** (§<style>§) instead of separate §.css§ files. Faster first load for new visitors, but returning visitors cannot cache the CSS. Good with small CSS (Tailwind). Production only.

**§sassOptions§** *(stable)* — settings passed to the Sass compiler, for example §additionalData§ (text added to every Sass file) or §implementation: "sass-embedded"§. Custom Sass §functions§ only work with webpack.

**§useLightningcss§** *(experimental)* — on **webpack**, use the fast Rust-based **Lightning CSS** instead of PostCSS. **Turbopack always uses Lightning CSS**, so the flag does nothing there. §lightningCssFeatures§ (16.2) lets you force-include or exclude specific CSS features such as §nesting§ or §light-dark§.

**§turbopackLocalPostcssConfig§** *(experimental, 16.3)* — when on, Turbopack looks for a PostCSS config next to each CSS file **first**, then at the project root (default is the reverse). Useful in monorepos with different PostCSS setups.

**§mdxRs§** *(experimental)* — compile MDX files with the fast Rust compiler (used together with §@next/mdx§ and §pageExtensions§ that include §mdx§).

PrepHub uses Tailwind CSS 4 through PostCSS, with design tokens in §globals.css§; none of these options are needed.`, 4, ["styling-in-nextjs"]),
          lesson(GR, "ref-bundlers", "Bundler and package options", "Turbopack, webpack, and how dependencies are built.", ["Configuration", "next.config", "Performance", "Reference"],
`**Packages**
- **§transpilePackages§** *(stable)* — compile a dependency that ships raw TypeScript/JSX, or a workspace package. List package names only.
- **§serverExternalPackages§** *(stable)* — dependencies the server should load with plain §require§ instead of bundling (native modules). Next.js already skips common ones (§@prisma/client§, §pg§, §express§, §sharp§…).
- **§optimizePackageImports§** *(experimental)* — for libraries with giant "barrel" files (icons, UI kits): load only the parts you use. Popular libraries are covered automatically.
- **§urlImports§** *(experimental)* — allow §import … from "https://…"§ from listed hosts; Next.js writes a §next.lock§ file you must **commit**. Only for hosts you trust.

**Turbopack** (Next.js's Rust bundler) — the §turbopack§ object *(stable top-level since 15.3)*:
- §root§ — the project root folder (auto-detected from your lockfile).
- §rules§ — run supported **webpack loaders** on certain files (for example §@svgr/webpack§ for SVGs), with optional conditions.
- §resolveAlias§ — "when code imports X, load Y instead."
- §resolveExtensions§ — which file extensions to try when resolving imports.
- §debugIds§ (16) — add debug ids to bundles and source maps.
- §turbopack.ignoreIssue§ (16.2) — hide specific warnings or errors from the terminal and overlay (match by path, title, description).
- §turbopackFileSystemCacheForDev§ / §…ForBuild§ *(on by default in 16)* — keep Turbopack's work on disk so restarts and rebuilds are faster. Turn the build one off if your CI never keeps §.next/cache§.
- §turbopackMemoryEviction§ *(experimental, 16.3)* — free memory after saving to disk: §false§ (never), §"auto"§ (default), §"full"§.
- §turbopackChunking§ *(experimental)* — how production JavaScript is split: §minChunkSize§, §maxChunkCountPerGroup§, §maxMergeChunkSize§, component chunks, and hints such as §priorityRoutes§ and §requestCost§.
- §turbopackRustReactCompiler§ *(experimental, 16.3)* — run the React Compiler natively inside Turbopack (needs §reactCompiler§; no Babel plugin).

**webpack** *(stable)* — a function §(config, options) => config§ to change webpack's own configuration. Runs three times (client, server, edge). Not covered by semver: prefer built-in options.

Other build tuning: §typescript§, §productionBrowserSourceMaps§ and §compress§ are in their own entries.`, 5, ["config-bundling-and-packages"]),
          lesson(GR, "ref-react-and-language", "React, TypeScript and language options", "Strict mode, the compiler, typed routes, and a few special switches.", ["Configuration", "next.config", "React", "TypeScript", "Reference"],
`**§reactStrictMode§** *(stable)* — React's development-only double-checks (renders twice, mounts effects twice). **On by default** with the App Router.

**§reactCompiler§** *(stable top-level in 16; under §experimental§ in 15)* — turn on the **React Compiler**, which adds memoisation for you (install §babel-plugin-react-compiler§). §{ compilationMode: "annotation" }§ makes it opt-in per component with §"use memo"§.

**§reactMaxHeadersLength§** *(stable, App Router)* — the maximum size (default **6000** characters) of the preload headers React adds to a response. Lower it if a proxy truncates long headers.

**§typedRoutes§** *(stable)* — TypeScript checks every §<Link href>§ against your real routes.

**§typescript§** *(stable)* — §ignoreBuildErrors§ (skip type checking in builds: dangerous) and §tsconfigPath§ (use another tsconfig for builds).

**§useTypeScriptCli§** *(experimental, 16.x)* — run your project's own §tsc§ during §next build§ (needed for TypeScript 7). Opt out with §false§.

**§taint§** *(experimental)* — turns on React's "taint" tools so you can mark objects or values (a user record, an API key) as **not allowed to reach the browser**. Extra safety, not a replacement for good data design.

**§authInterrupts§** *(experimental)* — enables §forbidden()§ and §unauthorized()§ plus their special files, so you can show 403/401 pages from code.

**§htmlLimitedBots§** *(stable, 15.2)* — a pattern of crawler user-agents that should get metadata **in the first HTML** instead of streamed. Next.js already knows Googlebot, Bingbot, Twitterbot, Slackbot and others. §/.*/§ turns streaming metadata off for everyone.

**§webVitalsAttribution§** *(experimental)* — add detail to Web Vitals reports for chosen metrics (§["CLS", "LCP"]§): which element shifted, which image was the largest paint.

**§instrumentationClientInject§** *(16.3)* — a list of modules that run in the browser **before** your §instrumentation-client§ file. Meant for tool/plugin authors (analytics, error tracking).

**§useOffline§** *(experimental, 16.x)* — detects when the browser goes offline and retries navigations and Server Actions when it returns; exposes a §useOffline§ hook.`, 5, ["config-language-and-compiler"]),
          lesson(GR, "ref-caching-options", "Caching options", "Browser cache, server cache, and the newer use cache model.", ["Configuration", "next.config", "Caching", "Reference"],
`**§staleTimes§** *(experimental)* — how long the **browser** keeps page data from earlier visits and prefetches: §dynamic§ (default 0 s) and §static§ (default 5 minutes).

**§cacheHandler§** *(stable)* — one file that decides **where Next.js stores its server cache** (ISR pages, route responses, optimised images): Redis, disk, a database. Needed to share one cache between several servers. Methods: §get§, §set§, §revalidateTag§, §resetRequestCache§.

**§cacheMaxMemorySize§** *(stable)* — size in bytes of the in-memory cache (default **50 MB**). Set §0§ when you use a custom §cacheHandler§ so reads go to your store.

**§expireTime§** *(stable)* — see the build entry: the stale-while-revalidate window for ISR.

**§serverComponentsHmrCache§** *(experimental, development)* — keep Server Component fetch results between hot reloads so you don't call your API on every edit. Default on; turn off to see fresh data.

**The Next.js 16 "use cache" family**
- **§cacheComponents§** *(16)* — switches on the **§"use cache"§** model: everything is dynamic unless you cache it, and pages can have a static shell with dynamic holes (Partial Prerendering).
- **§cacheLife§** *(16)* — your own **cache profiles**: §stale§ (how long the browser may skip asking), §revalidate§ (how often the server refreshes) and §expire§ (the maximum staleness). Built-in profile names: §default§, §seconds§, §minutes§, §hours§, §days§, §weeks§, §max§.
- **§cacheHandlers§** *(16, plural)* — custom storage for §"use cache"§: a §default§ handler and a §remote§ handler (in-memory LRU by default).
- **§partialPrefetching§** *(16.3, needs §cacheComponents§)* — prefetch one reusable "app shell" per route instead of one per link.
- **§prefetchInlining§** *(experimental)* — bundle small prefetch responses into one request (on by default in 16.3; limits §maxSize§ 2048 and §maxBundleSize§ 10240 bytes).

PrepHub (Next.js 15) uses the defaults. See the caching lesson for when a shared §cacheHandler§ becomes necessary.`, 5, ["config-caching-options"]),
          lesson(GR, "ref-server-and-runtime", "Server and runtime options", "Server Actions, request bodies, and keep-alive.", ["Configuration", "next.config", "Server Actions", "Reference"],
`**§serverActions§** *(under §experimental§)* — two settings for Server Actions:
- **§allowedOrigins§** — extra hosts allowed to call your actions. Next.js compares the browser's §Origin§ with your own host to stop cross-site attacks; list extra hosts only for proxies or tunnels.
- **§bodySizeLimit§** — the biggest request body an action accepts (default **1 MB**; for example §"2mb"§).

**§proxyClientMaxBodySize§** *(experimental)* — when you use the **proxy/middleware** file, Next.js keeps a copy of each request body in memory so it can be read twice. This caps that copy (default **10 MB**); a bigger body is cut off with a warning, and the request still continues.

**§httpAgentOptions§** *(stable)* — settings for the HTTP agent used by server-side §fetch§. Mainly §keepAlive§ (reuse connections; on by default). Set §{ keepAlive: false }§ to turn it off.

**§poweredByHeader§**, **§compress§**, **§generateEtags§** and **§crossOrigin§** are explained with the asset options.

**What lives outside next.config** (so you don't look for it here): the **Node.js version**, **environment variables** (§.env§ files), the **runtime of a route** (set per route), and **middleware/proxy matching** (§config.matcher§ in the middleware file).`, 3, ["config-server-actions-options"]),
          lesson(GR, "ref-development-options", "Development options", "Make the dev server friendlier and safer.", ["Configuration", "next.config", "Reference"],
`These only affect **development** (§next dev§), not production.

**§allowedDevOrigins§** *(stable)* — extra hostnames allowed to reach the dev server (a tunnel, a local domain). By default only §localhost§ and the hostname the server started with are allowed. Write hostnames only (no §https://§, no port); §*.example.dev§ matches one level of subdomain, §**.example.dev§ more.

**§devIndicators§** *(stable)* — the small on-screen badge that tells you about the current route. §{ position: "bottom-right" }§ moves it; §false§ hides it (errors still show).

**§logging§** *(stable)* — what the terminal prints in development:
- §fetches: { fullUrl: true }§ — log the full URL of each server fetch; §hmrRefreshes§ shows fetches served from the hot-reload cache.
- §incomingRequests: false§ or §{ ignore: [/health/] }§ — silence some or all request lines.
- §serverFunctions: false§ — hide Server Function call logs.
- §browserToTerminal§ (16.2) — print browser §console§ output in the terminal.
- §logging: false§ — turn all of it off.

**§onDemandEntries§** *(stable)* — how long (§maxInactiveAge§, in milliseconds) and how many (§pagesBufferLength§) compiled pages the dev server keeps in memory before dropping them.

**§serverComponentsHmrCache§** *(experimental)* — see the caching entry.

**Reminder:** edit §next.config§ or §.env§, then **restart** §next dev§ (Next.js often restarts itself after a config change). Give a second dev server its own §distDir§.`, 3, ["config-dev-options"]),
          lesson(GR, "ref-which-option-for-which-problem", "Which option solves which problem?", "A quick lookup table.", ["Configuration", "next.config", "Reference"],
`| I want to… | Use |
|---|---|
| Send an old URL to a new one | §redirects§ |
| Show other content under the same URL, or proxy an API | §rewrites§ |
| Add security or CORS headers | §headers§ |
| Host the app under §/docs§ | §basePath§ |
| Put JS/CSS on a CDN | §assetPrefix§ |
| Get a small Docker image | §output: "standalone"§ |
| Export plain static files | §output: "export"§ |
| Run two dev servers from one folder | §distDir§ |
| Use the same build id on all servers | §generateBuildId§ / §deploymentId§ |
| Allow images from another site | §images.remotePatterns§ |
| Serve smaller images | §images.formats§ (AVIF) |
| Use Cloudinary / Imgix | §images.loader§ + §loaderFile§ |
| Hide that I use Next.js | §poweredByHeader: false§ |
| Turn off gzip because nginx does it | §compress: false§ |
| Automatic memoisation | §reactCompiler§ |
| Type-checked links | §typedRoutes§ |
| Compile a package that ships TypeScript | §transpilePackages§ |
| Stop bundling a native Node package | §serverExternalPackages§ |
| Smaller bundles from icon libraries | §optimizePackageImports§ |
| Use SVGs as components | §turbopack.rules§ with §@svgr/webpack§ |
| Share one server cache across instances | §cacheHandler§ + §cacheMaxMemorySize: 0§ |
| Change how long the browser keeps pages | §staleTimes§ |
| Server Actions behind a proxy | §serverActions.allowedOrigins§ |
| Accept bigger Server Action uploads | §serverActions.bodySizeLimit§ |
| Reach the dev server from a tunnel | §allowedDevOrigins§ |
| Quieter or noisier dev terminal | §logging§ |
| Source maps in production | §productionBrowserSourceMaps§ |
| Skip type errors in the build (avoid!) | §typescript.ignoreBuildErrors§ |

If an option you need is not here, search the official §next.config.js§ page by name and read its **Version History** first.`, 3, ["ref-how-to-read"]),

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
          lesson(G9, "prephub-web-architecture-map", "PrepHub web app: the big picture and folder map", "Browser, Next.js, API and database, and what lives in each folder of apps/web.", ["Architecture", "Routing", "PrepHub"],
`The PrepHub website is a **Next.js App Router** app (written against the Next.js 16 branch; on 15.x the proxy file was called middleware). It has **no database code**: every page reads and writes through the separate Express API.

§§§text
Browser ──► Next.js web app (port 3000) ──► Express API (port 5001) ──► PostgreSQL
              pages + admin UI                 data, auth, permissions
              rewrites /api/* to the API       (the real security boundary)
§§§

The browser only ever talks to **port 3000**. A **rewrite** in §next.config.ts§ forwards §/api/*§ to the API, so there is no CORS and the API's httpOnly cookies are **first-party cookies** of the site.

**Folder map (§apps/web/src§)**
§§§text
app/
  layout.tsx          the ROOT layout: wraps every page
  providers.tsx       TanStack Query client + toasts (a client file)
  (public)/           the public site: layout.tsx, page.tsx, [category]/..., search, questions, tags
  (auth)/             login, forgot-password, reset-password, with its own layout.tsx
  admin/              the admin console: layout.tsx + 12 pages
  actions.ts          a Server Action that purges the public cache
  not-found.tsx, robots.ts, sitemap.ts
proxy.ts              runs before /admin requests
components/           public/, auth/, admin/, ui/
lib/api/              server.ts, public-get.ts, client.ts, errors.ts
lib/auth/             auth-context.tsx: who is signed in (client)
§§§

**Route groups.** §(public)§ and §(auth)§ have parentheses, which means the folder name is **not part of the URL**. They exist only so different areas can have **different layouts**. §admin§ has no parentheses because its URLs really start with §/admin§.

**The three areas at a glance**
| Area | URLs | Rendered mostly by | Who sees it |
|---|---|---|---|
| Public | §/§, §/javascript§, §/search§ ... | **Server Components**, cached | Everyone |
| Auth | §/login§, §/forgot-password§ ... | A server page around **client forms** | Anyone signed out |
| Admin | §/admin/*§ | A server page that renders one big **client component** | Staff |

Next lessons: layouts and children, the request flow for each area, then the security layers.`, 5, ["route-groups-and-private-folders", "layouts-and-templates"]),
          lesson(G9, "prephub-layouts-and-children", "PrepHub: the root layout, other layouts and children", "Who calls a layout, what children means, and what happens if you rename the file.", ["Layouts", "Routing", "PrepHub"],
`**The root layout** (§app/layout.tsx§) is the outermost layer: **every** page, public, auth and admin, renders inside it. It:
1. builds the §<html>§ and §<body>§;
2. runs a tiny inline script **before first paint** that sets light or dark theme from §localStorage§, so there is no flash;
3. wraps everything in §<Providers>§: the TanStack Query client (data fresh for 15 s, no retry on 4xx errors) and the toast system;
4. exports §generateMetadata§, which sets the site name, title template and description from the cached site settings.

**Who calls a layout? Nobody, in code.** Next.js builds the layout tree **from the folder structure**: for a URL it collects every §layout.tsx§ on the path from §app/§ down to the §page.tsx§ and nests them. You will not find an import of the admin layout anywhere.

§§§text
/javascript    RootLayout → PublicLayout → [category]/page
/login         RootLayout → AuthLayout   → login/page
/admin/users   RootLayout → AdminLayout  → users/page
§§§

**What §children§ means.** §children§ is an ordinary React prop: "whatever is placed between my opening and closing tags". Next.js fills it in. For a layout it is the **next thing down the tree**: a deeper layout if there is one, otherwise the page.

§§§tsx
export default function PublicLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>   {/* the page goes here */}
      <SiteFooter />
    </>
  );
}
§§§
Next.js does the equivalent of §<RootLayout><PublicLayout><CategoryPage /></PublicLayout></RootLayout>§. If a layout forgets to render §{children}§, the page below it **never appears**. The admin shell does exactly this on purpose while it waits to learn who the user is.

**An experiment that shows it.** Rename §(public)/layout.tsx§ to §layout1.tsx§: the pages still render, but the **header, footer and banner disappear**. Next.js only recognises **special file names** (§layout§, §page§, §loading§, §error§, §not-found§, §route§ ...), so §layout1.tsx§ is just an unused file. The header and footer are not part of the page: they were placed by the layout only. A layout is an **optional frame**; the one required layout is the root, because it supplies §<html>§ and §<body>§.

**Persistence.** On client navigation, layouts that stay on the route are **not re-rendered**. That is why moving between admin pages keeps the admin shell and the signed-in state.`, 5, ["layouts-and-templates"]),
          lesson(G9, "prephub-three-areas-request-flow", "PrepHub: how public, auth and admin pages run", "The step-by-step flow for each of the three areas.", ["Architecture", "Authentication", "Rendering", "PrepHub"],
`**A. Public pages (§/§, §/javascript§, §/search§ ...)**
§§§text
RootLayout (html, Providers)
 └─ PublicLayout
     ├─ Announcement      server: banner from settings
     ├─ SiteHeader        server: site name and topics
     │    └─ AccountLink  client: "Log in" or "Admin"
     ├─ main {page}       wrapped in Suspense if it reads params or searchParams (reading pages sit in a section layout with the side panel instead)
     └─ SiteFooter
§§§
- Mostly **Server Components**. They fetch through §serverFetch§, which calls one cached function (§"use cache"§ with §cacheLife§ and §cacheTag§), then the API.
- Everyone sees the same cached HTML. The only per-visitor part is §AccountLink§, a small client component that asks §/api/v1/auth/me§ in the browser.
- The **edit pencil** is a Server Component that reads §cookies()§ and shows only to staff. It is the one dynamic part, so on entry pages it sits inside its own §<Suspense>§.
- §error.tsx§ (client) catches a failed page, for example when the API is down; §not-found.tsx§ renders the 404.

**B. Auth pages (§/login§, §/forgot-password§, §/reset-password§)**
§§§text
RootLayout → AuthLayout (centered card, site name, theme toggle) → page
§§§
Login flow:
1. §login/page.tsx§ waits for §searchParams§ inside §<Suspense>§, then cleans §?next=§ with §safeNext()§ so only a path on this site is accepted.
2. **SessionGate** (client) first tries a **silent session renewal**. If the visitor is already signed in they go straight to §next§; only a really signed-out visitor sees the form. After 4 seconds it shows the form anyway so a slow API does not spin forever.
3. **LoginForm** (react-hook-form and Zod) posts to §/api/v1/auth/login§ through the rewrite. The API sets the httpOnly cookies, the form stores the user in the query cache, then §router.replace(next)§.

**C. Admin pages (§/admin/*§)**
§§§text
proxy.ts            server: is there an access_token cookie? no → 307 to /login?next=...
RootLayout
 └─ AdminLayout     server, wraps the shell in Suspense
     └─ AdminShell  client
         └─ AuthProvider  asks GET /auth/me: "who am I?"
             └─ Guard     spinner until the user is known
                 ├─ no user → router.replace("/login?next=...")
                 ├─ no admin.access → "No access"
                 └─ header + sidebar (menu filtered by permissions) + {page}
                                                     └─ page.tsx (server) → UsersPage (client)
§§§
1. **proxy.ts** runs first, only for §/admin/*§. No access cookie: a **307 redirect** to §/login?next=%2Fadmin%2Fusers§, before any admin code runs. It also sets §Cache-Control: no-store§ and §noindex§.
2. Next.js renders Root layout, Admin layout, then the page: a thin Server Component that renders one big **client** component. (The admin shell hides the page until the user is known, so Next.js 16's dev-only instant-navigation check cannot see it; PrepHub turns that automatic check off with §validationLevel: "manual-warning"§ in §next.config.ts§.)
3. In the browser the shell asks the API who you are. The API client renews an expired access token silently and **one refresh at a time**.
4. The page's client component checks the permission, loads data with TanStack Query and shows tables and forms.
5. **Saving content:** the mutation hook runs the request, refetches the affected lists, then calls the Server Action §revalidatePublicSite()§, which re-checks the caller and runs §revalidateTag("content", { expire: 0 })§. The next visitor sees fresh content.

**Phases over time**
| Phase | Where | What happens |
|---|---|---|
| Build | §next build§ | Static shells prerendered; §generateStaticParams§ returns the real topic slugs |
| Request | Server | Proxy (admin only), layouts, page, cached data; shell first, dynamic parts stream in |
| Hydration | Browser | Client components start (AccountLink, TopicsMenu, AdminShell) |
| Client navigation | Browser | Shared layouts stay mounted; only the page below changes |
| Content edit | Browser to Server | Mutation, API, Server Action, tag purge |`, 7, ["prephub-isr-and-revalidation", "streaming-and-suspense-next"]),
          lesson(G9, "prephub-data-helpers-and-security-layers", "PrepHub: three ways to call the API, and where security lives", "serverFetch, apiFetch, the 307 redirect, and why the guard is not the security.", ["Architecture", "Security", "Authentication", "PrepHub"],
`**The three ways the web app talks to the API**
| Helper | Runs | Cached? | Used for |
|---|---|---|---|
| §serverFetch§ with no cookie | Server | Yes, through §"use cache"§ | Public pages, header, site settings |
| §serverFetch§ with a §cookie§ | Server | **Never** | The edit pencil, the revalidate Server Action |
| §apiFetch§ | Browser | TanStack Query only | Login, admin screens, the session |

§apiFetch§ renews an expired access token behind the scenes and runs **one refresh at a time**: the API rotates refresh tokens and treats a reused one as theft, so five failing requests must share one refresh.

**Where security really lives**
| Layer | Role |
|---|---|
| **The API** | The **real boundary**: validates the token and checks the permission on every call |
| §proxy.ts§ | Convenience: cookie exists, or redirect |
| AdminShell, RequirePermission, the menu data | Hide UI the user cannot use |
| The Server Action | Re-checks the caller before it purges the cache |

**Opening an admin URL after logout.** Logout clears the access cookie. A request for §/admin/users§ then gets **307 Temporary Redirect** to §/login?next=%2Fadmin%2Fusers§ from the proxy, on the server, before the admin layout, the shell or the page runs. 307 means "temporary, repeat the request the same way": the URL works again after login. Because the refresh cookie is also gone, the login page's silent renewal fails and the form appears; after login the user returns to §next§.

If the access cookie merely **expired** (about 15 minutes), the browser drops it and the proxy redirects the same way, but the refresh cookie is still valid, so the login page renews the session silently and sends the user straight back, with no form.

**Why the admin shell shows a spinner before rendering the page.** The API would still refuse data to a signed-out visitor, so this is not about data. It is about the screen. Until §/auth/me§ answers, the user is unknown, and §can()§ says "no" when it has no user. If pages rendered early, a real admin would see a false "You do not have access" flash, pages would fire requests that fail with 401, a signed-out visitor would glimpse admin screens, and controls that depend on the current user (such as disabling your own account) would act on an unknown state. **The API protects data; the guard protects the user experience.**

**What the proxy cannot do.** It only checks that the cookie **exists**. A fake §access_token§ cookie gets past it, reaches the shell, gets a 401 from §/auth/me§ and is sent to the login page; the API refuses every data request anyway.`, 6, ["prephub-middleware-and-session", "jwt-cookie-authentication"]),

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
          lesson(G9, "prephub-section-layout-side-panel", "PrepHub: a side panel that stays put (a section layout)", "Why the panel flashed and lost its scroll, and how a layout fixed both.", ["Layouts", "Navigation", "Suspense", "PrepHub"],
`**The problem.** On the reading pages (a lesson or an interview question), clicking an item in the side panel made the **whole page**, panel included, flash a loading skeleton, and the panel jumped back to the top. Clicking the last item of a long panel threw the reader back to the start of the list.

**What was measured (production build, panel scrolled to the bottom, then the last item clicked)**
| Moment | Before the fix |
|---|---|
| 27 ms after the click | URL changed, **full-page skeleton**, the panel **gone** |
| 356 ms | Skeleton gone, panel back as a **new element** with §scrollTop = 0§ (it was 3680) |

**The cause.** After the Next.js 16 upgrade every page was wrapped in a page-level §<Suspense fallback>§, and the side panel was drawn **inside each page**. A new URL is a new page, so Next.js swapped the whole page (panel included) for the fallback, then built a fresh panel.

**The fix: move the panel into a layout.** §app/(public)/[category]/[section]/layout.tsx§ draws the panel and the content beside it. A layout **stays mounted** while the visitor moves between the entries of the same section, so:
- the panel is never rebuilt: no flash, and its scroll position is kept;
- only the content area changes.

A layout cannot read the page's own params (the entry slug), so the highlighted entry is chosen by a small **client component** with §useSelectedLayoutSegment()§, which returns the segment below the layout: the entry slug, or §null§ on the section's list page.

**Keeping it like turning a page.** The reading pages no longer show a skeleton at all. They are allowed to block (§export const instant = false§ on the layout; the build accepted it with the export on the layout alone), so the current page stays on screen for the few milliseconds the next one needs (its data is cached) and is then swapped. A small spinner next to the clicked link (§useLinkStatus§) covers a slow moment.

**After the fix (same test, three clicks: last item, a middle item, an already visited item)**
- No skeleton at any moment; the panel never disappeared and was the **same element**.
- §scrollTop§ stayed at **3680** the whole time; the clicked item became highlighted.
- The new page appeared **46 to 66 ms** after the click (it was 356 to 394 ms).
- Landing directly on an entry far down the list now scrolls the panel so the current item is visible (the old site always started the panel at the top).
- On a phone-width screen the "In this section" menu starts closed, opens on tap, and closes itself after an entry is picked.

**Trade-offs to remember**
- A blocking page means that if the server is slow, nothing changes on screen except the spinner. Streaming with a fallback is better for genuinely slow pages; for cached reading pages blocking feels better.
- Anything that depends on the current page (here, the highlight) cannot come from a layout's props; it needs a client hook such as §useSelectedLayoutSegment()§.
- Lesson learned: when you add a page-level Suspense fallback, check what else lives **inside** that page. Shared chrome belongs in a layout.`, 6, ["prephub-layouts-and-children", "streaming-and-suspense-next"]),
          // ------------------------------------------------------------------ 12. Real-time examples (the labs)
          lesson(GL, "lab-how-to-run-and-read", "The labs: how to run them and read them", "Two small apps that make every navigation and rendering concept visible.", ["Labs", "Navigation", "Rendering"],
`The repository has two tiny, independent apps in §labs/§ (no API or database needed). Every box on every page tells you **where** it was rendered (**SERVER** or **CLIENT**), **when** (**STATIC** at build, **CACHED**, or **DYNAMIC** for this request) and how many seconds ago.

| App | Port | Cache Components | Shows |
|---|---|---|---|
| §labs/next-lab§ | 3010 | **ON** (Next.js 16) | Link vs §<a>§, server vs client rendering, hydration, prerendering vs dynamic rendering, PPR, dynamic routes, streaming, prefetching, client cache, slow networks, partial prefetching |
| §labs/next-classic§ | 3011 | **OFF** (pre-16 model) | SSG, SSR, ISR, §unstable_cache§, CSR, and the flag-off side of the comparison |

§§§bash
cd labs/next-lab     && yarn install && yarn build && yarn start   # http://localhost:3010
cd labs/next-classic && yarn install && yarn build && yarn start   # http://localhost:3011
§§§

**Always use a production build.** Prefetching runs only in production, and caching behaves differently in §yarn dev§.

**How to read a box**
- **STATIC (prerendered):** built once at build time.
- **CACHED (use cache):** computed once, then reused until it expires or is purged.
- **DYNAMIC (this request):** computed again for every request.
- **SERVER / CLIENT component:** where the code ran.

The next lessons follow the demos in order. Each one says what to do, what the labs showed when they were built (measured on a local machine, in production builds) and why.`, 3),
          lesson(GL, "lab-link-vs-anchor-and-layouts", "Example 1: Link vs anchor, and layouts that survive", "A counter in the layout proves what a client-side transition keeps.", ["Labs", "Navigation", "Layouts"],
`**Setup:** the root layout contains a small counter (React state) and a "mounted" time. The page has two links to the same target: a §<Link>§ and a plain §<a>§.

**What to do:** click the counter three times, follow the §<Link>§, then go back and follow the §<a>§.

**What was measured**
- After the §<Link>§: the count stayed **3** and "mounted" kept the same time. Only the page below the layout changed.
- After the §<a>§: the count was **0**, "mounted" changed and a JavaScript variable I had set on §window§ was gone: a **full page load**.
- **Network tab:** the Link request is small and has §?_rsc=§: it fetches the **RSC payload** (a description of the page), not HTML. The §<a>§ request is a full HTML document followed by all the JavaScript again.
- With Cache Components on, the previous page stayed in the DOM, **hidden** (§display: none !important§). That is how its state survives.

**Why:** §<Link>§ performs a **client-side transition**: it keeps shared layouts and swaps only the page. A plain §<a>§ asks the browser for a new document, so everything restarts. §<Link>§ also **prefetches**; §<a>§ never does.

**Rule of thumb:** use §<Link>§ for navigation inside the app; use §<a>§ only for external sites, downloads or §mailto:§.`, 4, ["prephub-layouts-and-children"]),
          lesson(GL, "lab-server-vs-client-and-hydration", "Example 2: server rendering, client rendering and hydration", "The same list built on the server and in the browser, and the gap before a button works.", ["Labs", "Rendering", "Hydration"],
`**Setup:** one list is rendered by a **Server Component**; the other is a **Client Component** that fetches the data in §useEffect§. A button shows hydration.

**What to do:** §curl -s localhost:3010/02-server-vs-client | grep -c "<li>Event loop</li>"§ and view the page source. Then hard-refresh and click the button immediately.

**What was measured**
- The **server list** text is in the HTML (one match). The **client list** shows only "Loading…": its text is not in the HTML at all.
- After a hard refresh the button is visible at once (it is in the server HTML), and the box note says "Server HTML only: this button is not interactive yet" until hydration finishes, then "Hydrated: clicks work". The lab keeps the browser's main thread busy for about **1.5 s** during the first client render on purpose, so the page is visibly frozen for that long. **Not measured:** whether a click made inside that window is delayed or lost (React can queue some early clicks and replay them after hydration, so it depends on timing).

**The concepts**
- **RSC (React Server Component):** runs only on the server; none of its code goes to the browser. Pages and layouts are RSCs unless the file starts with §"use client"§.
- **CSR (client-side rendering):** the browser builds the content: it downloads JavaScript, runs it, then fetches data.
- **Hydration:** React attaches event handlers to the server-rendered HTML so it becomes interactive. Until it finishes, the page **looks** ready but is not.

**Order on screen:** the server list is part of the first HTML, so it shows with the first paint; the client list needs the JavaScript to load, React to hydrate, and then its own 400 ms request. In a measurement the server list was visible after about 20 to 35 ms and the client list after about 1.95 s (that pane stretches client-side work; on a normal machine the gap is a few hundred ms, more in §yarn dev§). An earlier version of the demo made the server list wait 400 ms per request, just like the client's API call, which made the order a coin flip: the server list now comes from a cached function that runs once at build time.

**Why it matters:** server-rendered content appears sooner and is visible to crawlers; a heavy client bundle delays hydration, and §<Link>§ cannot prefetch until it has hydrated.`, 5, ["static-and-dynamic-rendering"]),
          lesson(GL, "lab-prerendering-dynamic-and-ppr", "Example 3: prerendering, dynamic rendering and partial prerendering", "A board of five parts that shows which times freeze and which change.", ["Labs", "Rendering", "Cache Components", "Caching"],
`**Setup:** one page with five parts: plain static text, a cached time (1 hour), a cached time that refreshes after **10 s**, a **dynamic** time inside §<Suspense>§, and a client-rendered time. Two buttons purge the short entry.

**What was measured**
- **Dynamic box:** a new time on every request. **Static and long-cached boxes:** the same time on reloads.
- **The 10 s box:** after 10 s the next reload showed the **old** time once and started a background refresh; the reload after that showed the new time. That is **stale-while-revalidate**, the idea behind **ISR**.
- **The long box:** right after the build, the first refresh of the page recomputed it once (the running server did not reuse the build-time value); after that it stayed fixed.
- **First byte** of this page: a few milliseconds, because the **static shell** is sent first.
- **Buttons:** §updateTag§ makes the next reload show a new time immediately; §revalidateTag(tag, "max")§ keeps serving the old value once while refreshing.

**Prerendering vs dynamic rendering**
- **Prerendering** (static rendering): done at build time or during revalidation; the result (HTML plus RSC payload) is stored and can be served from a CDN.
- **Dynamic rendering:** done when a request arrives.
- **PPR (Partial Prerendering):** one route that is both: a static shell is sent immediately and the dynamic parts stream in. The build report marks it §◐§.

**With Cache Components on vs off (same slow page, 1.5 s of work, median of 6):** ON: first byte **3 ms**, total 1511 ms. OFF: first byte **1509 ms**, total 1509 ms. The total is the same; what changes is how soon the user sees something.`, 6, ["cache-components-what-happens-when-true"]),
          lesson(GL, "lab-dynamic-routes-and-params", "Example 4: dynamic routes, segments and generateStaticParams", "Pre-built slugs, on-demand slugs, and why dynamicParams is not allowed with Cache Components.", ["Labs", "Routing", "Cache Components"],
`**Setup:** §/04-dynamic-routes/[slug]§ is a **dynamic segment**: one file serves many URLs. §generateStaticParams§ lists a, b and c. Each page shows when it was computed.

**What was measured**
- §/a§, §/b§, §/c§ showed the **build time** (pre-built, §○§ in the build report).
- §/zzz§ (not listed) showed the time of its **first visit**, and reloading kept that time: rendered on demand, then cached. The build report has one generic §◐§ row for the route.

**A correction worth knowing:** with Cache Components on, §export const dynamicParams = false§ **fails the build**: *Route segment config "dynamicParams" is not compatible with nextConfig.cacheComponents*. To reject unknown slugs, call §notFound()§ in the page when the param does not resolve to real data.

**What that looks like:** the strict page lists a and b and calls §notFound()§ for anything else. §/strict/zzz§ shows the 404 page but its HTTP status was **200**, because the status is sent before the streamed part runs.

**Other rules measured in the build:** §generateStaticParams§ must return at least one param; request data such as §params§ is awaited inside §<Suspense>§.`, 5, ["dynamic-routes"]),
          lesson(GL, "lab-streaming-and-slow-networks", "Example 5 and 7: streaming and slow networks", "Three boundaries arriving one by one, and a blocking page vs a streamed page.", ["Labs", "Streaming", "Navigation"],
`**Streaming (example 5).** A page has a static shell and three parts behind separate §<Suspense>§ boundaries that take 0.3 s, 1 s and 2 s.
- **Measured:** first byte at **44 ms**; the parts arrived at **315 ms**, **1014 ms** and **2015 ms**, as separate chunks. In the terminal, §curl -N§ shows the same.
- **Why:** each boundary streams as soon as it is ready; the static shell never waits for them.

**Slow networks and slow pages (example 7).** Two pages each do 2 s of server work. The **blocking** page has no Suspense and uses §export const instant = false§ to allow that; the **streamed** page has a fallback. A link uses §useLinkStatus§ to show a spinner while navigating.
- **Blocking page:** the old page stayed on screen for about **2.3 s** with the spinner next to the link, then switched.
- **Streamed page:** switched at about **150 ms** and showed a skeleton until about 2 s.

**Takeaways**
- Put a §<Suspense>§ fallback around slow parts so navigation can switch immediately.
- §useLinkStatus§ must be used in a component **inside** the §<Link>§; use it to give feedback on slow networks, ideally debounced so fast navigations do not flicker.
- Test slow networks with DevTools → Network → throttling (Slow 4G).`, 5, ["streaming-and-suspense-next"]),
          lesson(GL, "lab-prefetching-and-client-cache", "Example 6 and 9: prefetching, scheduling, client cache and partial prefetching", "Which links prefetch when, what the client cache keeps, and what partial prefetching changes.", ["Labs", "Prefetching", "Navigation", "Caching"],
`**Setup:** a page with 30 links to pre-built item pages in four groups: **A** default links, **B** §prefetch={false}§, **C** prefetch on hover only, **D** far below the fold.

**What was measured (production build)**
- **On load:** only group A (items 1 to 12, the links in view) was prefetched: 16 requests, about **23.7 KB** (the first four links were requested twice: 249 B, then about 1.9 KB).
- **Hover on one C link:** exactly that link was added. **Scrolling** to D added items 25 to 30 only when they entered the viewport. **Group B** made **0** requests until clicked.
- **Scheduling:** links in the viewport first, then links showing intent (hover or touch); links scrolled away are dropped.

**Client cache.** Each item page is cached for 5 minutes (§stale: 300§). Opening item 5, going back and opening it again showed the **same built-at time with no new request**.

**Rules to remember**
- Prefetching runs **only in production**, and only for §<Link>§ (never for §<a>§).
- A link can prefetch only after the page has **hydrated**.
- §prefetch={false}§ saves work for big lists; the hover-only pattern (§prefetch={active ? null : false}§) keeps most of the benefit.

**Partial prefetching (example 9).** With §partialPrefetching: true§ (needs Cache Components), the docs say a link prefetches one shared **App Shell** per route instead of each full page. In the lab: **0 prefetch requests** at load or after scrolling; a click made **1 request** and the page appeared in about **116 ms**. Where the shell came from was not determined, so check it in your own DevTools.`, 6, ["prephub-layouts-and-children"]),
          lesson(GL, "lab-classic-ssg-ssr-isr-csr", "Example 10: the classic SSG, SSR, ISR and CSR", "The pre-16 model, with the flag off, measured one by one.", ["Labs", "Rendering", "Caching"],
`The second lab runs with Cache Components **off**. Caching is decided per route and per fetch.

| Page | Classic term | Declared by | Build report | Measured |
|---|---|---|---|---|
| §/01-ssg§ | **SSG** | nothing: no dynamic API means prerendered | §○§ | Time frozen at the build time on every reload |
| §/02-ssr§ | **SSR** | §export const dynamic = "force-dynamic"§ | §ƒ§ | A new time on every request |
| §/03-isr§ | **ISR** | §export const revalidate = 15§ | §○ 15s§ | Old value once after 15 s, then the new one |
| §/04-unstable-cache§ | Data cache in a dynamic page | §unstable_cache(fn, keys, { revalidate, tags })§ | §ƒ§ | Page time changes every reload; the cached time held for about 15 s, then refreshed (old value served once) |
| §/05-csr§ | **CSR** | a Client Component that fetches in §useEffect§ | §○§ | The time is **not in the HTML**; it appears after hydration |

**How the terms map to Next.js 16 with Cache Components**
- **SSG** → prerendering (static shell or fully static route).
- **SSR** → dynamic rendering (request-time, usually behind §<Suspense>§).
- **ISR** → §"use cache"§ with §cacheLife§ (a stale value is served once while it refreshes) and tag purge.
- **CSR** → a Client Component, unchanged.
- §unstable_cache§ → a function with §"use cache"§.
- §export const revalidate§ and §dynamic§ are not allowed with the flag on.

**Flag off, same page as the modern lab:** reading §searchParams§ with no Suspense makes the **whole route dynamic**, so the first byte waited **1509 ms** (the modern lab sent it in 3 ms).`, 6, ["static-and-dynamic-rendering", "cache-components-cachelife-vs-cachetag"]),
          lesson(GL, "lab-glossary-rsc-ssr-ppr", "Glossary: RSC, SSR, SSG, ISR, CSR, PPR and friends", "Every acronym from these examples in one place.", ["Labs", "Glossary", "Rendering"],
`| Term | Meaning in plain words | Seen in |
|---|---|---|
| **RSC** | React Server Component: runs only on the server, can fetch data directly, adds no client JavaScript | Example 2 |
| **RSC payload** | A compact description of the rendered Server Component tree sent on navigation (the §?_rsc=§ request) | Example 1 |
| **SSR** | Server-side rendering: building the page's HTML on the server for each request (dynamic rendering) | Example 10 |
| **SSG** | Static site generation: building the page once at build time (prerendering) | Examples 3, 4, 10 |
| **ISR** | Incremental static regeneration: static pages refreshed in the background after a time or a purge | Examples 3, 10 |
| **CSR** | Client-side rendering: the browser builds the content | Examples 2, 10 |
| **PPR** | Partial prerendering: a static shell plus dynamic parts streamed in, in one route (§◐§) | Example 3 |
| **Static shell** | The prerendered HTML sent first, including §<Suspense>§ fallbacks | Examples 3, 5 |
| **App Shell** | The per-route shell that partial prefetching prefetches | Example 9 |
| **Hydration** | React attaching event handlers to server HTML | Example 2 |
| **Streaming** | Sending parts of a page as they become ready | Example 5 |
| **Prefetching** | Loading a route in the background before the click | Example 6 |
| **TTFB** | Time to first byte | Examples 3, 5, 8 |

**Two terms that look alike:** **PPR** is a rendering mode (static shell plus streamed parts). **Partial prefetching** is a link feature (prefetch one shared shell per route). They are separate settings.`, 4, ["lab-prerendering-dynamic-and-ppr"]),
        ],
      },
    ],
  },
];

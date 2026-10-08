import { md, type CategoryDef, type EntryDef } from "./types.js";

/**
 * The Next.js study roadmap: the important topics in learning order, grouped into categories, each topic a
 * checkbox on the website. The website reads `meta.checklist` (one category) or `meta.checklistGroups` (all of
 * them) and keeps the ticks in the visitor's browser, so there is nothing to store on the server.
 *
 * An item's `id` is the key of its tick, so never rename one after publishing (that would reset it for readers).
 * `href` must be a path on this site.
 */
interface Item {
  id: string;
  label: string;
  href?: string;
}
interface Category {
  slug: string;
  /** Heading in the side panel. */
  phase: string;
  title: string;
  /** Short name used in the overview and in the progress list. */
  name: string;
  summary: string;
  goal: string;
  tip: string;
  items: Item[];
}

const L = (slug: string) => `/next-js/concepts/${slug}`;
const Q = (slug: string) => `/next-js/interview-questions/${slug}`;

const CATEGORIES: Category[] = [
  {
    slug: "roadmap-foundations",
    phase: "Phase 1: Foundations",
    title: "Foundations: what Next.js is and how a project is laid out",
    name: "Foundations",
    summary: "The big picture before any code: what the framework adds and how a project is organised.",
    goal: "You can explain what Next.js adds on top of React, create a project, and say what each top-level folder and file is for.",
    tip: "Create a throwaway project with create-next-app and click through every folder while reading. Do not skip the App Router vs Pages Router lesson: interviewers ask it constantly.",
    items: [
      { id: "foundations-what-is-nextjs", label: "What Next.js is and why it exists", href: L("what-is-nextjs") },
      { id: "foundations-project-structure", label: "Creating a project: structure, scripts and the dev server", href: L("create-next-app-and-structure") },
      { id: "foundations-app-vs-pages-router", label: "App Router vs Pages Router", href: L("app-router-vs-pages-router-basics") },
      { id: "foundations-server-vs-client", label: "Server Components vs Client Components", href: L("server-and-client-components-basics") },
    ],
  },
  {
    slug: "roadmap-routing",
    phase: "Phase 1: Foundations",
    title: "Routing and navigation: pages, layouts and links",
    name: "Routing and navigation",
    summary: "How URLs map to folders, how layouts nest, and how navigation avoids full page loads.",
    goal: "You can build nested routes with shared layouts, dynamic segments and loading, error and not-found states, and you know why a Link is not an anchor.",
    tip: "Draw the folder tree for a small site (home, blog, blog post, dashboard) and say which layout wraps which page. Then run the Link vs anchor lab and watch the layout counter survive.",
    items: [
      { id: "routing-file-based", label: "File-based routing", href: L("file-based-routing") },
      { id: "routing-layouts", label: "Layouts and what children means", href: L("layouts-and-templates") },
      { id: "routing-dynamic", label: "Dynamic routes and segments", href: L("dynamic-routes") },
      { id: "routing-route-groups", label: "Route groups and private folders", href: L("route-groups-and-private-folders") },
      { id: "routing-link-navigation", label: "Links, prefetching and client-side navigation", href: L("linking-and-navigation") },
      { id: "routing-special-files-guide", label: "Special files: page, layout, template, loading, error, not-found, route", href: L("special-files-app-router") },
      { id: "routing-special-files", label: "loading, error and not-found files", href: L("loading-error-not-found-files") },
    ],
  },
  {
    slug: "roadmap-rendering",
    phase: "Phase 2: Rendering and data",
    title: "Rendering: server, client, static and dynamic",
    name: "Rendering",
    summary: "When and where a page is built, and the vocabulary around it: SSR, SSG, ISR, streaming, hydration.",
    goal: "You can say, for any page, where it is rendered, when, and what the browser receives; and you can use all of RSC, SSR, SSG, ISR, CSR, PPR and hydration correctly.",
    tip: "Learn the words with the glossary lesson first, then prove each one with the rendering board lab. Being able to explain the difference between a static shell and a streamed part is the key skill.",
    items: [
      { id: "rendering-ssr-csr-hydration", label: "Server rendering, client rendering and hydration", href: L("server-client-rendering-and-hydration") },
      { id: "rendering-static-dynamic", label: "Static and dynamic rendering", href: L("static-and-dynamic-rendering") },
      { id: "rendering-ssg-ssr-isr", label: "SSG, SSR and ISR", href: L("ssg-ssr-isr-explained") },
      { id: "rendering-generate-static-params", label: "generateStaticParams", href: L("generate-static-params") },
      { id: "rendering-streaming-suspense", label: "Streaming and Suspense", href: L("streaming-and-suspense-next") },
      { id: "rendering-hydration", label: "Hydration and why a button can be visible but dead", href: L("lab-server-vs-client-and-hydration") },
      { id: "rendering-ppr", label: "Prerendering, dynamic rendering and partial prerendering", href: L("lab-prerendering-dynamic-and-ppr") },
      { id: "rendering-glossary", label: "The vocabulary: RSC, SSR, SSG, ISR, CSR, PPR", href: L("lab-glossary-rsc-ssr-ppr") },
    ],
  },
  {
    slug: "roadmap-data-caching",
    phase: "Phase 2: Rendering and data",
    title: "Data fetching and caching",
    name: "Data fetching and caching",
    summary: "Fetching on the server, the caching layers, and keeping cached data fresh.",
    goal: "You can fetch data in a Server Component, say what is cached where, and refresh it on a timer or on demand.",
    tip: "Read the pre-16 caching layers once so old tutorials make sense, then move to the Cache Components model in the Next.js 16 category. Always be able to answer: who can see stale data, and for how long?",
    items: [
      { id: "data-fetching-server", label: "Fetching data in Server Components", href: L("fetching-data-in-server-components") },
      { id: "data-caching-layers", label: "The caching layers", href: L("next-caching-explained") },
      { id: "data-revalidation", label: "Revalidation: time-based and on demand", href: L("revalidation-time-and-on-demand") },
      { id: "data-dynamic-apis", label: "Dynamic APIs: cookies, headers and searchParams", href: L("dynamic-apis-cookies-headers-searchparams") },
    ],
  },
  {
    slug: "roadmap-mutations-apis",
    phase: "Phase 2: Rendering and data",
    title: "Mutations and APIs: Server Actions and Route Handlers",
    name: "Mutations and APIs",
    summary: "Writing data and exposing endpoints from inside a Next.js app.",
    goal: "You can submit a form with a Server Action, build an API endpoint with a Route Handler, and refresh the right cached data afterwards.",
    tip: "Remember that a Server Action is a public HTTP endpoint: always re-check who is calling. Then learn when to use updateTag and when to use revalidateTag.",
    items: [
      { id: "mutations-server-actions", label: "Server Actions and forms", href: L("server-actions-forms") },
      { id: "mutations-route-handlers", label: "Route Handlers: API endpoints", href: L("route-handlers") },
      { id: "mutations-revalidate-vs-update", label: "revalidateTag vs updateTag vs cacheTag", href: Q("cache-components-revalidatetag-updatetag-cachetag") },
    ],
  },
  {
    slug: "roadmap-styling-assets-seo",
    phase: "Phase 3: Build real features",
    title: "Styling, images, fonts and SEO",
    name: "Styling, assets and SEO",
    summary: "Making pages look right, load fast and be found by search engines.",
    goal: "You can style with CSS Modules or Tailwind, use next/image and next/font properly, and set metadata, a sitemap and robots rules.",
    tip: "Open your own page in a metadata checker and compare it with generateMetadata. Learn the next/image sizing rules: they prevent layout shift.",
    items: [
      { id: "styling-in-nextjs", label: "Styling in Next.js", href: L("styling-in-nextjs") },
      { id: "styling-images-fonts", label: "Images and fonts", href: L("images-and-fonts-next") },
      { id: "styling-metadata-seo", label: "Metadata and SEO", href: L("metadata-and-seo") },
    ],
  },
  {
    slug: "roadmap-auth-security",
    phase: "Phase 3: Build real features",
    title: "Authentication, middleware and security",
    name: "Authentication and security",
    summary: "Protecting routes and data, and knowing which layer is the real security boundary.",
    goal: "You can protect an area of an app, explain why a cookie check in the proxy is not security, and use environment variables safely.",
    tip: "Study the PrepHub security-layers lesson: the API is the real boundary, the proxy and guards only improve the experience.",
    items: [
      { id: "auth-environment-variables", label: "Environment variables", href: L("environment-variables-next") },
      { id: "auth-middleware", label: "Middleware (called the proxy in Next.js 16)", href: L("middleware-basics-next") },
      { id: "auth-patterns", label: "Authentication patterns", href: L("authentication-in-nextjs") },
      { id: "auth-prephub-security-layers", label: "Where security really lives (PrepHub example)", href: L("prephub-data-helpers-and-security-layers") },
    ],
  },
  {
    slug: "roadmap-errors-testing",
    phase: "Phase 3: Build real features",
    title: "Error handling and testing",
    name: "Error handling and testing",
    summary: "Failing gracefully and proving that the app works.",
    goal: "You can show useful error and not-found states, and you know what to test at which level.",
    tip: "Break your own API on purpose and see what the error boundary shows. Write one test for a Server Component, one for a client form and one end-to-end path.",
    items: [
      { id: "errors-handling", label: "Error handling", href: L("error-handling-in-nextjs") },
      { id: "errors-testing", label: "Testing Next.js apps", href: L("testing-nextjs") },
    ],
  },
  {
    slug: "roadmap-configuration",
    phase: "Phase 4: Configure and ship",
    title: "Configuring Next.js (next.config)",
    name: "Configuration",
    summary: "The settings that change how the app builds, routes and behaves.",
    goal: "You can add a redirect, a rewrite, security headers and the right output mode, and you know where to look up any other option.",
    tip: "Do not memorise options: learn the option map, then use the which-option-for-which-problem table when you have a problem to solve.",
    items: [
      { id: "config-file", label: "The file, its formats and when it runs", href: L("config-the-file") },
      { id: "config-redirects", label: "redirects()", href: L("config-redirects") },
      { id: "config-rewrites", label: "rewrites()", href: L("config-rewrites") },
      { id: "config-headers", label: "headers()", href: L("config-headers") },
      { id: "config-output", label: "output: standalone and static export", href: L("config-output") },
      { id: "config-images", label: "Configuring next/image", href: L("config-images") },
      { id: "config-versions", label: "Next.js 15 vs 16: what changes", href: L("config-version-differences") },
      { id: "config-lookup", label: "Which option solves which problem?", href: L("ref-which-option-for-which-problem") },
    ],
  },
  {
    slug: "roadmap-performance-deploy",
    phase: "Phase 4: Configure and ship",
    title: "Performance, build and deployment",
    name: "Performance and deployment",
    summary: "Making the app fast and getting it into production.",
    goal: "You can read a build report, speed up a slow page, and deploy the app with the right settings.",
    tip: "Run a production build and read the route table line by line: every symbol tells you how a page is rendered.",
    items: [
      { id: "perf-performance", label: "Performance", href: L("performance-in-nextjs") },
      { id: "perf-build-deploy", label: "Building and deploying", href: L("building-and-deploying-nextjs") },
      { id: "perf-prephub-architecture", label: "How a real app is organised (PrepHub architecture)", href: L("prephub-web-architecture-map") },
    ],
  },
  {
    slug: "roadmap-cache-components",
    phase: "Phase 5: Next.js 16 and mastery",
    title: "Cache Components and Next.js 16",
    name: "Cache Components and Next.js 16",
    summary: "The newer caching model: dynamic by default, cache on purpose.",
    goal: "You can explain what changes when cacheComponents is on, use use cache with cacheLife and cacheTag, and fix the build errors it reports.",
    tip: "Turn the flag on in a small app and fix every error the build reports: each one is a lesson. Then compare first-byte time with the flag off.",
    items: [
      { id: "cc-what-changes", label: "What happens when cacheComponents is true", href: Q("cache-components-what-happens-when-true") },
      { id: "cc-suspense", label: "Why Suspense is required", href: Q("cache-components-why-suspense-required") },
      { id: "cc-generate-static-params", label: "Why generateStaticParams must return a result", href: Q("cache-components-generate-static-params-required") },
      { id: "cc-use-cache", label: "The use cache directive", href: Q("cache-components-use-cache-directive") },
      { id: "cc-cache-life", label: "cacheLife", href: Q("cache-components-cache-life") },
      { id: "cc-cache-life-vs-tag", label: "cacheLife vs cacheTag", href: Q("cache-components-cachelife-vs-cachetag") },
      { id: "cc-instant", label: "export const instant", href: Q("cache-components-instant-export") },
      { id: "cc-debugging", label: "Debugging cache components", href: Q("cache-components-debugging") },
      { id: "cc-caching-options", label: "Caching options in next.config", href: L("config-caching-options") },
    ],
  },
  {
    slug: "roadmap-hands-on-labs",
    phase: "Phase 5: Next.js 16 and mastery",
    title: "Hands-on labs: see the concepts run",
    name: "Hands-on labs",
    summary: "Runnable examples that make rendering, caching and navigation visible.",
    goal: "You have seen each concept happen in a real app and can point to the evidence in the Network tab or the terminal.",
    tip: "Always use a production build: prefetching only runs in production. Keep the labs README open while you work.",
    items: [
      { id: "labs-how-to-run", label: "How to run and read the labs", href: L("lab-how-to-run-and-read") },
      { id: "labs-link-vs-anchor", label: "Link vs anchor, and layouts that survive", href: L("lab-link-vs-anchor-and-layouts") },
      { id: "labs-server-client", label: "Server rendering, client rendering and hydration", href: L("lab-server-vs-client-and-hydration") },
      { id: "labs-rendering-board", label: "Prerendering, dynamic rendering and partial prerendering", href: L("lab-prerendering-dynamic-and-ppr") },
      { id: "labs-dynamic-routes", label: "Dynamic routes and generateStaticParams", href: L("lab-dynamic-routes-and-params") },
      { id: "labs-streaming", label: "Streaming and slow networks", href: L("lab-streaming-and-slow-networks") },
      { id: "labs-prefetching", label: "Prefetching, client cache and partial prefetching", href: L("lab-prefetching-and-client-cache") },
      { id: "labs-classic", label: "The classic SSG, SSR, ISR and CSR", href: L("lab-classic-ssg-ssr-isr-csr") },
    ],
  },
  {
    slug: "roadmap-interview-prep",
    phase: "Phase 5: Next.js 16 and mastery",
    title: "Interview preparation: questions you should be able to answer",
    name: "Interview preparation",
    summary: "The questions that come up most, to answer out loud when you are ready.",
    goal: "You can answer each question below in two minutes, with an example from a real app.",
    tip: "Cover the answer, say yours out loud, then compare. Finish the follow-up questions too: that is where interviews are won.",
    items: [
      { id: "interview-link-vs-anchor", label: "Link vs a in Next.js", href: Q("link-vs-anchor-tag-nextjs") },
      { id: "interview-layout-children", label: "The children prop in layout.tsx", href: Q("layout-children-prop-how-passed") },
      { id: "interview-rendering-vocabulary", label: "RSC, SSR, SSG, ISR, CSR and PPR", href: Q("rsc-ssr-ssg-isr-csr-ppr-explained") },
      { id: "interview-prefetching", label: "How prefetching works", href: Q("nextjs-prefetching-how-it-works") },
      { id: "interview-streaming", label: "Streaming vs blocking navigation", href: Q("streaming-vs-blocking-navigation-slow-network") },
      { id: "interview-ssr-csr-hydration", label: "Server rendering, client rendering and hydration", href: Q("server-rendering-client-rendering-and-hydration") },
      { id: "interview-hydration", label: "What hydration is", href: Q("hydration-what-it-is-and-why-it-matters") },
      { id: "interview-prerender-vs-dynamic", label: "Prerendering vs dynamic rendering", href: Q("prerendering-vs-dynamic-rendering-cache-components") },
    ],
  },
];

const total = CATEGORIES.reduce((n, c) => n + c.items.length, 0);

const entryFor = (c: Category): EntryDef => ({
  slug: c.slug,
  title: c.title,
  summary: c.summary,
  tags: ["Roadmap", "Study plan"],
  body: md(`**Goal:** ${c.goal}

**How to study it:** ${c.tip}

**Topics (${c.items.length}).** Tick each one when you have finished it. Your progress is saved in this browser.`),
  meta: {
    group: c.phase,
    readingMinutes: 2,
    checklist: c.items.map((i) => ({ id: i.id, label: i.label, ...(i.href && { href: i.href }) })),
  },
});

const overview: EntryDef = {
  slug: "roadmap-start-here",
  title: "Start here: the Next.js study roadmap",
  summary: `${total} important topics in ${CATEGORIES.length} categories, in learning order, with a checkbox on each one.`,
  tags: ["Roadmap", "Study plan"],
  body: md(`This roadmap lists the **main topics to learn in Next.js**, grouped into categories and ordered so each one builds on the last. Every topic links to the lesson or interview question that teaches it.

**How to use it**
1. Work through the phases in order. Open a category from the side panel to see just its topics.
2. **Tick the checkbox** when you have finished a topic. The bar at the top shows your overall progress.
3. Your ticks are saved **in this browser only** (there are no learner accounts), so they are lost if you clear site data or switch browser.

**The five phases**
| Phase | What it covers |
|---|---|
| 1. Foundations | What Next.js is, the project layout, routing and navigation |
| 2. Rendering and data | Server and client rendering, data fetching and caching, Server Actions and APIs |
| 3. Build real features | Styling, images and SEO, authentication, error handling and testing |
| 4. Configure and ship | next.config, performance, build and deployment |
| 5. Next.js 16 and mastery | Cache Components, hands-on labs, interview preparation |

**Tip:** if you are short on time, do phases 1 and 2 first, then jump to the interview preparation category.`),
  meta: {
    group: "Start here",
    readingMinutes: 2,
    checklistGroups: CATEGORIES.map((c) => ({
      title: c.name,
      items: c.items.map((i) => ({ id: i.id, label: i.label, ...(i.href && { href: i.href }) })),
    })),
  },
};

/** The roadmap section of the Next.js topic. It is listed before "Concepts" so a learner sees it first. */
export const nextRoadmap: CategoryDef[] = [
  {
    slug: "next-js",
    name: "Next.js",
    description: "",
    sections: [
      {
        slug: "study-roadmap",
        name: "Study Roadmap",
        kind: "CONCEPT",
        description: "Every important Next.js topic in learning order. Tick topics off as you finish them; your progress is saved in this browser.",
        entries: [overview, ...CATEGORIES.map(entryFor)],
      },
    ],
  },
];

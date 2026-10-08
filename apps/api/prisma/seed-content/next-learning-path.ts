import { md, type CategoryDef, type EntryDef } from "./types.js";

/**
 * The Next.js learning path: every important topic from the documentation that ships with Next.js
 * (node_modules/next/dist/docs), in learning order, grouped into modules. Each lesson is a checkbox on the website
 * with a status badge (in the PrepHub course or not), a practical exercise, a link to the matching course lesson
 * when there is one, and links to the official docs. The ticks live in the visitor's browser.
 *
 * Lesson `id`s are the keys of the ticks: never rename one after publishing. `docs` entries are paths under
 * https://nextjs.org/docs/app/ (or a full https://nextjs.org/ URL); `course` is a path on this site.
 */
type Status = "covered" | "partial" | "new";
interface Lesson {
  id: string;
  title: string;
  status: Status;
  practice: string;
  docs: string[];
  course?: string;
}
interface Module {
  slug: string;
  title: string;
  summary: string;
  items: Lesson[];
}

const DOCS = "https://nextjs.org/docs/app/";

const MODULES: Module[] = [
  {
    slug: "m01-foundations-and-routing",
    title: "1. Foundations and routing",
    summary: "Install a project, learn the folder conventions, and build nested routes with layouts, links and special files.",
    items: [
      { id: "install", title: "Install a project: create-next-app, the CLI and its flags", status: "covered", practice: "Scaffold an app and read every generated file", docs: ["getting-started/installation", "api-reference/cli/create-next-app"], course: "/next-js/concepts/create-next-app-and-structure" },
      { id: "project-structure", title: "Project structure: src folder, public folder, special files", status: "covered", practice: "Move the app into src/ and serve a file from public/", docs: ["getting-started/project-structure", "api-reference/file-conventions/src-folder", "api-reference/file-conventions/public-folder"], course: "/next-js/concepts/create-next-app-and-structure" },
      { id: "layouts-pages", title: "Pages and layouts: nesting and children", status: "covered", practice: "Build a three-level layout tree", docs: ["getting-started/layouts-and-pages", "api-reference/file-conventions/layout", "api-reference/file-conventions/page"], course: "/next-js/concepts/layouts-and-templates" },
      { id: "templates", title: "Templates: how template differs from layout", status: "new", practice: "A counter that resets on every navigation", docs: ["api-reference/file-conventions/template"] },
      { id: "dynamic-routes", title: "Dynamic routes: [slug], [...catchAll], [[...optional]]", status: "partial", practice: "A /docs/[...slug] page", docs: ["api-reference/file-conventions/dynamic-routes"], course: "/next-js/concepts/dynamic-routes" },
      { id: "route-groups", title: "Route groups and private folders", status: "covered", practice: "Two layouts for two areas without changing the URLs", docs: ["api-reference/file-conventions/route-groups"], course: "/next-js/concepts/route-groups-and-private-folders" },
      { id: "linking", title: "Linking and navigating: Link, prefetching, client transitions", status: "covered", practice: "Labs 1 and 6: layout state and prefetch requests", docs: ["getting-started/linking-and-navigating", "api-reference/components/link", "guides/prefetching"], course: "/next-js/concepts/linking-and-navigation" },
      { id: "nav-hooks", title: "Navigation hooks: useRouter, usePathname, useSearchParams, useParams, useSelectedLayoutSegment, useLinkStatus", status: "partial", practice: "An active menu link and a pending spinner", docs: ["api-reference/functions/use-router", "api-reference/functions/use-search-params", "api-reference/functions/use-link-status"], course: "/next-js/concepts/linking-and-navigation" },
      { id: "redirect-errors", title: "Redirects and errors in code: redirect, permanentRedirect, notFound, forbidden, unauthorized", status: "new", practice: "Guard a page and show the right status page", docs: ["api-reference/functions/redirect", "api-reference/functions/not-found", "api-reference/functions/forbidden"] },
      { id: "special-files", title: "Special files: loading, error, global-error, not-found", status: "covered", practice: "Break a page on purpose and watch each boundary", docs: ["getting-started/error-handling", "api-reference/file-conventions/loading", "api-reference/file-conventions/error"], course: "/next-js/concepts/special-files-app-router" },
      { id: "parallel-routes", title: "Parallel routes and default.js", status: "new", practice: "A dashboard with two independent slots", docs: ["api-reference/file-conventions/parallel-routes", "api-reference/file-conventions/default"] },
      { id: "intercepting-routes", title: "Intercepting routes: a modal over a list", status: "new", practice: "Open an item as a modal, or as a full page on reload", docs: ["api-reference/file-conventions/intercepting-routes"] },
    ],
  },
  {
    slug: "m02-rendering-model",
    title: "2. Rendering model",
    summary: "Where code runs, how pages are built, and how they become interactive.",
    items: [
      { id: "server-client", title: "Server and Client Components: what runs where", status: "covered", practice: "Lab 2: server list vs client list in the HTML", docs: ["getting-started/server-and-client-components", "api-reference/directives/use-client"], course: "/next-js/concepts/server-and-client-components-basics" },
      { id: "boundary", title: "Server and client boundary patterns: children, providers, third-party libraries", status: "new", practice: "Wrap a client-only library without making the page client", docs: ["guides/server-and-client-boundary", "guides/third-party-libraries"] },
      { id: "hydration", title: "Server rendering, client rendering and hydration", status: "covered", practice: "Disable JavaScript and see the pre-hydration page", docs: ["getting-started/server-and-client-components", "https://nextjs.org/docs/app/glossary", "https://nextjs.org/docs/messages/react-hydration-error"], course: "/next-js/concepts/server-client-rendering-and-hydration" },
      { id: "flash", title: "Preventing a flash before hydration (theme example)", status: "new", practice: "Make a dark-mode toggle that never flashes", docs: ["guides/preventing-flash-before-hydration"] },
      { id: "static-dynamic", title: "Static and dynamic rendering: SSG, SSR, ISR", status: "covered", practice: "Labs 3 and 10: frozen vs per-request times", docs: ["guides/rendering-philosophy", "getting-started/caching"], course: "/next-js/concepts/static-and-dynamic-rendering" },
      { id: "streaming", title: "Streaming and Suspense", status: "covered", practice: "Lab 5: three boundaries arriving one by one", docs: ["guides/streaming"], course: "/next-js/concepts/streaming-and-suspense-next" },
      { id: "ppr", title: "Partial prerendering and the static shell", status: "covered", practice: "Lab 3: read the build report symbols", docs: ["guides/ppr-platform-guide", "getting-started/caching"], course: "/next-js/concepts/lab-prerendering-dynamic-and-ppr" },
      { id: "lazy", title: "Lazy loading: next/dynamic and ssr: false", status: "new", practice: "Load a heavy chart only when needed", docs: ["guides/lazy-loading"] },
      { id: "preserve-state", title: "Preserving UI state between navigations", status: "new", practice: "Keep a form's text when leaving and returning", docs: ["guides/preserving-ui-state"] },
      { id: "view-transitions", title: "View transitions", status: "new", practice: "Animate between two pages", docs: ["guides/view-transitions"] },
      { id: "interactive", title: "Interactive apps and single-page patterns", status: "new", practice: "A client-heavy tool inside Next.js", docs: ["guides/interactive-apps", "guides/single-page-applications"] },
    ],
  },
  {
    slug: "m03-data-and-caching",
    title: "3. Data fetching and caching",
    summary: "Fetch on the server, understand every cache layer, and keep cached data fresh.",
    items: [
      { id: "fetch-server", title: "Fetching data in Server Components", status: "covered", practice: "Fetch with async/await and handle loading and errors", docs: ["getting-started/fetching-data"], course: "/next-js/concepts/fetching-data-in-server-components" },
      { id: "fetch-client", title: "Client-side data fetching: SWR and TanStack Query", status: "partial", practice: "Add a polling widget with TanStack Query", docs: ["guides/client-side-data-fetching"] },
      { id: "request-apis", title: "Request-time APIs: cookies, headers, searchParams", status: "covered", practice: "A page that reads a cookie and a query string", docs: ["api-reference/functions/cookies", "api-reference/functions/headers"], course: "/next-js/concepts/dynamic-apis-cookies-headers-searchparams" },
      { id: "connection-after", title: "connection() and after()", status: "new", practice: "Log a request after the response is sent", docs: ["api-reference/functions/connection", "api-reference/functions/after"] },
      { id: "draft-mode", title: "Draft mode", status: "new", practice: "Preview unpublished content", docs: ["api-reference/functions/draft-mode", "guides/draft-mode"] },
      { id: "caching-layers", title: "The caching layers before Next.js 16", status: "covered", practice: "Classic lab: ISR and unstable_cache", docs: ["guides/caching-without-cache-components"], course: "/next-js/concepts/next-caching-explained" },
      { id: "fetch-options", title: "fetch options, unstable_cache and unstable_noStore", status: "partial", practice: "Cache one call, skip another", docs: ["api-reference/functions/fetch", "api-reference/functions/unstable_cache", "api-reference/functions/unstable_noStore"], course: "/next-js/concepts/next-caching-explained" },
      { id: "revalidation", title: "Revalidation: revalidatePath, revalidateTag, updateTag, refresh", status: "covered", practice: "Purge a page after an edit", docs: ["getting-started/revalidating", "api-reference/functions/revalidateTag", "api-reference/functions/updateTag"], course: "/next-js/concepts/revalidation-time-and-on-demand" },
      { id: "how-revalidation", title: "How revalidation works under the hood", status: "new", practice: "Trace one revalidation in logs and headers", docs: ["guides/how-revalidation-works"] },
      { id: "cache-components", title: "Cache Components: use cache, cacheLife, cacheTag", status: "covered", practice: "Turn the flag on and fix each build error", docs: ["api-reference/directives/use-cache", "api-reference/functions/cacheLife", "api-reference/functions/cacheTag"], course: "/next-js/interview-questions/cache-components-use-cache-directive" },
      { id: "cache-private-remote", title: "use cache: private and remote, and cacheHandlers", status: "new", practice: "Cache per-user data safely", docs: ["api-reference/directives/use-cache-private", "api-reference/directives/use-cache-remote"] },
      { id: "migrate-cc", title: "Migrating to Cache Components", status: "partial", practice: "Convert one route step by step", docs: ["guides/migrating-to-cache-components"], course: "/next-js/interview-questions/cache-components-what-happens-when-true" },
      { id: "isr", title: "ISR with and without Cache Components", status: "partial", practice: "Pre-build a subset of pages", docs: ["guides/incremental-static-regeneration", "guides/incremental-static-regeneration-cache-components"], course: "/next-js/concepts/ssg-ssr-isr-explained" },
      { id: "cdn-ci", title: "CDN caching and CI build caching", status: "new", practice: "Read the Cache-Control headers of each route type", docs: ["guides/cdn-caching", "guides/ci-build-caching"] },
      { id: "data-security", title: "Data security: the data access layer, server-only, tainting", status: "new", practice: "Stop a secret from reaching the browser", docs: ["guides/data-security"] },
    ],
  },
  {
    slug: "m04-mutations-and-apis",
    title: "4. Mutations and APIs",
    summary: "Write data with Server Actions and forms, and expose endpoints with Route Handlers and the proxy.",
    items: [
      { id: "server-actions", title: "Server Actions: forms and mutations", status: "covered", practice: "Create a record with a form", docs: ["getting-started/mutating-data", "api-reference/directives/use-server"], course: "/next-js/concepts/server-actions-forms" },
      { id: "forms", title: "Forms in depth: validation, pending state, optimistic updates", status: "new", practice: "A form with errors and a spinner", docs: ["guides/forms"] },
      { id: "form-component", title: "The Form component", status: "new", practice: "A search form that navigates without JavaScript", docs: ["api-reference/components/form"] },
      { id: "actions-security", title: "Server Actions security", status: "partial", practice: "Check the caller inside the action", docs: ["guides/server-actions"], course: "/next-js/concepts/server-actions-forms" },
      { id: "route-handlers", title: "Route Handlers", status: "covered", practice: "A JSON endpoint and a webhook", docs: ["getting-started/route-handlers", "api-reference/file-conventions/route"], course: "/next-js/concepts/route-handlers" },
      { id: "request-response", title: "NextRequest, NextResponse and userAgent", status: "new", practice: "Read headers and set cookies in a handler", docs: ["api-reference/functions/next-request", "api-reference/functions/next-response", "api-reference/functions/userAgent"] },
      { id: "bff", title: "Backend for Frontend pattern", status: "new", practice: "Put one API facade in front of two services", docs: ["guides/backend-for-frontend"] },
      { id: "proxy", title: "Proxy (formerly middleware)", status: "covered", practice: "Redirect by cookie and set a header", docs: ["getting-started/proxy", "api-reference/file-conventions/proxy"], course: "/next-js/concepts/middleware-basics-next" },
      { id: "redirecting", title: "Redirecting: every way to do it", status: "partial", practice: "Compare config, proxy, handler and in-code redirects", docs: ["guides/redirecting"], course: "/next-js/concepts/config-redirects" },
    ],
  },
  {
    slug: "m05-styling-assets-seo",
    title: "5. Styling, assets and SEO",
    summary: "Make pages look right, load fast and be found by search engines.",
    items: [
      { id: "css", title: "CSS: modules, global CSS, Tailwind", status: "covered", practice: "Style one component three ways", docs: ["getting-started/css"], course: "/next-js/concepts/styling-in-nextjs" },
      { id: "sass-css-in-js", title: "Sass and CSS-in-JS", status: "new", practice: "Use Sass, then a CSS-in-JS library safely", docs: ["guides/sass", "guides/css-in-js"] },
      { id: "images", title: "Images: the Image component", status: "covered", practice: "Fix layout shift with width and height", docs: ["getting-started/images", "api-reference/components/image"], course: "/next-js/concepts/images-and-fonts-next" },
      { id: "fonts", title: "Fonts: next/font", status: "covered", practice: "Self-host a Google font", docs: ["getting-started/fonts", "api-reference/components/font"], course: "/next-js/concepts/images-and-fonts-next" },
      { id: "scripts-videos", title: "Scripts and videos", status: "new", practice: "Add an analytics script without blocking", docs: ["api-reference/components/script", "guides/scripts", "guides/videos"] },
      { id: "metadata", title: "Metadata: static, generateMetadata, viewport", status: "covered", practice: "Titles and descriptions per page", docs: ["getting-started/metadata-and-og-images", "api-reference/functions/generate-metadata", "api-reference/functions/generate-viewport"], course: "/next-js/concepts/metadata-and-seo" },
      { id: "og-images", title: "Open Graph images and ImageResponse", status: "new", practice: "Generate a social card per entry", docs: ["api-reference/file-conventions/metadata/opengraph-image", "api-reference/functions/image-response"] },
      { id: "sitemaps", title: "Sitemaps, robots, manifest and app icons", status: "partial", practice: "Generate a sitemap from the API", docs: ["api-reference/file-conventions/metadata/sitemap", "api-reference/file-conventions/metadata/robots", "api-reference/file-conventions/metadata/manifest"], course: "/next-js/concepts/metadata-and-seo" },
      { id: "json-ld", title: "JSON-LD structured data", status: "partial", practice: "Add Article markup (PrepHub entries have it)", docs: ["guides/json-ld"], course: "/next-js/concepts/metadata-and-seo" },
      { id: "mdx", title: "MDX", status: "new", practice: "Write a page in Markdown with a React component", docs: ["guides/mdx"] },
      { id: "analytics", title: "Analytics and Web Vitals", status: "new", practice: "Report Core Web Vitals", docs: ["guides/analytics", "api-reference/functions/use-report-web-vitals"] },
    ],
  },
  {
    slug: "m06-auth-and-security",
    title: "6. Authentication, authorization and security",
    summary: "Protect routes and data, and know which layer is the real security boundary.",
    items: [
      { id: "auth", title: "Authentication: sessions, cookies and the data access layer", status: "covered", practice: "Protect a route with a session cookie", docs: ["guides/authentication"], course: "/next-js/concepts/authentication-in-nextjs" },
      { id: "auth-cc", title: "Authentication with Cache Components", status: "new", practice: "Read a session without making every page dynamic", docs: ["guides/authentication-with-cache-components"] },
      { id: "authz-pages", title: "Authorization pages: forbidden() and unauthorized()", status: "new", practice: "Show 403 and 401 pages from code", docs: ["api-reference/functions/forbidden", "api-reference/functions/unauthorized"] },
      { id: "csp", title: "Content Security Policy", status: "new", practice: "Add a nonce-based CSP in the proxy", docs: ["guides/content-security-policy"] },
      { id: "env", title: "Environment variables", status: "covered", practice: "Server-only vs NEXT_PUBLIC_ values", docs: ["guides/environment-variables"], course: "/next-js/concepts/environment-variables-next" },
      { id: "sec-headers", title: "Security headers", status: "covered", practice: "Add headers in next.config", docs: ["api-reference/config/next-config-js/headers"], course: "/next-js/concepts/config-headers" },
    ],
  },
  {
    slug: "m07-i18n-and-multi-site",
    title: "7. Internationalization and multi-site",
    summary: "Serve several languages, customers or apps from one domain.",
    items: [
      { id: "i18n", title: "Internationalization: locale routing", status: "new", practice: "Serve /en and /fr from one app", docs: ["guides/internationalization"] },
      { id: "multi-tenant", title: "Multi-tenant apps", status: "new", practice: "Serve two customers from one codebase", docs: ["guides/multi-tenant"] },
      { id: "multi-zones", title: "Multi-zones", status: "new", practice: "Two Next.js apps under one domain", docs: ["guides/multi-zones"] },
    ],
  },
  {
    slug: "m08-configuration-and-tooling",
    title: "8. Configuration and tooling",
    summary: "Settings, the command line, bundlers and observability.",
    items: [
      { id: "cfg-file", title: "next.config: the file, redirects, rewrites, headers", status: "covered", practice: "Redirect vs rewrite experiment", docs: ["api-reference/config/next-config-js", "api-reference/config/next-config-js/redirects", "api-reference/config/next-config-js/rewrites"], course: "/next-js/concepts/config-the-file" },
      { id: "cfg-output", title: "next.config: output, images, environment, build ids", status: "covered", practice: "Standalone output and image patterns", docs: ["api-reference/config/next-config-js/output", "api-reference/config/next-config-js/images", "api-reference/config/next-config-js/env"], course: "/next-js/concepts/config-output" },
      { id: "cfg-all", title: "next.config: every option, in simple words", status: "covered", practice: "Use the which-option-for-which-problem table", docs: ["api-reference/config/next-config-js"], course: "/next-js/concepts/ref-which-option-for-which-problem" },
      { id: "cfg-ts-eslint", title: "TypeScript config, typed routes and ESLint config", status: "partial", practice: "Turn on typedRoutes and fix the ESLint setup", docs: ["api-reference/config/typescript", "api-reference/config/eslint"], course: "/next-js/concepts/config-language-and-compiler" },
      { id: "segment-config", title: "Route segment config: runtime, maxDuration, preferredRegion, prefetch, instant", status: "partial", practice: "Set a timeout and region for one route", docs: ["api-reference/file-conventions/route-segment-config"], course: "/next-js/interview-questions/cache-components-instant-export" },
      { id: "cli", title: "The next CLI: dev, build, start, info, telemetry", status: "new", practice: "Read the build report and run next info", docs: ["api-reference/cli/next"] },
      { id: "turbopack", title: "Turbopack", status: "partial", practice: "Switch bundlers and compare build times", docs: ["api-reference/turbopack"], course: "/next-js/concepts/config-bundling-and-packages" },
      { id: "edge", title: "Edge runtime", status: "new", practice: "Run one route on the edge and see what is missing", docs: ["api-reference/edge"] },
      { id: "instrumentation", title: "Instrumentation and OpenTelemetry", status: "new", practice: "Trace one request", docs: ["api-reference/file-conventions/instrumentation", "guides/instrumentation", "guides/open-telemetry"] },
    ],
  },
  {
    slug: "m09-architecture-and-quality",
    title: "9. Architecture and quality",
    summary: "How Next.js works internally, and how to test and debug it.",
    items: [
      { id: "architecture", title: "Fast Refresh, the compiler and supported browsers", status: "new", practice: "See state survive an edit", docs: ["https://nextjs.org/docs/architecture/fast-refresh", "https://nextjs.org/docs/architecture/nextjs-compiler", "https://nextjs.org/docs/architecture/supported-browsers"] },
      { id: "a11y", title: "Accessibility in Next.js", status: "new", practice: "Check route announcements with a screen reader", docs: ["https://nextjs.org/docs/architecture/accessibility"] },
      { id: "test-unit", title: "Testing: Jest and Vitest", status: "partial", practice: "Unit-test a component and a handler", docs: ["guides/testing/jest", "guides/testing/vitest"], course: "/next-js/concepts/testing-nextjs" },
      { id: "test-e2e", title: "Testing: Playwright and Cypress", status: "new", practice: "An end-to-end test of the login flow", docs: ["guides/testing/playwright", "guides/testing/cypress"] },
      { id: "debugging", title: "Debugging and local development", status: "new", practice: "Attach a debugger to server code", docs: ["guides/debugging", "guides/local-development"] },
      { id: "bundling-memory", title: "Package bundling and memory usage", status: "new", practice: "Analyse the bundle and trim it", docs: ["guides/package-bundling", "guides/memory-usage"] },
    ],
  },
  {
    slug: "m10-production-and-operations",
    title: "10. Production and operations",
    summary: "Build, deploy, host and operate a Next.js app.",
    items: [
      { id: "prod-checklist", title: "Production checklist", status: "new", practice: "Walk the list on PrepHub", docs: ["guides/production-checklist"] },
      { id: "build-deploy", title: "Building and deploying", status: "partial", practice: "Build, start, and read the route table", docs: ["getting-started/deploying", "guides/building", "guides/deploying-to-platforms"], course: "/next-js/concepts/building-and-deploying-nextjs" },
      { id: "self-hosting", title: "Self-hosting and custom servers", status: "new", practice: "Run behind a reverse proxy with standalone output", docs: ["guides/self-hosting", "guides/custom-server"] },
      { id: "static-exports", title: "Static exports and public static pages", status: "partial", practice: "Export a static site", docs: ["guides/static-exports", "guides/public-static-pages"], course: "/next-js/concepts/config-output" },
      { id: "pwa-offline", title: "Progressive web apps and offline support", status: "new", practice: "Make a page work offline", docs: ["guides/progressive-web-apps", "guides/offline-support"] },
    ],
  },
  {
    slug: "m11-migration-and-upgrades",
    title: "11. Migration and upgrades",
    summary: "Move to the App Router, from another tool, or to a newer version.",
    items: [
      { id: "app-router-migration", title: "Pages Router to App Router migration", status: "new", practice: "Migrate one page", docs: ["guides/migrating/app-router-migration"] },
      { id: "from-cra-vite", title: "Moving from Create React App or Vite", status: "new", practice: "List what changes", docs: ["guides/migrating/from-create-react-app", "guides/migrating/from-vite"] },
      { id: "upgrading", title: "Upgrading: versions 14, 15, 16 and codemods", status: "partial", practice: "Run a codemod on a sample app", docs: ["getting-started/upgrading", "guides/upgrading/version-16", "guides/upgrading/codemods"], course: "/next-js/concepts/config-version-differences" },
    ],
  },
  {
    slug: "m12-advanced-optional",
    title: "12. Advanced, optional",
    summary: "Topics for platform builders, AI tooling and the legacy Pages Router.",
    items: [
      { id: "adapters", title: "Adapters (for platform builders)", status: "new", practice: "Read the adapter API", docs: ["api-reference/adapters"] },
      { id: "ai-mcp", title: "AI agents and the MCP server", status: "new", practice: "Connect an agent to a dev server", docs: ["guides/ai-agents", "guides/mcp"] },
      { id: "pages-router", title: "Pages Router (legacy): getStaticProps, getServerSideProps, _app", status: "new", practice: "Read one legacy page", docs: ["https://nextjs.org/docs/pages"] },
    ],
  },
];

const BADGE: Record<Status, { label: string; tone: "success" | "warning" | "muted" }> = {
  covered: { label: "In the course", tone: "success" },
  partial: { label: "Partly in the course", tone: "warning" },
  new: { label: "New", tone: "muted" },
};

/** "api-reference/functions/use-router" -> "use router"; a full URL works the same way. */
const docLabel = (path: string) => path.replace(/\/$/, "").split("/").pop()!.replace(/[-_]/g, " ");
const docUrl = (path: string) => (path.startsWith("http") ? path : DOCS + path);

const itemMeta = (l: Lesson) => ({
  id: l.id,
  label: l.title,
  note: `Practice: ${l.practice}`,
  badge: BADGE[l.status],
  docs: l.docs.map((d, i, all) => {
    const label = docLabel(d);
    // Two pages with the same name (for example a guide and a reference): say which is which.
    const same = all.filter((x) => docLabel(x) === label).length > 1;
    return { label: same ? `${docLabel(d.split("/").slice(0, -1).join("/"))}: ${label}` : label, url: docUrl(d) };
  }),
  ...(l.course && { href: l.course }),
});

const count = (items: Lesson[], s: Status) => items.filter((i) => i.status === s).length;
const all = MODULES.flatMap((m) => m.items);
const LEGEND = "**In the course** means PrepHub already has a lesson on it; **Partly** means it is touched on; **New** means it is not written yet.";

/** Side panel headings: the first six modules are about building apps, the rest about configuring, testing and shipping. */
const phase = (i: number) => (i < 6 ? "Build apps (modules 1 to 6)" : "Configure, test and ship (modules 7 to 12)");

const moduleEntry = (m: Module, i: number): EntryDef => ({
  slug: `learning-${m.slug}`,
  title: m.title.replace(/^\d+\.\s*/, `Module ${m.title.split(".")[0]}: `),
  summary: m.summary,
  tags: ["Learning path", "Study plan"],
  body: md(`${m.summary}

**${m.items.length} lessons:** ${count(m.items, "covered")} in the course, ${count(m.items, "partial")} partly, ${count(m.items, "new")} new. ${LEGEND}

Each lesson has a **practical exercise** and links to the **official Next.js docs**. Tick a lesson when you have finished it; your progress is saved in this browser.`),
  meta: { group: phase(i), readingMinutes: 2, checklist: m.items.map(itemMeta) },
});

const overview: EntryDef = {
  slug: "learning-start-here",
  title: "Start here: the Next.js learning path, from the official docs",
  summary: `${all.length} lessons in ${MODULES.length} modules, built from the documentation that ships with Next.js, each with a practical exercise and official links.`,
  tags: ["Learning path", "Study plan"],
  body: md(`This path lists **every important topic in the official Next.js documentation**, grouped into ${MODULES.length} modules and ordered so each one builds on the last. It was built from the docs shipped inside Next.js itself (§node_modules/next/dist/docs§), so it follows the version this project runs.

**How it differs from the Study Roadmap.** The Study Roadmap is a shorter checklist of the topics this course already teaches. This learning path is the **complete** map of the documentation: ${count(all, "covered")} lessons are already in the course, ${count(all, "partial")} partly, and ${count(all, "new")} are new.

**How to use it**
1. Work one lesson at a time, in order. Skip what you already know.
2. Do the **practical exercise** on each lesson, and read the **official docs** links.
3. **Tick the checkbox** when you finish. The bar at the top shows your overall progress.
4. Your ticks are saved **in this browser only** (there are no learner accounts).

${LEGEND}

**The modules**
| Module | Lessons | In the course | New |
|---|---|---|---|
${MODULES.map((m) => `| ${m.title} | ${m.items.length} | ${count(m.items, "covered")} + ${count(m.items, "partial")} partly | ${count(m.items, "new")} |`).join("\n")}

The docs also contain the legacy **Pages Router** (about 160 pages); it is a single optional lesson at the end, because this project uses the App Router.`),
  meta: {
    group: "Start here",
    readingMinutes: 3,
    checklistGroups: MODULES.map((m) => ({ title: m.title, items: m.items.map(itemMeta) })),
  },
};

/** The learning-path section of the Next.js topic. */
export const nextLearningPath: CategoryDef[] = [
  {
    slug: "next-js",
    name: "Next.js",
    description: "",
    sections: [
      {
        slug: "learning-path",
        name: "Learning Path",
        kind: "CONCEPT",
        description: "Every important topic from the official Next.js documentation, in learning order, with exercises, official links and a checkbox on each lesson.",
        entries: [overview, ...MODULES.map(moduleEntry)],
      },
    ],
  },
];

# Next.js curriculum, built from the docs in node_modules

Source: `apps/web/node_modules/next/dist/docs/` (Next.js 16.3.8): 283 App Router pages, 73 `next.config` option pages, 5 architecture pages, 164 Pages Router pages.
Docs paths below are relative to `docs/01-app/` unless they start with `docs/`.

This list is also on the site as the Next.js **Learning Path** section (checkboxes, badges and official links).

**How we use it:** one lesson at a time. When you finish a lesson, say **next**, and we move to the following one. Each lesson: a short explanation, a practical exercise, then interview questions.

Status in the PrepHub course: ✅ covered, 🟡 partly covered, ⬜ not yet.

**Totals:** 93 lessons: 29 ✅, 17 🟡, 47 ⬜.

Your progress: change `[ ]` to `[x]` as you finish each lesson.

## 1. Foundations and routing
Docs: 01-getting-started, 03-api-reference/03-file-conventions

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 1 | Install a project: create-next-app, the CLI and its flags | ✅ | Scaffold an app, read every generated file | `01-getting-started/01-installation, 03-api-reference/06-cli` |
| [ ] | 2 | Project structure: src folder, public folder, special files | ✅ | Move the app into src/, serve a file from public/ | `01-getting-started/02-project-structure, 03-file-conventions/src-folder, public-folder` |
| [ ] | 3 | Pages and layouts: nesting and children | ✅ | Build a three-level layout tree | `01-getting-started/03-layouts-and-pages, 03-file-conventions/layout, page` |
| [ ] | 4 | Templates: how template differs from layout | ⬜ | A counter that resets on every navigation | `03-file-conventions/template` |
| [ ] | 5 | Dynamic routes: [slug], [...catchAll], [[...optional]] | 🟡 | A /docs/[...slug] page | `03-file-conventions/dynamic-routes` |
| [ ] | 6 | Route groups and private folders | ✅ | Two layouts for two areas without changing URLs | `03-file-conventions/route-groups` |
| [ ] | 7 | Linking and navigating: Link, prefetching, client transitions | ✅ | Labs 1 and 6: layout state, prefetch requests | `01-getting-started/04-linking-and-navigating, 03-api-reference/02-components/link` |
| [ ] | 8 | Navigation hooks: useRouter, usePathname, useSearchParams, useParams, useSelectedLayoutSegment, useLinkStatus | 🟡 | An active menu link and a pending spinner | `03-api-reference/04-functions/use-router, use-pathname, use-search-params, use-params, use-selected-layout-segment(s), use-link-status` |
| [ ] | 9 | Redirects and errors in code: redirect, permanentRedirect, notFound, forbidden, unauthorized | ⬜ | Guard a page and show the right status page | `04-functions/redirect, permanentRedirect, not-found, forbidden, unauthorized, unstable_rethrow` |
| [ ] | 10 | Special files: loading, error, global-error, not-found | ✅ | Break a page on purpose and watch each boundary | `03-file-conventions/loading, error, not-found; 01-getting-started/10-error-handling` |
| [ ] | 11 | Parallel routes and default.js | ⬜ | A dashboard with two independent slots | `03-file-conventions/parallel-routes, default` |
| [ ] | 12 | Intercepting routes: a modal over a list | ⬜ | Open an item as a modal, or as a full page on reload | `03-file-conventions/intercepting-routes` |

## 2. Rendering model
Docs: 01-getting-started/05, 02-guides (rendering)

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 13 | Server and Client Components: what runs where | ✅ | Lab 2: server list vs client list in the HTML | `01-getting-started/05-server-and-client-components, 01-directives/use-client` |
| [ ] | 14 | Server and client boundary patterns: children, providers, third-party libraries | ⬜ | Wrap a client-only library without making the page client | `02-guides/server-and-client-boundary, third-party-libraries` |
| [ ] | 15 | Server rendering, client rendering and hydration | ✅ | Disable JavaScript and see the pre-hydration page | `04-glossary, 05-server-and-client-components` |
| [ ] | 16 | Preventing a flash before hydration (theme example) | ⬜ | Make a dark-mode toggle that never flashes | `02-guides/preventing-flash-before-hydration` |
| [ ] | 17 | Static and dynamic rendering: SSG, SSR, ISR | ✅ | Labs 3 and 10: frozen vs per-request times | `02-guides/rendering-philosophy, 01-getting-started/08-caching` |
| [ ] | 18 | Streaming and Suspense | ✅ | Lab 5: three boundaries arriving one by one | `02-guides/streaming` |
| [ ] | 19 | Partial prerendering and the static shell | ✅ | Lab 3: read the build report symbols | `04-glossary, 02-guides/ppr-platform-guide` |
| [ ] | 20 | Lazy loading: next/dynamic and ssr: false | ⬜ | Load a heavy chart only when needed | `02-guides/lazy-loading` |
| [ ] | 21 | Preserving UI state between navigations | ⬜ | Keep a form's text when leaving and returning | `02-guides/preserving-ui-state` |
| [ ] | 22 | View transitions | ⬜ | Animate between two pages | `02-guides/view-transitions` |
| [ ] | 23 | Interactive apps and single-page patterns | ⬜ | A client-heavy tool inside Next.js | `02-guides/interactive-apps, single-page-applications` |

## 3. Data fetching and caching
Docs: 01-getting-started/06-09, 02-guides (caching)

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 24 | Fetching data in Server Components | ✅ | Fetch with async/await and handle loading and errors | `01-getting-started/06-fetching-data` |
| [ ] | 25 | Client-side data fetching: SWR and TanStack Query | 🟡 | Add a polling widget with TanStack Query | `02-guides/client-side-data-fetching` |
| [ ] | 26 | Request-time APIs: cookies, headers, searchParams | ✅ | A page that reads a cookie and a query string | `04-functions/cookies, headers` |
| [ ] | 27 | connection() and after() | ⬜ | Log a request after the response is sent | `04-functions/connection, after` |
| [ ] | 28 | Draft mode | ⬜ | Preview unpublished content | `04-functions/draft-mode, 02-guides/draft-mode` |
| [ ] | 29 | The caching layers before Next.js 16 | ✅ | Classic lab: ISR and unstable_cache | `02-guides/caching-without-cache-components` |
| [ ] | 30 | fetch options, unstable_cache and unstable_noStore | 🟡 | Cache one call, skip another | `04-functions/fetch, unstable_cache, unstable_noStore` |
| [ ] | 31 | Revalidation: revalidatePath, revalidateTag, updateTag, refresh | ✅ | Purge a page after an edit | `01-getting-started/09-revalidating, 04-functions/revalidatePath, revalidateTag, updateTag, refresh` |
| [ ] | 32 | How revalidation works under the hood | ⬜ | Trace one revalidation in logs and headers | `02-guides/how-revalidation-works` |
| [ ] | 33 | Cache Components: use cache, cacheLife, cacheTag | ✅ | Turn the flag on and fix each build error | `01-directives/use-cache, 04-functions/cacheLife, cacheTag` |
| [ ] | 34 | use cache: private and remote, and cacheHandlers | ⬜ | Cache per-user data safely | `01-directives/use-cache-private, use-cache-remote` |
| [ ] | 35 | Migrating to Cache Components | 🟡 | Convert one route step by step | `02-guides/migrating-to-cache-components` |
| [ ] | 36 | ISR with and without Cache Components | 🟡 | Pre-build a subset of pages | `02-guides/incremental-static-regeneration, incremental-static-regeneration-cache-components` |
| [ ] | 37 | CDN caching and CI build caching | ⬜ | Read the Cache-Control headers of each route type | `02-guides/cdn-caching, ci-build-caching` |
| [ ] | 38 | Data security: the data access layer, server-only, tainting | ⬜ | Stop a secret from reaching the browser | `02-guides/data-security` |

## 4. Mutations and APIs
Docs: 01-getting-started/07, 15, 16; 02-guides

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 39 | Server Actions: forms and mutations | ✅ | Create a record with a form | `01-getting-started/07-mutating-data, 01-directives/use-server` |
| [ ] | 40 | Forms in depth: validation, pending state, optimistic updates | ⬜ | A form with errors and a spinner | `02-guides/forms` |
| [ ] | 41 | The Form component | ⬜ | A search form that navigates without JavaScript | `03-api-reference/02-components/form` |
| [ ] | 42 | Server Actions security | 🟡 | Check the caller inside the action | `02-guides/server-actions` |
| [ ] | 43 | Route Handlers | ✅ | A JSON endpoint and a webhook | `01-getting-started/15-route-handlers, 03-file-conventions/route` |
| [ ] | 44 | NextRequest, NextResponse and userAgent | ⬜ | Read headers and set cookies in a handler | `04-functions/next-request, next-response, userAgent` |
| [ ] | 45 | Backend for Frontend pattern | ⬜ | Put one API facade in front of two services | `02-guides/backend-for-frontend` |
| [ ] | 46 | Proxy (formerly middleware) | ✅ | Redirect by cookie, set a header | `01-getting-started/16-proxy, 03-file-conventions/proxy, middleware` |
| [ ] | 47 | Redirecting: every way to do it | 🟡 | Compare config, proxy, handler and in-code redirects | `02-guides/redirecting` |

## 5. Styling, assets and SEO
Docs: 01-getting-started/11-14; 02-guides

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 48 | CSS: modules, global CSS, Tailwind | ✅ | Style one component three ways | `01-getting-started/11-css` |
| [ ] | 49 | Sass and CSS-in-JS | ⬜ | Use Sass, then a CSS-in-JS library safely | `02-guides/sass, css-in-js, tailwind-v3-css` |
| [ ] | 50 | Images: the Image component | ✅ | Fix layout shift with width and height | `01-getting-started/12-images, 02-components/image` |
| [ ] | 51 | Fonts: next/font | ✅ | Self-host a Google font | `01-getting-started/13-fonts, 02-components/font` |
| [ ] | 52 | Scripts and videos | ⬜ | Add an analytics script without blocking | `02-components/script, 02-guides/scripts, videos` |
| [ ] | 53 | Metadata: static, generateMetadata, viewport | ✅ | Titles and descriptions per page | `01-getting-started/14-metadata-and-og-images, 04-functions/generate-metadata, generate-viewport` |
| [ ] | 54 | Open Graph images and ImageResponse | ⬜ | Generate a social card per entry | `03-file-conventions/01-metadata/opengraph-image, 04-functions/image-response, generate-image-metadata` |
| [ ] | 55 | Sitemaps, robots, manifest and app icons | 🟡 | Generate a sitemap from the API | `03-file-conventions/01-metadata/sitemap, robots, manifest, app-icons, 04-functions/generate-sitemaps` |
| [ ] | 56 | JSON-LD structured data | 🟡 | Add Article markup (PrepHub entries have it) | `02-guides/json-ld` |
| [ ] | 57 | MDX | ⬜ | Write a page in Markdown with a React component | `02-guides/mdx, 03-file-conventions/mdx-components` |
| [ ] | 58 | Analytics and Web Vitals | ⬜ | Report Core Web Vitals | `02-guides/analytics, 04-functions/use-report-web-vitals` |

## 6. Authentication, authorization and security
Docs: 02-guides, 04-functions

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 59 | Authentication: sessions, cookies and the data access layer | ✅ | Protect a route with a session cookie | `02-guides/authentication` |
| [ ] | 60 | Authentication with Cache Components | ⬜ | Read a session without making every page dynamic | `02-guides/authentication-with-cache-components` |
| [ ] | 61 | Authorization pages: forbidden() and unauthorized() | ⬜ | Show 403 and 401 pages from code | `04-functions/forbidden, unauthorized, 05-config authInterrupts` |
| [ ] | 62 | Content Security Policy | ⬜ | Add a nonce-based CSP in the proxy | `02-guides/content-security-policy` |
| [ ] | 63 | Environment variables | ✅ | Server-only vs NEXT_PUBLIC_ values | `02-guides/environment-variables` |
| [ ] | 64 | Security headers | ✅ | Add headers in next.config | `05-config/01-next-config-js/headers` |

## 7. Internationalization and multi-site
Docs: 02-guides

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 65 | Internationalization: locale routing | ⬜ | Serve /en and /fr from one app | `02-guides/internationalization` |
| [ ] | 66 | Multi-tenant apps | ⬜ | Serve two customers from one codebase | `02-guides/multi-tenant` |
| [ ] | 67 | Multi-zones | ⬜ | Two Next.js apps under one domain | `02-guides/multi-zones` |

## 8. Configuration and tooling
Docs: 05-config, 06-cli, 08-turbopack

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 68 | next.config: the file, redirects, rewrites, headers | ✅ | Redirect vs rewrite experiment | `05-config/01-next-config-js (73 option pages)` |
| [ ] | 69 | next.config: output, images, environment, build ids | ✅ | Standalone output and image patterns | `05-config/01-next-config-js/output, images, env, generateBuildId` |
| [ ] | 70 | next.config: every option, in simple words | ✅ | Use the which-option-for-which-problem table | `05-config/01-next-config-js` |
| [ ] | 71 | TypeScript config, typed routes and ESLint config | 🟡 | Turn on typedRoutes; fix the ESLint setup | `05-config/02-typescript, 03-eslint` |
| [ ] | 72 | Route segment config: runtime, maxDuration, preferredRegion, prefetch, instant | 🟡 | Set a timeout and region for one route | `03-file-conventions/02-route-segment-config` |
| [ ] | 73 | The next CLI: dev, build, start, info and telemetry | ⬜ | Read the build report, run next info | `03-api-reference/06-cli/next` |
| [ ] | 74 | Turbopack | 🟡 | Switch bundlers and compare build times | `03-api-reference/08-turbopack` |
| [ ] | 75 | Edge runtime | ⬜ | Run one route on the edge and see what is missing | `03-api-reference/07-edge` |
| [ ] | 76 | Instrumentation and OpenTelemetry | ⬜ | Trace one request | `03-file-conventions/instrumentation, instrumentation-client, 02-guides/instrumentation, open-telemetry` |

## 9. Architecture and quality
Docs: 03-architecture, 02-guides (testing)

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 77 | Fast Refresh, the compiler and supported browsers | ⬜ | See state survive an edit | `docs/03-architecture/fast-refresh, nextjs-compiler, supported-browsers` |
| [ ] | 78 | Accessibility in Next.js | ⬜ | Check route announcements with a screen reader | `docs/03-architecture/accessibility` |
| [ ] | 79 | Testing: Jest and Vitest | 🟡 | Unit-test a component and a handler | `02-guides/testing/jest, vitest` |
| [ ] | 80 | Testing: Playwright and Cypress | ⬜ | An end-to-end test of the login flow | `02-guides/testing/playwright, cypress` |
| [ ] | 81 | Debugging and local development | ⬜ | Attach a debugger to server code | `02-guides/debugging, local-development` |
| [ ] | 82 | Package bundling and memory usage | ⬜ | Analyse the bundle and trim it | `02-guides/package-bundling, memory-usage` |

## 10. Production and operations
Docs: 01-getting-started/17, 02-guides

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 83 | Production checklist | ⬜ | Walk the list on PrepHub | `02-guides/production-checklist` |
| [ ] | 84 | Building and deploying | 🟡 | Build, start, and read the route table | `01-getting-started/17-deploying, 02-guides/building, deploying-to-platforms` |
| [ ] | 85 | Self-hosting and custom servers | ⬜ | Run behind a reverse proxy with standalone output | `02-guides/self-hosting, custom-server` |
| [ ] | 86 | Static exports and public static pages | 🟡 | Export a static site | `02-guides/static-exports, public-static-pages` |
| [ ] | 87 | Progressive web apps and offline support | ⬜ | Make a page work offline | `02-guides/progressive-web-apps, offline-support, 04-functions/use-offline` |

## 11. Migration and upgrades
Docs: 01-getting-started/18, 02-guides/migrating, upgrading

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 88 | Pages Router to App Router migration | ⬜ | Migrate one page | `02-guides/migrating/app-router-migration` |
| [ ] | 89 | Moving from Create React App or Vite | ⬜ | List what changes | `02-guides/migrating/from-create-react-app, from-vite` |
| [ ] | 90 | Upgrading: versions 14, 15, 16 and codemods | 🟡 | Run a codemod on a sample app | `02-guides/upgrading/version-14, 15, 16, codemods` |

## 12. Advanced, optional
Docs: 07-adapters, 02-guides, 02-pages

| Done | # | Lesson | In course | Practice | Docs |
|---|---|---|---|---|---|
| [ ] | 91 | Adapters (for platform builders) | ⬜ | Read the adapter API | `03-api-reference/07-adapters` |
| [ ] | 92 | AI agents and the MCP server | ⬜ | Connect an agent to a dev server | `02-guides/ai-agents, mcp` |
| [ ] | 93 | Pages Router (legacy): getStaticProps, getServerSideProps, _app | ⬜ | Read one legacy page | `docs/02-pages (164 pages)` |

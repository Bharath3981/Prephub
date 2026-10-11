---
name: prephub-web
description: Conventions for the PrepHub Next.js web app (apps/web): server vs client components, API access, caching and revalidation, auth, forms, admin screens. Use whenever creating or changing anything in apps/web.
---

# PrepHub web conventions

`apps/web` is an independent Next.js 15 (App Router) + TypeScript + Tailwind 4 app. It shares no code
with the API; response types are copied into `src/lib/api/types.ts` and `src/lib/admin/types.ts`.

## Where code runs
- **Public pages are Server Components.** They call `serverFetch` / `serverFetchOrNull`
  (`src/lib/api/server.ts`, marked `server-only`) with `tags: ["content"]` and a revalidate time.
  Use `notFound()` for a missing thing; never put `loading.tsx` on public routes (streaming sends
  status 200 before `notFound()` can make it 404).
- **Admin pages are client components** (`"use client"`) using TanStack Query + `apiFetch`
  (`src/lib/api/client.ts`). Never call the API with a hard-coded host; always use `/api/...`
  (the proxy in `next.config.ts`).
- Keep `"use client"` low in the tree; wrap the page in `RequirePermission` for admin screens.

## Mutations and caches
- Use `useAdminMutation` (`src/lib/admin/hooks.ts`): it invalidates the listed query keys, calls the
  `revalidatePublicSite` Server Action when `revalidatePublic: true` (anything readers see), and toasts.
- Query keys: `["categories"]`, `["sections", categoryId]`, `["entries", sectionId, ...]`,
  `["entry", id]`, `["tags-admin", ...]`, `["users", ...]`, `["roles"]`, `["settings"]`, `["audit", ...]`.
- Server Actions are public endpoints: always verify the caller inside them.

## Auth
- Cookies are httpOnly and set by the API; the browser never sees tokens. `middleware.ts` only checks the
  access cookie exists. The login page renews the session silently (`SessionGate`).
- `apiFetch` retries once after a refresh; the refresh is shared (single-flight) because the API treats a
  reused refresh token as theft. Do not add another refresh call.
- Validate `?next=` with `safeNext` before redirecting.

## Tables and icons
- Row actions are **icon buttons** (`components/ui/icon-button.tsx` + `icons.tsx`) with a required `label` (tooltip and accessible name). Page-level actions ("New tag") stay text buttons.
- Every table uses `useTableSort` (`lib/admin/sort.ts`) and `SortTh` (`components/admin/bits.tsx`). Call the hook before any early return.

## Per-user content on public pages
- Public pages stay cached for everyone. To show something only to signed-in staff (the edit icon), use a **server component** that reads `cookies()` inside `<Suspense>`; this makes that route render per request, so do it sparingly. Skip the API call when there is no `access_token` cookie. The API decides permissions, never the component.

## Forms and UI
- react-hook-form + zod (`zodResolver`); map API 422s onto fields with `applyApiError`.
- Reuse `components/ui` (Button, Input, Field, Modal/ConfirmDialog, Alert, Toast, Badge, Card) and the
  design tokens in `globals.css` (bg-surface, text-muted, border-border, ...). No hard-coded colours.
- Only `dangerouslySetInnerHTML` for API-sanitized HTML (`bodyHtml`, search `snippet`, Markdown preview).

## Adding an admin screen
1. Type the responses in `src/lib/admin/types.ts`. 2. Page component in `src/components/admin/...`,
wrapped in `RequirePermission`. 3. `app/admin/<name>/page.tsx` that renders it. 4. Add it to `NAV` in
`src/lib/admin/nav.ts` with its permission. 5. After adding a route folder, restart `next dev`
(the route table can be stale).

## Reading pages and the section side panel
The side panel of a section (list of entries under their group headings) lives in the SECTION LAYOUT
(`app/(public)/[category]/[section]/layout.tsx`), not in the pages, so it stays mounted while a visitor moves between entries
(no flash, scroll kept). The current entry is highlighted by the client component `components/public/section-nav.tsx` with
`useSelectedLayoutSegment()`. The entry page and the section list page do NOT use a page-level `<Suspense fallback>`: they may
block (`export const instant = false` on the layout) so the old page stays until the next one is ready. Never put shared chrome
inside a page that has a page-level fallback.

## Study checklists (entry `meta`)
An entry can carry a checklist the visitor ticks off: `meta.checklist = [{ id, label, href?, note?, badge?, docs? }]` (one list) or
`meta.checklistGroups = [{ title, items }]` (several); `note` is a line under the label, `badge` a status pill ({label, tone: success|warning|muted}), `docs` links to the official docs (only https://nextjs.org/ is accepted). `lib/checklist.ts` validates it (only same-site `href` paths) and
`components/public/study-checklist.tsx` (client) renders it; ticks live in `localStorage` under
`prephub:checklist:<category>/<section>`, shared by every entry of that section (item `id`s are the keys, never rename
one once published). Used by the Next.js "Study Roadmap" (`next-roadmap.ts`) and "Learning Path" (`next-learning-path.ts`) sections.

## Examples area (`/examples`): runnable demos
Static, code-defined pages (not from the database) under `app/(public)/examples/<technology>/<demo>/`. `src/lib/examples.ts` is the
single list (technologies, demos, numbered steps, which files to show); it drives the hub, the side navigation
(`components/examples/examples-nav.tsx`, client, highlight via `useSelectedLayoutSegments`) and each demo's header
(`demo-header.tsx`). The "Source code" panel (`source-viewer.tsx`) shows the REAL files of a demo, read by
`lib/example-source.ts` (`"use cache"`, read once at build). Rules: the area is `noindex` and not in the sitemap for now;
`examples` is a reserved category slug (API `reserved-slugs.ts`); demos must work with Cache Components ON (flag-off or
deliberately breaking demos stay in `labs/`); keep demo state in memory only and never write data. Code the visitor types is never run inside this app: the live code playground is a separate app (`apps/playground`, see docs/PROGRESS.md) and this site only links to it (`/playground` redirect).
Add a demo: a folder with its pages, an entry in `lib/examples.ts`, done. Technologies live today: Next.js (layout vs template, nested templates, parallel routes, hydration mismatch, Server/Client children) and React (autocomplete, infinite scroll); Node.js is still "soon". Demos that explain a question are linked from it with a "Try it live" line, and the registry's `lesson` points back to the question.

## Check before finishing
`yarn typecheck && yarn lint && yarn build`, then look at the page in the browser.

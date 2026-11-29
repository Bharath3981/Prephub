# PrepHub admin test plan (Jest + React Testing Library)

Status: **step 1 done** (web setup, helpers, first tests; run `yarn web:test`). Progress is in [PROGRESS.md](PROGRESS.md).

## 1. Goal and scope

Test every admin function: the admin screens, sign-in screens and the Management API behind them.
Public reading pages, `/examples` and the other apps are out of scope.

"Everything" means every admin **action** is covered by three kinds of test, not 100% of lines:

1. It works (right request sent, list refreshed, message shown).
2. It fails well (client validation, API 422 / 409 / 500 shown to the user).
3. It is protected (hidden without the permission in the UI, refused by the API).

## 2. Two layers

| Layer | Tools | Proves | Fakes |
|---|---|---|---|
| Web (`apps/web`) | Jest, React Testing Library, user-event, jest-dom | What an admin sees and does | The network (`fetch`), the router, the Server Action |
| API (`apps/api`) | Jest, Supertest, a real Postgres test database | The rules: permissions, validation, safety rules, audit | Google and email only |

The web layer only **hides** buttons. The API **enforces** the rules, so React Testing Library alone
cannot show that only an admin can create, edit or delete. That needs the API layer.

Not covered by either: `async` Server Components (Jest does not support them, per the Next.js Jest guide)
and real browser behaviour across both apps. A few Playwright tests could cover that later.

## 3. Setup

### Web

Dev packages (pin exact versions): `jest`, `jest-environment-jsdom`, `jest-fixed-jsdom`, `@types/jest`,
`ts-node`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`,
`@testing-library/jest-dom`.

| File | Purpose |
|---|---|
| `jest.config.ts` | `next/jest`, the `@/` path alias, `jest-fixed-jsdom` (jsdom with `fetch` and `Response`) |
| `jest.setup.ts` | jest-dom matchers; stubs jsdom lacks: `<dialog>` `showModal`/`close` (our `Modal`), `ResizeObserver`, `scrollIntoView`, pointer capture (Radix Select) |
| `src/test/render.tsx` | `renderWithApp(ui, { permissions })`: fresh `QueryClient` (no retries), toasts, signed-in user |
| `src/test/fake-api.ts` | `fakeApi({ "GET /api/...": reply })`: records calls; an unexpected request fails the test |
| `src/test/factories.ts` | `makeCategory()`, `makeUser()`, `makeRole()` and so on |

Test files sit next to the code: `categories-page.test.tsx`. Scripts: `test`, `test:watch`, `test:coverage`.

A small hand-written fake `fetch` is enough here. Mock Service Worker is the common alternative; adopt it
if the helper grows.

### API

Dev packages: `jest`, `@swc/core`, `@swc/jest`, `@types/jest`, `supertest`, `@types/supertest`.

- `jest.config.cjs`: node environment, SWC transform, a mapper that lets `./x.js` imports find `x.ts`,
  one worker (the tests share a database).
- Separate database `prephub_test`; migrations and the essential seed run once before the tests.
- Safety guard: refuse to run unless the database name ends in `_test`, so dev data cannot be wiped.
- Tests call `createApp()` through Supertest; helpers sign in as a user with a chosen set of permissions.

## 4. Test cases: web

### Foundations
- Schemas: category (published needs a non-draft visibility), section, entry (slug, limits, reading time).
- `moveId`, `slugify`, `safeNext`, `useTableSort` (asc, desc, off; empty values last), `applyApiError`.
- `apiFetch`: JSON body, error mapping, network error, one silent refresh then retry, **one shared refresh**
  for parallel 401s, no refresh on login/logout/reset.
- `useAdminMutation`: refreshes lists, purges the public site, toast on success and failure.
- `AuthProvider`, `RequirePermission`, admin shell (menu filtered by permission, "No access" screen, log out).
- `Modal`, `ConfirmDialog`, `Select`, `TagsInput`, toast.

### Screens

| Screen | Cases (plus loading, empty and error states) |
|---|---|
| Login, forgot, reset | Validation; wrong password message; redirect to safe `next`; Google button only when enabled; Google error messages; reset link shown with copy button; password mismatch; bad token |
| Dashboard | Welcome text, role, only permitted shortcuts |
| Categories | Create and edit in the modal; slug from name; delete after confirm; move up/down (disabled at ends and while sorted); sorting; buttons per permission |
| Sections | As categories, plus kind locked once entries exist |
| Entries list | Paging, status filter, publish/unpublish, reorder only on the full unfiltered list, delete |
| Entry editor | Fields per kind; create draft; save disabled until changed; publish disabled with unsaved changes; delete; Markdown preview (waits before calling); tags |
| Tags | Search, usage filter, create, rename, merge (target required), delete with entry count warning, remove unused |
| Users | Search, filter, paging; invite shows link; change role; disable/enable; log out everywhere; send reset link; actions on yourself disabled; `user.view` is read only |
| Roles | Create (name format), edit permissions, locked and not-grantable checkboxes, delete, read only without `role.manage` |
| Settings | Load, edit, save, validation, read only without `settings.manage` |
| Audit log | Filters, load more, expand details |
| Jobs | Counts, failed jobs, refresh every 5 s (fake timers) |
| My account | Sessions list, end a session, change password and its errors |
| `revalidatePublicSite`, `proxy.ts` | Node environment: view-only users refused; signed-out visitors redirected |

## 5. Test cases: API

1. **Permission matrix** over all management endpoints (48 today): signed out gives 401, missing permission
   403, correct permission passes. A guard test fails when a documented endpoint is missing from the table.
2. **Content:** create, read, update, delete, reorder, publish; 422 validation; 409 duplicate slug; cascade
   delete; drafts never visible in the Delivery API.
3. **Tags:** create, rename, merge, delete, prune.
4. **Users and roles safety rules:** cannot grant permissions you do not hold; cannot act on yourself or a
   more powerful user; built-in roles only gain permissions; `MEMBER` cannot gain any; assigned roles cannot be
   deleted; the last user manager cannot be removed, including two requests at once.
5. **Settings, audit, jobs:** validation; filters and cursor; every change writes an audit row without secrets;
   a rolled-back change writes none.
6. **Auth:** login, lockout, refresh rotation and reuse detection, logout, sessions, password reset and change,
   Google login (fake Google).

## 6. Build order

| Step | Work | Done when |
|---|---|---|
| 1 | Web setup, helpers, first tests (`safeNext`, `RequirePermission`) | `yarn test` passes |
| 2 | Foundations | Section 4 foundations pass |
| 3 | Content screens | Categories, sections, entries, editor |
| 4 | Tags, users, roles | |
| 5 | Settings, audit, jobs, account, sign-in screens | |
| 6 | API setup and permission matrix | All endpoints in the matrix |
| 7 | API behaviour, safety rules, auth | Section 5 passes |
| 8 | Coverage threshold and CI | Both deploy workflows run tests first and stop on failure |

Coverage target for admin code: 85% lines and branches, set in step 8 from the real numbers.
If a test finds a bug, report it and agree the fix; do not bend the test to match.
Each step ends with interview questions (`docs/interview-questions.md`) and a `docs/PROGRESS.md` update.

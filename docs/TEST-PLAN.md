# PrepHub admin tests (Jest + React Testing Library)

Status: **all 8 steps are done.** 394 web tests and 315 API tests pass. The 5 bugs they found are fixed (section 5).

```bash
yarn web:test
```

```bash
yarn api:test
```

Coverage (and the CI check): `yarn --cwd apps/web test:coverage` and `yarn --cwd apps/api test:coverage`.

## 1. Goal and scope

Every admin function: the admin screens, sign-in screens and the API behind them. Public reading pages,
`/examples` and the other apps are out of scope.

Each admin **action** is tested three ways:

1. It works (right request sent, list refreshed, message shown).
2. It fails well (client validation, API 422 / 409 / 500 shown to the user).
3. It is protected (hidden without the permission in the UI, refused by the API).

## 2. Two layers

| Layer | Tools | Proves | Fakes |
|---|---|---|---|
| Web (`apps/web`) | Jest, React Testing Library, user-event, jest-dom | What an admin sees and does | The network (`fetch`), the router, the Server Action |
| API (`apps/api`) | Jest, Supertest, a real Postgres test database | The rules: permissions, validation, safety rules, audit | Google and email only |

The web layer only **hides** buttons. The API **enforces** the rules.

Not covered: `async` Server Components such as the login page wrapper (Jest does not support them, per the Next.js
Jest guide), and real browser behaviour across both apps. A few Playwright tests could cover that later.

## 3. How it is set up

### Web

| File | Purpose |
|---|---|
| `jest.config.ts` | `next/jest`, the `@/` alias, `jest-fixed-jsdom` (jsdom with Node's `fetch`), coverage scope and limits |
| `jest.setup.ts` | jest-dom; fake router and Server Action; stand-ins for `<dialog>`, `ResizeObserver` and pointer capture |
| `src/test/render.tsx` | `renderWithApp` (signed-in user with chosen permissions), `renderWithProviders` |
| `src/test/fake-api.ts` | `fakeApi`: records calls; a request without a fake reply fails the test |
| `src/test/factories.ts`, `dom.ts`, `navigation.ts` | Test data, dialog and table helpers, the fake router |

Test files sit next to the code (`categories-page.test.tsx`).

### API

| File | Purpose |
|---|---|
| `jest.config.mjs` | Node environment, SWC transform, maps `./x.js` imports to `x.ts`, one worker, coverage limits |
| `test/global-setup.ts` | Creates and migrates the test database; refuses any database whose name does not end in `_test` |
| `test/env.ts` | Every setting for tests, so nothing comes from your `.env` except the database address |
| `test/helpers.ts` | `resetDatabase`, `createUser`, `signedIn`, `asAdmin`, `auditOf`, `jobsFinished` |

The database is `TEST_DATABASE_URL`, or your `DATABASE_URL` with `_test` added (locally `prephub_test`). The
database user needs permission to create it. Development data is never touched.

## 4. What is covered

| Area | Web | API |
|---|---|---|
| Shared logic | Validation, sorting, `apiFetch` refresh, `safeNext`, hooks, login state | |
| Permissions | Menu, pages and buttons per permission | All 48 management endpoints: 401, 403, allowed; a guard fails if a route is missing from the table |
| Categories, sections, entries | Create, edit, delete, reorder, publish, preview, errors | Same, plus cascade, validation, audit, what readers can see |
| Tags | Search, create, rename, merge, delete, clean up | Same rules and audit |
| Users and roles | Invite, role change, disable, reset link, role editor | Self and higher-user rules, escalation, last manager (including simultaneous requests), built-in and sign-up roles |
| Settings, audit, jobs, account | All screens | Validation, append-only log, cursor paging, no secrets in the log |
| Sign-in | Login, forgot, reset, session gate, proxy, Server Action | Login, lockout, refresh and reuse, sessions, passwords, Google login (fake Google) |

Coverage when written: web 100% lines and 95% branches of admin and sign-in code; API 98% lines and 90% branches
(without the public reading API and the teaching example). `test:coverage` fails below web 95/90 and API 95/85
(lines/branches).

## 5. Bugs the tests found (fixed)

| # | Bug | Fix | Test |
|---|---|---|---|
| 1 | Saving a study-roadmap entry in the admin editor deleted its checklist (the API replaced the whole `meta`) | An update replaces only the fields the entry's kind owns and keeps the rest (`service.entry.ts`) | `apps/api/test/content.test.ts` |
| 2 | Editing a role could remove the last user manager | Role updates that drop `user.manage` take the same lock and check as user changes (`repo.role.ts`) | `apps/api/test/users.test.ts` |
| 3 | New entry whose section fails to load: endless spinner | Error with "Try again" | `entry-editor.test.tsx` |
| 4 | My account: sessions fail to load, empty card | Error with "Try again" | `account-page.test.tsx` |
| 5 | Audit log: details fail to load, empty row | Error with "Try again" | `audit-page.test.tsx` |

A deployed site has these fixes only after the API and the web app are deployed again. A checklist that was already
deleted does not come back by itself; load that content again.

When a test finds a new bug that is not fixed at once, write it for the correct behaviour, mark it `it.failing` and
list it here.

Noticed while reading the code, with no test: the tag merge list and the tag picker show only the first 100 tags;
a refused settings save shows a general message without the field's reason; "Reset to default" discards other
unsaved settings changes.

## 6. CI

`.github/workflows/test-web.yml` and `test-api.yml` run the type check and `test:coverage` on pull requests, and both
deploy workflows call them first, so a failure stops the deployment.

## 7. When you change admin code

Add or update the test in the same change. A new management route also needs a line in the table in
`apps/api/test/permissions.test.ts`.

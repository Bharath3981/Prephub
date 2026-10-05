# API catalogue (planned)

Swagger UI: `http://localhost:5001/api-docs` (raw spec: `/api-docs.json`). Only endpoints
that are built appear there; this file is the plan. When an endpoint is built it must be
registered in `apps/api/src/openapi/openapi.<feature>.ts` (see the `prephub-api-module`
skill).

Groups: **Public** (Delivery API, `/api/v1/delivery`), **Auth** (`/api/v1/auth`),
**Admin** (Management API, `/api/v1/management`), **System**.

## System
| Method | Path | Notes |
|---|---|---|
| GET | `/health` | Built |

## Public (Delivery): read-only, published content, no login
| Method | Path | Notes |
|---|---|---|
| GET | `/api/v1/delivery/categories` | Built. Visible categories for the home page and menus |
| GET | `/api/v1/delivery/categories/{category}` | Built. Category with its published sections |
| GET | `/api/v1/delivery/categories/{category}/sections/{section}/entries` | Built. Entries, paginated, filter by tag/difficulty/search |
| GET | `/api/v1/delivery/categories/{category}/sections/{section}/entries/{entry}` | Built. One entry with sanitized `bodyHtml` |
| GET | `/api/v1/delivery/questions` | Built. Every question across categories, with filters |
| GET | `/api/v1/delivery/tags` | Built. Tags that have visible entries, most used first |
| GET | `/api/v1/delivery/tags/{tag}` | Built. Entries with a tag |
| GET | `/api/v1/delivery/search?q=` | Built. Postgres full-text search, ranked, with highlighted snippets |

## Auth
| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/auth/login` | Built. Sets httpOnly access and refresh cookies |
| POST | `/api/v1/auth/refresh` | Built. Rotates the refresh token |
| POST | `/api/v1/auth/logout` | Built. Ends the session |
| GET | `/api/v1/auth/me` | Built. Current user and permissions |
| POST | `/api/v1/auth/forgot-password` | Built. Queues a reset email; same answer for any email |
| POST | `/api/v1/auth/reset-password` | Built. Single-use token; ends all sessions |
| POST | `/api/v1/auth/change-password` | Built. Needs the current password; ends other sessions |
| GET | `/api/v1/auth/sessions` | Built. Active sessions of the current user |
| DELETE | `/api/v1/auth/sessions/{id}` | Built. Revoke a session |

## Admin (Management): login + permission required
| Area | Endpoints (all under `/api/v1/management`) | Permission |
|---|---|---|
| Categories (built) | `GET/POST /categories`, `GET/PATCH/DELETE /categories/{id}`, `POST /categories/reorder` | `admin.access`, `category.*` |
| Sections (built) | `GET/POST /categories/{categoryId}/sections`, `POST /categories/{categoryId}/sections/reorder`, `GET/PATCH/DELETE /sections/{id}` | `admin.access`, `section.*` |
| Entries (built) | `GET/POST /sections/{sectionId}/entries`, `POST /sections/{sectionId}/entries/reorder`, `GET/PATCH/DELETE /entries/{id}`, `POST /entries/{id}/publish`, `POST /entries/{id}/unpublish` | `admin.access`, `entry.*` |
| Markdown preview (built) | `POST /markdown/preview` | `admin.access` |
| Tags (built) | `GET/POST /tags`, `GET/PATCH/DELETE /tags/{id}`, `POST /tags/{id}/merge`, `POST /tags/prune` | `admin.access`, `tag.manage` |
| Imports | `POST /imports`, `GET /imports`, `GET /imports/{id}` | `import.run` |
| Users (built) | `GET/POST /users`, `GET/PATCH /users/{id}`, `POST /users/{id}/disable`, `/enable`, `/revoke-sessions` | `user.manage` |
| Roles (built) | `GET/POST /roles`, `GET/PATCH/DELETE /roles/{id}`, `GET /permissions` | read: `user.manage` or `role.manage`; change: `role.manage` |
| Settings (built) | `GET/PATCH /settings` (plus public `GET /api/v1/delivery/settings`) | `settings.manage` |
| Audit log (built) | `GET /audit-logs` (cursor pagination, filters), `GET /audit-logs/actions`, `GET /audit-logs/{id}` | `audit.view` |
| Jobs (built) | `GET /jobs` (queue health: counters, last error, dead letters) | `jobs.view` |

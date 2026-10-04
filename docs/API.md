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
| GET | `/api/v1/delivery/categories` | Visible categories for the home page and menus |
| GET | `/api/v1/delivery/categories/{category}` | Category with its sections |
| GET | `/api/v1/delivery/categories/{category}/sections/{section}/entries` | Entries, paginated, filter by tag/difficulty |
| GET | `/api/v1/delivery/categories/{category}/sections/{section}/entries/{entry}` | One entry |
| GET | `/api/v1/delivery/questions` | Every question across categories, with filters |
| GET | `/api/v1/delivery/tags` | All tags |
| GET | `/api/v1/delivery/tags/{tag}` | Entries with a tag |
| GET | `/api/v1/delivery/search?q=` | Full-text search |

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
| Entries | `GET/POST /entries`, `GET/PATCH/DELETE /entries/{id}`, `POST /entries/{id}/publish` | `entry.*` |
| Tags | `GET/POST /tags`, `PATCH/DELETE /tags/{id}` | `entry.edit` |
| Imports | `POST /imports`, `GET /imports`, `GET /imports/{id}` | `import.run` |
| Users | `GET/POST /users`, `GET/PATCH /users/{id}`, `POST /users/{id}/disable` | `user.manage` |
| Roles (v2) | `GET/POST /roles`, `PATCH/DELETE /roles/{id}`, `GET /permissions` | `role.manage` |
| Settings | `GET/PATCH /settings` | `settings.manage` |
| Audit log | `GET /audit-logs` | `audit.view` |
| Jobs | `GET /jobs` (queue and worker health) | `jobs.view` |

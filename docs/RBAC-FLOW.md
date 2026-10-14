# RBAC in PrepHub: the complete picture

RBAC = **Role-Based Access Control**. Idea: do not give permissions to people one by one. Give permissions to a **role**, give a
person a **role**, and let every request ask "does this person's role allow this action?".

Authentication answers **who are you** (login, tokens: see `AUTH-FLOW.md`). Authorization (RBAC) answers **what may you do**.

## 1. The whole RBAC flow in one Mermaid diagram

```mermaid
flowchart TD
    subgraph SETUP["A. Setup (rare, admin or developer)"]
        P1["Developer adds a permission key in code<br/>config/permissions.ts"] --> P2["yarn db:seed copies it into the Permission table"]
        P2 --> R1["Admin creates or edits a Role and ticks permissions<br/>(Admin > Roles)"]
        R1 --> U1["Admin invites a user or changes their role<br/>(Admin > Users)"]
    end

    subgraph GUARDS["Guards while changing roles or users"]
        G1{"Do I hold every permission I hand out?"}
        G2{"Is the target stronger than me, or myself?"}
        G3{"Is it the last user manager?"}
    end
    R1 -.checked by.-> G1
    U1 -.checked by.-> G1
    U1 -.checked by.-> G2
    U1 -.checked by.-> G3

    subgraph LOGIN["B. Login (once per session)"]
        L1["User logs in"] --> L2["Session row + cookies<br/>access JWT carries sub, sid, role name"]
    end
    U1 --> L1

    subgraph REQUEST["C. Every API request"]
        Q1["Request with access_token cookie"] --> Q2["protect: verify JWT, then load session,<br/>user, ROLE and PERMISSION KEYS from the database"]
        Q2 --> Q3["expandPermissions:<br/>manage includes the rest, change key includes view"]
        Q3 --> Q4{"authorize(key):<br/>is the key in req.auth.permissions?"}
        Q4 -- no --> Q5["audit auth.forbidden, 403"]
        Q4 -- yes --> Q6["validate, controller, service, repo, 200"]
    end
    L2 --> Q1

    subgraph UI["D. Screens (convenience only)"]
        UI1["/auth/me returns the expanded permissions"] --> UI2["menu, RequirePermission and buttons<br/>show or hide"]
    end
    Q3 -.same list.-> UI1
```

Read it top to bottom: **A** defines who can do what, **B** proves who you are, **C** is what protects the API on every call, **D** only
hides what you cannot use.

## 2. The data model

```mermaid
erDiagram
    USER }o--|| ROLE : "has one"
    ROLE }o--o{ PERMISSION : "bundles (_PermissionToRole)"
    USER ||--o{ SESSION : "logins"
    USER ||--o{ AUDITLOG : "actor of"
    ROLE { string name "ADMIN, EDITOR, VIEWER, custom" bool isSystem "built-in" }
    PERMISSION { string key "entry.edit" string description "" }
```

- `Permission` rows are copied from code by the seed (`prisma/seed-essentials.ts:12-13`).
- `Role.isSystem = true` marks built-in roles (ADMIN, EDITOR, VIEWER): cannot be deleted, can only gain permissions.
- `User.roleId` is one role per user (no multi-role, no per-user exceptions).

## 3. Life of a permission, from idea to enforced

1. **Define** the key in code: `apps/api/src/config/permissions.ts:6-37` (for example `"entry.publish"`).
2. **Enforce** it on a route: `authorize("entry.publish")` (`routes/route.entry.management.ts:34-35`).
3. **Seed**: `yarn db:seed` upserts the key into the `Permission` table (`seed-essentials.ts:12-13`); ADMIN receives every key
   (`permissions.ts:63-` uses `ALL_PERMISSIONS`; `seed-essentials.ts:19-26` connects them).
4. **Put it in roles**: built-in roles list their keys in `SYSTEM_ROLES`; custom roles are ticked in **Admin > Roles**.
5. **Assign** the role to a user: **Admin > Users** (invite with a role, or change role).
6. **Used**: from now on that user's requests pass or fail that route.

There is no screen to create a permission because a permission is only real if code checks it.

## 4. View and manage (how keys relate)

Each module has `<module>.view` and `<module>.manage`; finer keys (`entry.publish`) remain. `expandPermissions`
(`permissions.ts:48`) applies two rules whenever a user is loaded:

1. `<module>.manage` includes every other key of the module.
2. Any change key of a module includes `<module>.view`.

So a role stored as `["admin.access", "category.manage"]` is effectively
`category.view, create, edit, delete, manage` plus `admin.access`.

## 5. One request, step by step

Example: an **EDITOR** calls `DELETE /api/v1/management/entries/:id`.

```mermaid
sequenceDiagram
    autonumber
    participant UI as Browser
    participant P as protect
    participant Z as authorize("entry.delete")
    participant D as PostgreSQL
    UI->>P: DELETE /entries/:id (access_token cookie)
    P->>P: verify JWT (signature, alg, issuer, exp)
    P->>D: session active? user ACTIVE? role + permission keys
    D-->>P: role EDITOR, keys [...]
    P->>P: expandPermissions(keys), req.auth = user + permissions
    P->>Z: next()
    Z->>Z: "entry.delete" in req.auth.permissions ?
    alt missing (EDITOR has no entry.delete)
        Z->>D: audit row auth.forbidden (who, path, missing key)
        Z-->>UI: 403 Forbidden
    else present (ADMIN)
        Z-->>UI: continue: validate, controller, service, repo, 200
    end
```

| Step | What | File:line |
|---|---|---|
| 1 | Cookie required, else 401 | `middlewares/middleware.auth.ts:13-25` |
| 2 | JWT verified | `services/service.auth.ts:111-117` |
| 3 | Session, user, role and permission keys loaded **from the database** | `service.auth.ts:118-130`, `repos/repo.session.ts:40-46` |
| 4 | Keys expanded (manage includes the rest) | `service.auth.ts:129`, `config/permissions.ts:48` |
| 5 | `authorize` compares the required key with `req.auth.permissions` | `middleware.auth.ts:32-54` |
| 6 | Missing key: audit `auth.forbidden` and 403 | `middleware.auth.ts:43-52` |
| 7 | `authorizeAny` passes with at least one of several keys | `middleware.auth.ts:61-80` |

Because step 3 reads the database on **every** request, a role change takes effect on the **next request**, even though the JWT is
still valid.

## 6. How a role is created or changed (and what stops abuse)

```mermaid
flowchart TD
    A["Admin with role.manage: POST/PATCH /management/roles"] --> B["protect + authorize(role.manage)"]
    B --> C["Zod: name 3-30 chars, keys look like area.action"]
    C --> D{"every key exists in Permission table?"}
    D -- no --> E[422 unknown permission]
    D -- yes --> F{"do I hold every key I am adding?"}
    F -- no --> G[403 cannot grant what you do not hold]
    F -- yes --> H{"built-in role losing a key?"}
    H -- yes --> I[409 built-in roles cannot lose permissions]
    H -- no --> J["save + audit role.created / role.updated"]
```

## 7. How a role is given to a user (and what stops abuse)

```mermaid
flowchart TD
    A["Admin with user.manage: invite or change role"] --> B{"role's keys all held by me?"}
    B -- no --> C[403 cannot assign a role with permissions you lack]
    B -- yes --> D{"target outranks me? (has permissions I lack)"}
    D -- yes --> E[403 cannot manage a user with more permissions]
    D -- no --> F{"changing my own role?"}
    F -- yes --> G[403 cannot change your own role]
    F -- no --> H{"would remove the last active user manager?"}
    H -- yes --> I[409 under a Postgres advisory lock]
    H -- no --> J["save, audit, user's next request uses the new role"]
```

| Guard | Where |
|---|---|
| Keys must exist | `services/service.role.ts:20-28` |
| You can only grant what you hold | `service.role.ts:31-36`, used at `52-53` and `81` |
| Built-in roles cannot lose permissions or be deleted | `service.role.ts:82-84, 105` |
| A role with users cannot be deleted | `service.role.ts:106-108` |
| You can only assign a role whose keys you all hold | `services/service.user-admin.ts:38-46` |
| No acting on someone with more permissions | `service.user-admin.ts:27-31`, used at `100` |
| No acting on yourself (role, disable) | `service.user-admin.ts:33-36`, used at `102, 124` |
| Never remove the last user manager | `repos/repo.user-admin.ts:55-80` (advisory lock) |
| Every change is audited | `role.created`, `role.updated`, `role.deleted`, `user.*` |

## 8. The UI side (convenience, not security)

- `/auth/me` returns the **expanded** permissions (`mappers/mapper.auth.ts:11`, `controllers/controller.auth.ts` `me`).
- `AuthProvider.can(key)` checks that list (`web/src/lib/auth/auth-context.tsx:49`).
- The menu is data: each item names its permission (`web/src/lib/admin/nav.ts:19-43`, `canSee` at 45).
- Pages use `<RequirePermission permission="entry.view">` (`components/admin/require-permission.tsx:7-10`).
- Buttons use `can("entry.delete")`.
- `proxy.ts` only checks that a cookie exists. It knows nothing about roles.

If the UI is bypassed (curl, browser console), the API still returns 403. The UI hides things only so honest users do not see
buttons that would fail.

## 9. The roles PrepHub ships with

| Role | Keys stored | Effectively can |
|---|---|---|
| ADMIN | every key | everything |
| EDITOR | `admin.access`, category/section create+edit, entry create+edit+publish, `tag.manage`, `import.run` | see and edit content, no delete, no users |
| VIEWER | `admin.access`, `user.view` | open the console, see the user list |

## 10. Test a change end to end (what was verified)

1. Create role `TMP_R` with `["admin.access", "entry.view"]` (Admin > Roles or the API).
2. Create a user with that role and log in as them.
3. `GET entries` gives 200; `POST entry` gives 403; the audit log shows `auth.forbidden` with the missing key.
4. Add `entry.edit` to the role in the Roles screen; the **next** request by that user can edit (no re-login needed).

## 11. Common questions

- **Why permissions and not role names in code?** Roles are data that admins change at runtime; code must not depend on a name
  (`if role === "ADMIN"`). A permission key is the stable contract.
- **Why is the role not just in the JWT?** A JWT cannot be changed after it is signed; reading the role from the database makes
  changes immediate (see `AUTH-FLOW.md`).
- **What is missing from RBAC?** It says what a *kind* of user may do, not *which records*. "Only edit my own entries" needs an
  ownership check (ABAC) in the service; PrepHub does not have one yet (staff share the content).
- **401 vs 403?** 401: we do not know who you are (no or bad token). 403: we know you, and the role lacks the permission.

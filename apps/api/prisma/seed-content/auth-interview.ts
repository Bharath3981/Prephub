import { iq, interviewSection } from "./interview.js";
import type { CategoryDef } from "./types.js";

/** Senior deep dives for the JWT and REST topics (JWT behaviour was run and verified). */
export const authInterview: CategoryDef[] = [
  {
    slug: "jwt-authentication",
    name: "JWT & Authentication",
    description: "",
    sections: [
      interviewSection("Authentication questions with practical answers.", [
        iq("Senior deep dives", "jwt-authentication-end-to-end", "Explain JWT authentication end to end. Where should the token be stored?", "Login issues a short-lived signed access token and a revocable refresh token in httpOnly cookies; the server verifies every request and rotates refresh tokens.", "HARD", ["JWT", "Authentication", "Security"],
`The user logs in with credentials; the server verifies the password hash and issues a short-lived signed access JWT and a long-lived opaque refresh token, both in httpOnly, Secure, SameSite cookies. On every request the server verifies the signature, algorithm, issuer and expiry; when the access token expires the client calls the refresh endpoint, which rotates the refresh token and detects reuse. I never store tokens in localStorage, because any XSS could read them.`,
`**The flow**
§§§text
1. POST /auth/login {email, password}
   server: find user, bcrypt.compare(password, hash), create a session row
   server: set cookies  access_token (JWT, 15 min)  +  refresh_token (random, 7 days, path /auth)
2. GET /api/orders   -> the browser sends the access cookie automatically
   server: verify signature + alg + issuer + exp -> req.user -> check permissions -> respond
3. access token expires -> API returns 401
   client: POST /auth/refresh (refresh cookie) -> server rotates: new refresh token, old one marked used, new access JWT
4. POST /auth/logout -> revoke the session, clear cookies
§§§

**What a JWT is (verified by running it)**
- Three base64url parts, §header.payload.signature§. Header: §{"alg":"HS256","typ":"JWT"}§. Payload (claims): §sub§ (user id), §sid§ (session id), §iat§, §exp§ (expiry), §iss§ (issuer), plus a role or permissions hint. **The payload is encoded, not encrypted: anyone can read it, so never put secrets in it.**
- **HS256** (shared secret, 32-byte signature) vs **RS256** (private key signs, anyone verifies with the public key; the token is longer: 442 vs 200 characters in the test). Use RS256 or ES256 when many services only need to verify.

**Verification must check all of these (each failure was tested)**
| Attack or failure | Result with a correct verifier |
|---|---|
| **Tampered payload** (role changed to admin, old signature) | §JsonWebTokenError: invalid signature§ |
| **§alg: none§ token** | Rejected (§jwt signature is required§) because the **algorithm is pinned** (§algorithms: ["HS256"]§) |
| **Expired token** | §TokenExpiredError: jwt expired§ |
| **Wrong issuer** | §JsonWebTokenError: jwt issuer invalid§ |
Always pass an explicit §algorithms§ list (blocks §none§ and HS/RS confusion), check §iss§ (and §aud§ when relevant), and keep secrets long and in the environment.

**Access token plus refresh token**
| | Access token | Refresh token |
|---|---|---|
| Form | JWT, self-contained | **Opaque random string** (PrepHub: 32 random bytes) |
| Lifetime | **Short** (5 to 15 min) | Longer (days) |
| Sent to | Every API request | Only the refresh endpoint (cookie path restricted) |
| Server state | None (stateless verify) | **Stored hashed** (SHA-256) in the database; revocable |
- **Why two:** a stolen access token is useful for minutes only; the refresh token can be revoked and is never sent to normal endpoints.
- **Rotation and reuse detection (simulated):** each refresh issues a new token and marks the old one used. Replaying an old token (a thief or a client race) revoked the **whole token family** in the test. This is why the client must refresh **once** for parallel 401s (single-flight).

**Where to store tokens**
| Storage | XSS can read it? | CSRF risk | Verdict |
|---|---|---|---|
| **httpOnly + Secure + SameSite cookie** | **No** | Yes, mitigated by SameSite and same-origin requests | **Preferred** |
| §localStorage§ / §sessionStorage§ | **Yes** | No | Avoid for tokens |
| In-memory variable (SPA) | Harder, but lost on refresh | No | OK for the access token with a cookie refresh token |
PrepHub sets §httpOnly§, §secure§ (production), §sameSite: "lax"§, and restricts the refresh cookie to §/api/v1/auth§; the browser never sees a token.

**Revoking and logging out**
Stateless JWTs cannot be revoked before §exp§. Options: short lifetime plus a revocable refresh session, a **session id (§sid§) check** against the database or cache on sensitive endpoints, or a denylist. PrepHub includes the session id in the token so a revoked session stops working.

**Passwords**
Hash with a slow, salted algorithm (bcrypt, scrypt or argon2id). Measured: one bcrypt hash at cost 10 took about 110 ms, which is the point (it makes brute force expensive). PrepHub uses bcryptjs and limits password length (bcrypt only reads the first 72 bytes).

**Real-time example**
An admin portal: login sets two cookies; the React app calls §/me§ to learn the user and permissions; a 401 triggers one shared refresh; logout revokes the session in the database, so a copied refresh cookie is useless afterwards.

**Common mistakes**
- Tokens in §localStorage§; long-lived access tokens.
- Not pinning the algorithm; not checking §exp§ or §iss§.
- Putting sensitive data in the payload.
- Treating a JWT role claim as the only authorization (check permissions on the server and in the database for sensitive actions).
- No rotation or reuse detection; no logout invalidation.

**One-line answer:** short-lived signed access JWT plus a rotating, hashed, revocable refresh token in httpOnly cookies, with strict verification on every request.`,
          ["Why is the algorithm pinned when verifying a JWT?", "Why use a refresh token if you have an access token?", "What is refresh token rotation and reuse detection?", "How do you revoke a JWT?", "HS256 vs RS256: when each?"], ["refresh-token-rotation", "session-vs-jwt"]),
        iq("Senior deep dives", "prephub-login-session-token-flow-end-to-end", "Walk through the complete login flow: access token, refresh token, expiry and what happens when each expires", "Login creates a session and two httpOnly cookies; each request is checked by JWT and by the session row; expiry triggers a silent rotating refresh; the session ends after 7 days or on revoke.", "HARD", ["JWT", "Authentication", "Sessions", "Security"],
`On login the API checks the password, creates a session row, and sets two httpOnly cookies: a 15-minute signed access JWT and a 7-day random refresh token whose hash is stored in the database. Every request is checked twice (JWT signature and expiry, then the session in the database), and when the access token expires the browser silently calls the refresh endpoint, which rotates the refresh token, so the user only has to log in again when the session is revoked or its 7 days are over.`,
`**The three pieces (PrepHub values)**
| | Access token | Refresh token | Session row |
|---|---|---|---|
| Form | JWT HS256 with sub, sid, role | 32 random bytes, opaque | Session plus RefreshToken rows |
| Lifetime | 15 minutes | 7 days | expires 7 days after login, never extended |
| Cookie path | / | /api/v1/auth only | none |
| Stored on server | no | SHA-256 hash only | yes (revokedAt, lastUsedAt, IP, agent) |

**Login**
§§§text
POST /api/v1/auth/login {email, password}
  validate body (Zod) -> find user -> bcrypt.compare (dummy hash if unknown, same timing)
  locked? 429 | wrong password or disabled? 401 same text, count failures (lock at 5 for 15 min)
  ok -> one transaction: reset failures + create Session(expiresAt = now+7d) + RefreshToken(hash)
     -> Set-Cookie access_token (15 min, path /) + refresh_token (7 d, path /api/v1/auth)
§§§

**Every request (the protect middleware)**
§§§text
cookie missing -> 401
verify JWT (signature, alg pinned HS256, issuer, exp) -> expired: 401 TOKEN_EXPIRED | bad: 401
find session (id=sid, not revoked, not past expiresAt) with user, role, permissions -> missing: 401
req.auth = user + permissions FROM THE DATABASE
authorize("some.permission") -> missing: 403 | ok: controller
§§§
- The JWT proves "this is our token and it is fresh"; the database lookup makes **logout and revocation immediate** (a JWT cannot be revoked).
- Permissions are read from the database each time, so a role change applies on the next request.

**Step by step: what happens when the user clicks Log in**
*In the browser*
1. react-hook-form runs the Zod §loginSchema§: email not empty and a valid email, password not empty. If it fails, nothing is sent.
2. §apiFetch("/api/v1/auth/login")§ sends §POST§ with JSON, to the **web app's own origin** (no CORS, cookies are first-party).

*In the Next.js server*
3. The path is §/api/*§, so it is **not** handled by §proxy.ts§ (its matcher is only §/admin/:path*§). The **rewrite** in §next.config.ts§ forwards it to the API. **No validation happens here**; it is a plain forward (and the API's Set-Cookie headers come back through it).

*In Express (middleware order)*
4. §requestId§ gives the request an id; §httpLogger§ logs it.
5. §helmet§ adds security headers; §cors§ only decides which response headers to add (an origin not in §CORS_ORIGINS§ is not blocked here, it just gets no CORS headers).
6. §express.json§ parses the body (limit 100 kb, bad JSON gives 400, too large gives 413); §cookieParser§ fills §req.cookies§.
7. The route §POST /api/v1/auth/login§ runs §validate(LoginRequestSchema)§: email is trimmed, lower-cased, a valid email, max 254; password 1 to 128 characters; **no extra keys** (§strict§). Failure: **422** with the list of issues. Success: §req.body§ is replaced by the cleaned values.

*In the service (§authService.login§)*
8. Find the user by email (with role and permissions).
9. **User not found:** run §bcrypt.compare§ against a dummy hash anyway (same time as a real check), write an audit row §auth.login_failed§, return **401 "Invalid email or password"**.
10. **User found but locked** (§lockedUntil§ in the future): audit §auth.login_blocked§, return **429**. No password check.
11. **User found:** §bcrypt.compare(password, passwordHash)§.
12. **Account not ACTIVE:** same generic 401 (after paying the bcrypt cost).
13. **Wrong password:** §failedLoginCount + 1§ saved; at **5** the account is locked for **15 minutes** (counter reset to 0); audit; the same generic **401**.
14. **Password correct:** go on to issue tokens.

*Issuing the tokens*
15. **Refresh token:** §randomBytes(32)§ as base64url (43 characters). It is random, **not** a JWT.
16. **Database, one transaction:** reset §failedLoginCount§ and §lockedUntil§, set §lastLoginAt§, create the **Session** (user, user agent, IP, §expiresAt = now + 7 days§) and its first **RefreshToken** row containing only the **SHA-256 hash** of the token.
17. Audit row §auth.login§.
18. **Access token:** §jwt.sign({sub: userId, sid: sessionId, role}, ACCESS_TOKEN_SECRET, {algorithm: "HS256", issuer: "prephub", expiresIn: "15m"})§ (the library adds §iat§ and §exp§). The secret is at least 32 characters and never leaves the server.
19. The controller sets the cookies: §access_token§ (path §/§, 15 min) and §refresh_token§ (path §/api/v1/auth§, 7 days), both §httpOnly§, §SameSite=Lax§, §Secure§ in production. The JSON body contains only the **user** (never the tokens or the hash).

*Back in the browser*
20. The browser stores the cookies; JavaScript cannot read them. The form puts the user into the TanStack Query cache and calls §router.replace(next)§ (the target was checked by §safeNext§).
21. A navigation to §/admin§ passes §proxy.ts§ (cookie exists), and the admin shell calls §/api/v1/auth/me§, which goes through §protect§ (JWT then database session) as described below.

**How do the tokens reach the browser if they are not in the response body?**
- They travel in the response **headers**, as §Set-Cookie§ lines. The JSON body only has the user.
- §Set-Cookie: access_token=<jwt>; Max-Age=900; Path=/; HttpOnly; SameSite=Lax§ and §Set-Cookie: refresh_token=<random>; Max-Age=604800; Path=/api/v1/auth; HttpOnly; SameSite=Lax§.
- Path of the headers: Express, then the Next.js rewrite (it passes them through), then the browser, which stores them in its own cookie jar. JavaScript never receives them.
- On every later request to a matching path, the **browser itself** adds the §Cookie:§ header. The code only calls §fetch§.

**If JavaScript cannot read the cookies, how is expiry known?**
- **It is not checked in JavaScript at all.** Three other parties do it:
  1. **The browser:** the access cookie has §Max-Age§ equal to the JWT life (15 minutes), so the browser deletes it on time. "Cookie present" therefore means "probably not expired".
  2. **The API:** §verifyAccessToken§ checks §exp§ on every request, and §authService.refresh§ checks the refresh token and the session (7 days).
  3. **§apiFetch§:** it does not look at any token. It sends the request, and a 401 is the signal to call §/auth/refresh§ once and retry.
- The UI knows "signed in" from the **user returned by §/auth/me§** (kept in the query cache), not from a token.
- **§proxy.ts§** runs on the Next.js server, where §request.cookies§ can see HttpOnly cookies (they arrive in the §Cookie§ header). It only does §cookies.has("access_token")§: **presence**, not signature or expiry, because the web app does not have the JWT secret and the refresh cookie is not even sent to §/admin§. If the cookie is gone (expired), it redirects to §/login§, where §SessionGate§ calls §/me§, gets a 401, refreshes silently, and returns the user to the page.
- HttpOnly only stops **scripts** from reading the cookie (XSS cannot steal it). The browser still sends it automatically.

**Step by step: an admin API call (GET /api/v1/management/users)**
**In the browser**
1. §/admin/users§ loads. §proxy.ts§ only checks that the §access_token§ cookie exists. §AuthProvider§ has the user from §/auth/me§; §RequirePermission permission="user.manage"§ shows or hides the page (UI only).
2. TanStack Query runs §useQuery(["users", page, status, search])§, which calls §apiFetch("/api/v1/management/users?page=1&limit=20...")§: a §GET§ to the web app's own origin. The browser **adds the §Cookie: access_token=...§ header by itself**.

**In the Next.js server**
3. The §/api/*§ rewrite forwards the request (and its §Cookie§ header) to Express. §proxy.ts§ does not run for §/api§. No validation here.

**In Express**
4. §requestId§, §httpLogger§, §helmet§, §cors§, §express.json§, §cookieParser§ (this puts the cookie in §req.cookies.access_token§).
5. The router chain reaches §userManagementRouter§, where §use("/api/v1/management/users", protect)§ runs first.
6. **§protect§ (authentication, who are you):**
   1. No §access_token§ cookie: **401** "Authentication required".
   2. §verifyAccessToken§: signature with §ACCESS_TOKEN_SECRET§, algorithm pinned to HS256, issuer §prephub§, §exp§. Expired: **401 §TOKEN_EXPIRED§**. Any other problem: **401** "Invalid access token".
   3. **Database:** the session §sid§ must exist, not be revoked, not be past its 7-day §expiresAt§, belong to §sub§, and the user must be §ACTIVE§. Otherwise **401** "Session is no longer valid".
   4. §req.auth§ is filled with the user, role and **permissions read from the database**.
7. **§authorize("user.manage")§ (authorization, may you):** permission missing: an §auth.forbidden§ audit row and **403**. Even read-only user routes need it, because emails are personal data.
8. **§validate(ListUsersRequestSchema)§:** §page§ 1 or more (default 1), §limit§ 1 to 100 (default 20), §status§ ACTIVE or DISABLED, §roleId§ a UUID, §search§ 1 to 100 characters, body and params must be empty. Failure: **422** with the issues.
9. §controller.list§ calls §service.list§, which calls §repo.list§: one Prisma transaction with §findMany§ (filters, order by §createdAt§, §skip§ and §take§) and §count§.
10. §toUserManagement§ maps each row to §id, email, name, status, role, lastLoginAt, activeSessions, createdAt§. The password hash is never returned.
11. **200** §{ success, data: { users }, meta: { page, limit, total, totalPages } }§. Reads are not written to the audit log.

**Back in the browser**
12. TanStack Query caches the result for 15 seconds and the table renders.

**When the access token has expired (step 6 fails)**
13. The API returns 401. §apiFetch§ sees a 401 on a path that is not login, refresh or logout, so it calls §POST /api/v1/auth/refresh§ once (shared by all parallel requests). The browser attaches the refresh cookie because the path matches.
14. The API rotates the refresh token and returns new cookies. §apiFetch§ **repeats the same GET once**, steps 4 to 11 now pass, and TanStack Query only sees the final 200. The user notices nothing.

**When the refresh token has expired or was revoked (the refresh in step 13 fails)**
15. §/auth/refresh§ returns 401 and **clears both cookies**. §refreshSession()§ is false, so §apiFetch§ does **not** retry and throws the 401.
16. The users query ends in error (4xx errors are not retried) and the page shows the error block. The cookies are now gone, so the next navigation to §/admin/...§ is redirected by §proxy.ts§ to §/login?next=...§. The Guard also sends the visitor to §/login§ as soon as the session query reports no user (§router.replace§).
17. The login page's §SessionGate§ tries §/auth/me§, then a refresh, which fails again, so the form is shown. After a correct login the user returns to §next§.

**When the access token expires (every 15 minutes)**
§§§text
GET /api/v1/entries -> 401
apiFetch: not login/refresh/logout -> refreshSession() (ONE shared promise)
POST /api/v1/auth/refresh (browser sends the refresh cookie)
  rotate: mark old token used, create new token, new access JWT, set both cookies
retry the original request ONCE -> 200
§§§
- Several parallel requests share one refresh. Two refreshes with the same token would look like theft.
- If refresh fails: cookies cleared, §fetchSession§ returns null, the admin shell goes to §/login?next=...§.

**The refresh endpoint decides like this**
| Presented token | Result |
|---|---|
| No cookie, or hash not found | 401 |
| Already used less than 10 s ago (two tabs) | 401, session kept |
| Already used more than 10 s ago | **session revoked** (theft assumed), 401 |
| Session revoked, past its expiry, or token expired | 401 "Session expired" |
| User not ACTIVE | 401 |
| Valid and unused | rotate (compare-and-set on usedAt), new pair, 200 |
Any failure also clears both cookies.

**When the refresh token expires**
- The session's expiry is fixed at login (7 days) and each rotated token is capped at it, so although the code calls it sliding, it is effectively an **absolute 7 days from login**: an active user still logs in again on day 7.
- Result: refresh returns 401, cookies are cleared, the user lands on §/login?next=<page>§ with the form shown.
- Earlier ends: logout, "revoke session", reuse detected, user disabled.

**Web side**
- §proxy.ts§ only checks that the access cookie **exists** before /admin; the API is the real boundary. The login page's §SessionGate§ tries a silent refresh first, so a user with a valid refresh cookie never sees the form.
- §RequirePermission§ only hides UI; the API's §authorize§ refuses.

**Real-time example (PrepHub):** files are §service.auth.ts§, §middleware.auth.ts§, §util.tokens.ts§, §util.cookies.ts§ and §repo.session.ts§ in the API, and §lib/api/client.ts§, §proxy.ts§ and §session-gate.tsx§ in the web app. The full Mermaid diagrams are in §docs/AUTH-FLOW.md§.

**Common mistakes**
- Trusting the JWT alone and never checking a session, so logout does nothing for 15 minutes.
- Letting several requests refresh at once, so rotation looks like theft.
- Sending the refresh cookie to every path (restrict it to the auth path).
- Different error texts for unknown email and wrong password, or a different timing.
- Assuming the proxy or a hidden menu is security.

**One-line answer:** short-lived JWT checked against a database session on every request, a hashed rotating refresh token for silent renewal, and a hard 7-day session end.`,
          ["Why check the database on every request if the JWT is already signed?", "What happens when two tabs refresh at the same moment?", "Why is the refresh cookie limited to /api/v1/auth?", "What exactly makes the 7 days absolute rather than sliding?", "Why does proxy.ts not count as the security boundary?"], ["jwt-authentication-end-to-end", "refresh-token-rotation", "authn-vs-authz"]),
        iq("Senior deep dives", "rbac-roles-permissions-how-it-works-and-how-to-add-one", "How does RBAC work in PrepHub, and how do you add a new role or permission (for example user.view)?", "Permissions in code, roles in the database, checks by permission key on every route, and escalation guards when granting.", "HARD", ["RBAC", "Authorization", "Permissions", "Security"],
`The permission list is defined in code and seeded into the database, a role is a database row that bundles permissions, a user has one role, and every protected route calls authorize with a permission key, never a role name. Because permissions are read from the database on every request, a role change applies immediately, and escalation rules stop anyone granting or assigning permissions they do not hold themselves.`,
`**The idea in one sentence:** permissions are defined **in code**, roles are **rows in the database** that bundle permissions, a user has **one role**, and every route asks "does this user's role hold permission X?" (never "is this user an ADMIN?").

**The four pieces**
| Piece | Where it lives | File:line |
|---|---|---|
| **Permission** (a key such as §user.manage§) | A list in code, copied into the §Permission§ table by the seed | §apps/api/src/config/permissions.ts:6-25§, §prisma/seed-essentials.ts:12-13§, model §prisma/schema.prisma§ (§model Permission§) |
| **Role** (a named bundle, e.g. EDITOR) | §Role§ table; §isSystem§ marks built-in ones | §schema.prisma§ (§model Role§), built-in definitions §permissions.ts:32-55§ |
| **User to role** | §User.roleId§ (one role per user) | §schema.prisma§ (§model User§) |
| **Check** | §protect§ then §authorize("key")§ on the route | §middlewares/middleware.auth.ts:13-25, 32-54, 61-80§ |

**How a request is checked (step by step)**
1. §protect§ proves who you are (JWT plus database session) and loads §req.auth.permissions§ **from the database** (§services/service.auth.ts:117-130§: user, role, role's permission keys). A role change therefore applies on the **next request**, not after the token expires.
2. §authorize("user.manage")§ runs on the route (for example §routes/route.user.management.ts:20§). It compares the required keys with §req.auth.permissions§ (§middleware.auth.ts:42§).
3. Missing: an §auth.forbidden§ audit row (§middleware.auth.ts:44-50§) and **403**. Present: the request continues to §validate§ and the controller.
4. §authorizeAny("a","b")§ passes when the user holds **at least one** (§middleware.auth.ts:61-80§). The roles list uses it for §user.manage§ or §role.manage§ (§routes/route.role.management.ts:23-25§).
5. The admin UI repeats the check only to **hide** things: §NAV§ items carry §permission§ or §anyOf§ (§apps/web/src/lib/admin/nav.ts:19-43§) and pages use §RequirePermission§ (§users-page.tsx:35§). The API is the real guard.

**Built-in roles** (§permissions.ts:32-55§): ADMIN gets every key in the list; EDITOR gets content permissions only (no delete, no users, no settings); VIEWER gets §admin.access§ and §user.view§ (opens the console and sees the user list, changes nothing). The seed **only adds** permissions to built-in roles (§seed-essentials.ts:19-24§); built-in roles cannot be deleted or lose permissions (§services/service.role.ts:82-84, 105§).

**Safety rules (privilege escalation)**
- You can only **grant** permissions you hold yourself (§service.role.ts:30-36, 81§).
- You can only **assign** a role whose permissions you all hold (§service.user-admin.ts:34-42§).
- You cannot manage a user who has more permissions than you (§service.user-admin.ts:23-27§) or act on your own account (§29-31§).
- A role that still has users cannot be deleted (§service.role.ts:106-108§).
- Every change writes an audit row (§role.created§, §role.updated§, §role.deleted§).

**How to create a new ROLE (no code change, runtime)**
1. Sign in as a user with §role.manage§ (ADMIN has it) and open **Admin > Roles**, or call the API.
2. §POST /api/v1/management/roles§ with §{ "name": "USER_VIEWER", "description": "...", "permissionKeys": ["admin.access", "user.view"] }§ (§routes/route.role.management.ts:28§).
3. Checks run: §protect§, §authorize("role.manage")§, Zod (§dtos/dto.role.management.ts:41-50§: name 3 to 30 characters of letters, digits and underscore, upper-cased; at least one key; keys look like §area.action§), then §assertKnownPermissions§ (§service.role.ts:20-28§) and §assertCanGrant§ (§service.role.ts:31-36§).
4. §repo.role.create§ connects the keys (§repos/repo.role.ts:21-27§) and the audit row §role.created§ is written (§service.role.ts:56-63§).
5. Assign it: **Admin > Users** (invite with that role, or change the role) which calls §POST§ or §PATCH /api/v1/management/users§ (§service.user-admin.ts:61§, §assertCanAssign§).

**How to create a new PERMISSION (needs a code change and a deploy)**
A permission is something the code can **enforce**, so it must exist in code first. Example: a person who may only **see** users, not change them.
1. **Add the key** in §apps/api/src/config/permissions.ts§ (the list at lines 6-25): §"user.view": "View the user list",§. The key must match §^[a-z]+\.[a-z_]+$§ (letters, one dot, letters).
2. **Use it on the routes** that should accept it, in §routes/route.user.management.ts§: change the read routes (lines 20 and 22) from §authorize("user.manage")§ to §authorizeAny("user.manage", "user.view")§. Leave create, update, disable, enable and revoke on §authorize("user.manage")§.
3. **Run the seed** (§yarn db:seed§ or the essentials seed): §seed-essentials.ts:12-13§ upserts the new row into the §Permission§ table. ADMIN receives it automatically because its list is §ALL_PERMISSIONS§ (§permissions.ts:38§). Other roles do not get it until you add it.
4. **Create or edit a role** with the new key (the admin Roles screen reads the permission list from §GET /api/v1/management/permissions§, so §user.view§ appears there by itself).
5. **Frontend:** §nav.ts:31§ make Users §anyOf: ["user.manage", "user.view"]§; §users-page.tsx:35§ use §anyOf§ in §RequirePermission§; hide invite, role change and disable buttons unless §can("user.manage")§.
6. **Dependent calls:** the users page also loads the roles list, which accepts only §user.manage§ or §role.manage§, so a §user.view§-only person would get a 403 there. PrepHub does not widen the roles route (least privilege); the page skips that query unless §can("user.manage")§.

**Implemented and tested in PrepHub:** a temporary role with §admin.access§ and §user.view§ got 200 on the user list and a single user, and 403 on create, update, disable, revoke-sessions and the roles routes (each wrote an §auth.forbidden§ audit row); without a cookie it was 401; a role with an unknown key (§user.vieww§) was a 422.
7. **Test:** log in as a §USER_VIEWER§: list works (200), §POST /management/users§ returns 403 and writes §auth.forbidden§ to the audit log.

**View and manage for every module**
- Each module has §<module>.view§ and §<module>.manage§ (category, section, entry, tag, user, role, settings; audit and jobs are read-only so only have §.view§). Finer keys such as §entry.publish§ remain for small slices.
- Two rules in one function, §expandPermissions§ (§config/permissions.ts§), applied when the user is loaded: §<module>.manage§ includes every other key of that module, and any change key includes §<module>.view§.
- Roles in the database keep only what was ticked; the expanded set is what §protect§ puts on §req.auth§ and what §/auth/me§ returns, so §authorize("category.view")§ and the UI's §can("category.create")§ both just work for a §category.manage§ holder.
- Reads (§GET§ list and detail) need §<module>.view§; §admin.access§ only opens the console.

**Why is there no screen to add a permission, and what changes in the database?**
- A permission is only meaningful if **code checks it** (§authorize("user.view")§). A screen that created a key nobody enforces would do nothing, and one that removed a key would break routes. So the list is owned by code and reviewed in a pull request.
- **Database level: no schema migration.** The §Permission§ table already exists; a new permission is **one new row** (§key§, §description§). The role link is the existing join table §_PermissionToRole§, which the role editor fills.
- The row is created by the seed (§seed-essentials.ts§ upserts every key in §PERMISSIONS§), which is safe to run on every deploy. Roles other than the built-in ADMIN get the key only when an admin ticks it in the role editor.
- **Rollout order:** deploy code, run the seed, then give the key to roles. While the seed has not run, ADMIN does not hold the new key yet, so routes should accept the old key as well (§authorizeAny("user.manage", "user.view")§) and nothing breaks.

**Order matters:** code and seed first (the key must exist), then the role, then the user. A role cannot contain a key the database does not know (§assertKnownPermissions§ returns a 422).

**Common mistakes**
- Checking the role **name** in code instead of a permission.
- Adding a key to the role but never to the route (nothing enforces it).
- Forgetting the seed (the key is unknown, 422 on role save).
- Only hiding the button in the UI.
- Letting a role editor grant permissions they do not hold.
`,
          ["Why check permissions instead of role names?", "Why are permissions in code but roles in the database?", "What stops an editor with user.manage from making themselves an admin?", "What are the steps to add a new permission such as user.view?", "Why does a role change apply on the next request even though the JWT is still valid?"], ["authn-vs-authz", "prephub-login-session-token-flow-end-to-end"]),
        iq("Senior deep dives", "authn-vs-authz", "Authentication vs authorization: how do you implement role-based access control?", "Authentication proves who you are; authorization decides what you may do; RBAC maps roles to permissions and code checks permissions.", "MEDIUM", ["Authorization", "RBAC", "Security"],
`Authentication verifies identity (login, token), and authorization decides whether that identity may perform a specific action on a specific resource. With role-based access control, users have roles, roles have permissions, and the code checks permissions rather than role names, on the server for every request, plus ownership checks for individual records.`,
`**The difference**
| | Authentication (AuthN) | Authorization (AuthZ) |
|---|---|---|
| Question | **Who are you?** | **What may you do?** |
| Happens | At login and on each request (verify the token) | After identification, per action and per resource |
| Failure status | **401 Unauthorized** (not authenticated) | **403 Forbidden** (authenticated but not allowed) |
| Mechanisms | Passwords, MFA, tokens, SSO, OAuth/OIDC | Roles, permissions, policies, ownership |
(Use **404** instead of 403 when even revealing that a resource exists would leak information.)

**RBAC model**
§§§text
User --has--> Role --grants--> Permission
Alice        Editor           content.read, content.edit
Bob          Admin            content.*, users.manage
§§§
- **Permissions** are the unit the code checks (§content.edit§, §users.manage§); **roles** are just bundles stored in the database, so you can change them without a deploy.
- **Check permissions, not role names:** §if (user.role === "admin")§ spreads policy through the code; §requirePermission("users.manage")§ keeps it in one place.

**Implementation in Express**
§§§ts
const requirePermission = (perm: string): RequestHandler => (req, res, next) =>
  req.user?.permissions.includes(perm) ? next() : res.status(403).json({ error: "Forbidden" });

router.get("/users", protect, requirePermission("users.manage"), listUsers);
router.patch("/entries/:id", protect, requirePermission("content.edit"), async (req, res) => {
  const entry = await entries.find(req.params.id);
  if (!entry) return res.status(404).end();
  if (entry.ownerId !== req.user.id && !req.user.permissions.includes("content.edit.any")) return res.status(403).end();   // ownership check
  res.json(await entries.update(entry.id, req.body));
});
§§§
1. **Authenticate:** verify the token, load the user and **their current permissions** (from the database or cache, not only from the token).
2. **Authorize the action:** does the user hold the permission?
3. **Authorize the object:** does this user own or have access to **this** record? (This prevents IDOR.)

**Beyond roles**
| Model | Idea | When |
|---|---|---|
| **RBAC** | Roles to permissions | Most business apps |
| **ABAC** | Rules over attributes (department, region, time, amount) | Fine-grained rules (approve invoices under 1,000 in your region) |
| **ReBAC** | Relationships (owner, member of team) | Sharing models (Google Docs style) |
| **Policy engines** | OPA, Cedar, CASL | Complex or shared policy across services |

**Frontend vs backend**
The UI hides buttons for UX; the **API enforces**. A route guard in React redirects, but anyone can call the API directly. Return both permissions in §/me§ for the UI and enforce them again on the server.

**PrepHub's rules (a real example)**
Permissions are defined in code; roles and the role-to-permission mapping live in the database. Roles are Guest (no account), Editor and Admin. Admin safety rules: never hand out or edit permissions you do not hold, no acting on yourself or on someone with more permissions, built-in roles only gain permissions, and changes that could remove the last user manager run under a PostgreSQL advisory lock. Every change is written to an append-only audit log.

**Common mistakes**
- Only checking in the frontend.
- Checking role names instead of permissions.
- No ownership check (IDOR).
- Trusting a role claim in a stale JWT for sensitive actions.
- Returning 401 for forbidden actions (or 403 for missing login).
- Letting users grant permissions they do not have (privilege escalation).

**One-line answer:** authentication proves identity, authorization decides access; implement RBAC with permissions checked on the server, plus ownership checks per record.`,
          ["What is the difference between 401 and 403?", "Why check permissions instead of role names?", "What is IDOR and how do you prevent it?", "RBAC vs ABAC: when would you need ABAC?", "How do you prevent privilege escalation in an admin area?"], ["jwt-authentication-end-to-end", "refresh-token-rotation"]),
      ]),
    ],
  },
  {
    slug: "rest-apis",
    name: "REST APIs",
    description: "",
    sections: [
      interviewSection("REST design questions with answers you can say out loud.", [
        iq("Senior deep dives", "rest-api-design-methods-status-codes-idempotency", "REST API design: HTTP methods, status codes and idempotency", "Resources as nouns, HTTP methods as verbs, correct status codes, and idempotent operations that are safe to retry.", "MEDIUM", ["REST", "HTTP", "Idempotency", "Status codes"],
`REST models the API as resources identified by URLs (nouns, plural) and uses HTTP methods as the verbs: GET reads, POST creates, PUT replaces, PATCH changes part, DELETE removes. Responses use accurate status codes, and operations are classified as safe (no change) and idempotent (repeating them has the same effect as once), which decides what clients and proxies may retry automatically.`,
`**Resource design**
- **Nouns, plural, hierarchical:** §GET /orders§, §GET /orders/42§, §GET /orders/42/items§. Not §/getOrder§ or §/createOrder§.
- **Filtering, sorting, paging** via query string: §/orders?status=paid&sort=-createdAt&limit=20§.
- **Consistent JSON** shapes, field names (camelCase), ISO 8601 dates in UTC, and one error format.
- **Versioning** (§/v1/§ in the path or a header) so you can evolve without breaking clients.

**Methods**
| Method | Meaning | Safe | Idempotent | Typical success |
|---|---|---|---|---|
| **GET** | Read | Yes | Yes | 200 |
| **POST** | Create / run an action | No | **No** | 201 with §Location§, or 202 |
| **PUT** | **Replace** the whole resource | No | **Yes** | 200 or 204 |
| **PATCH** | **Partially** update | No | Not guaranteed | 200 |
| **DELETE** | Remove | No | **Yes** (second delete returns 404 or 204, the state is the same) | 204 |
| HEAD, OPTIONS | Metadata, CORS preflight | Yes | Yes | 200/204 |
- **Safe** means no side effects (crawlers and prefetchers may call it). **Idempotent** means the same request repeated leaves the server in the same state, so a client can retry after a timeout without fear.
- **POST is not idempotent:** retrying a payment POST may charge twice. Use an **Idempotency-Key** header: the server stores the first result for the key and returns it for repeats.

**Status codes you must know**
| Code | Use |
|---|---|
| **200** OK | Successful read or update with a body |
| **201** Created | New resource (include §Location§) |
| **202** Accepted | Work queued for later |
| **204** No Content | Success, nothing to return (delete, some updates) |
| **301/302/304** | Redirect and "not modified" for caching |
| **400** Bad Request | Malformed request |
| **401** Unauthorized | **Not authenticated** (missing or invalid token) |
| **403** Forbidden | Authenticated but **not allowed** |
| **404** Not Found | No such resource (also to hide existence) |
| **405** Method Not Allowed | Wrong method for this URL |
| **409** Conflict | State conflict (duplicate, version mismatch) |
| **422** Unprocessable Entity | Syntactically valid but **failed validation** |
| **429** Too Many Requests | Rate limited (add §Retry-After§) |
| **500** Internal Server Error | Bug |
| **502/503/504** | Bad gateway, unavailable, gateway timeout |
Return the **right class**: 2xx success, 4xx client's fault, 5xx server's fault. Never send 200 with an error body.

**Example: create an order safely**
§§§http
POST /orders
Idempotency-Key: 8b1f...      (client-generated, stored by the server)
Content-Type: application/json

{ "items": [{ "sku": "SHOE-1", "qty": 1 }] }

201 Created
Location: /orders/42
§§§
A retry with the same key returns the same §201§ and order, not a second order.

**Other expected topics**
- **Caching:** §ETag§ / §If-None-Match§ (304), §Cache-Control§.
- **Concurrency:** §ETag§ with §If-Match§ (412) or a version field to avoid lost updates.
- **Pagination:** offset vs cursor (see that question). **Errors:** a consistent body such as §{ "error": { "code": "VALIDATION", "message": "...", "details": [...], "requestId": "..." } }§ (PrepHub returns §success§, §error.code§, §message§, §details§ and §requestId§).
- **HATEOAS** (links in responses) is part of the REST ideal but rarely used fully; most "REST" APIs are resource-oriented HTTP APIs.
- **Documentation:** OpenAPI/Swagger generated from the same schemas that validate requests.

**Real-time example**
An e-commerce checkout: §POST /orders§ with an idempotency key (no duplicates after a network retry), §PATCH /orders/42§ to change the address (returns 409 if the order already shipped), §DELETE /carts/7/items/3§ (204), §GET /orders?status=paid&limit=20§ with cursor pagination, and 429 with §Retry-After§ if a client floods the API.

**Common mistakes**
- Verbs in URLs; using POST for everything.
- 200 for errors; 500 for validation failures; 401 vs 403 confusion.
- Retrying non-idempotent POSTs blindly.
- Treating PUT like PATCH (PUT replaces the whole resource).
- Inconsistent error formats and naming.

**One-line answer:** resources as nouns, methods as verbs, accurate status codes, and idempotency (keys for POST) so retries are safe.`,
          ["Which HTTP methods are idempotent and why does it matter?", "PUT vs PATCH?", "401 vs 403 vs 404?", "How do you make POST safe to retry?", "What is the difference between 400 and 422?"], ["put-vs-patch", "idempotency"]),
        iq("Senior deep dives", "rest-api-design-social-media-feed-node-express", "How would you design a RESTful API for a social media feed using Node.js and Express?", "Resource-based endpoints, cursor (keyset) pagination on (created_at, id), a feed built by fan-out on read or on write (hybrid for huge accounts), Redis for hot timelines and counters, plus validation, auth, rate limits and idempotent writes.", "HARD", ["REST", "API design", "Feed", "Pagination", "Express", "System design"],
`I model the feed as resources (posts, likes, comments, follows) with plural nouns and the right HTTP methods, and serve the timeline from a cursor-paginated endpoint that sorts by created_at and id so pages stay stable while new posts arrive. Behind it I choose how the feed is built: query the posts of followed users on read for small graphs, or precompute each user's timeline on write (a Redis list) for read-heavy traffic, with a hybrid for accounts with millions of followers, and I protect it with validation, auth, rate limiting, caching and idempotent writes.`,
`**Resources and endpoints**
| Method and path | Purpose | Notes |
|---|---|---|
| §GET /feed?limit=20&cursor=...§ | The signed-in user's home timeline | Cursor pagination, newest first, default and max limit |
| §POST /posts§ | Create a post | Validate the body; accept an §Idempotency-Key§ header; returns §201§ and §Location§ |
| §GET /posts/:id§ | One post | Cacheable, §404§ if hidden or deleted |
| §DELETE /posts/:id§ | Delete my post | §204§; only the author (or a moderator) |
| §GET /users/:id/posts§ | A profile's posts | Same cursor shape as the feed |
| §PUT /posts/:id/like§ and §DELETE /posts/:id/like§ | Like and unlike | **Idempotent**: liking twice is still one like |
| §GET /posts/:id/comments§ and §POST /posts/:id/comments§ | Comments | Paginated the same way |
| §PUT /users/:id/follow§ and §DELETE /users/:id/follow§ | Follow and unfollow | Idempotent |

Nouns in the path, the method as the verb, §401§ without a session, §403§ when not allowed, §404§ when not found, §422§ for a validation error, §429§ when rate limited.

**Response shape**
§§§json
{
  "items": [{ "id": "15", "author": { "id": "7", "name": "Asha" }, "text": "...", "createdAt": "2026-01-01T00:03:00.000Z", "likeCount": 12, "likedByMe": false }],
  "nextCursor": "eyJ0IjoiMjAyNi0wMS0wMVQwMDowMzowMC4wMDBaIiwiaWQiOjE1fQ",
  "hasMore": true
}
§§§
The cursor is **opaque**: the client just sends it back. Behind it is a base64url of §{ t: createdAt, id }§ (encode and decode were run: the example above decodes to §{ t: "2026-01-01T00:03:00.000Z", id: 15 }§).

**Pagination: why a two-column cursor (measured on PostgreSQL)**
Posts can share the same §created_at§, so sorting and cutting by time alone is not enough. Use the pair as a keyset:
§§§sql
-- page 1
SELECT id, created_at FROM posts ORDER BY created_at DESC, id DESC LIMIT 10;

-- next page: everything strictly after the last row of the previous page
SELECT id, created_at FROM posts
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 10;
§§§
I ran this on 25 posts where every group of 5 shares a timestamp. Page 1 returned ids 25 down to 16, page 2 returned 15 down to 6: no duplicates, no gaps, even though the tie group at 00:03 was split across the two pages. A cursor on §created_at§ alone left **14** rows after the cut when **15** should remain, so it silently skipped one. Create an index on §(created_at DESC, id DESC)§ (or §(user_id, created_at DESC, id DESC)§ for profiles) so each page is an index range scan. On a 25-row table the planner prefers a sequential scan, so check §EXPLAIN§ on realistic data. Offset pagination is fine for small admin lists but gets slower with depth and shifts when a new post is inserted.

**How the feed is built: three strategies**
| Strategy | How | Good for | Cost |
|---|---|---|---|
| **Fan-out on read** (pull) | On request: find the accounts I follow, query their latest posts, merge by time | Simple, always fresh, small graphs | Slow for users who follow thousands; expensive query per view |
| **Fan-out on write** (push) | On post: append the post id to every follower's timeline list (Redis list or table) | Very fast reads | A post by a user with millions of followers means millions of writes |
| **Hybrid** | Push for normal accounts, pull for huge ones and merge at read time | What large social apps do | More moving parts |

Start with fan-out on read and an index, add a Redis timeline cache when the numbers say so, and use a queue and workers for the push fan-out so a post is accepted immediately.

**Making it fast**
- **Cache** the first page of each user's timeline in Redis with a short TTL (or keep the precomputed list), and cache single posts.
- **Avoid N+1:** load authors and like counts for the whole page in one batched query, not one per post.
- **Counters:** keep §likeCount§ denormalised on the post and update it atomically (§likes = likes + 1§ or Redis §INCR§, flushed to the database), instead of counting rows on every request.
- **Return only what the page needs** (a small payload, ids for images served through a CDN).
- **ETags and §Cache-Control§** on public reads.

**Express structure (follows the layers used in this repo)**
- Route: §GET /feed§ with auth middleware and a rate limiter.
- Controller: parse and validate §limit§ and §cursor§ with Zod (cap §limit§ at 50), call the service, map to a response DTO. Never return database rows directly.
- Service: decide the strategy (cache hit, timeline list, or query), apply blocks and mutes, build §nextCursor§.
- Repo: the keyset query above.
- Error middleware: one place that turns errors into §4xx§ and §5xx§ JSON.

**Writes done safely**
- Validate and sanitise text (length, no raw HTML) to prevent XSS when rendering.
- §POST /posts§ with an §Idempotency-Key§ so a retried request does not create two posts.
- Rate limit posting and liking per user, and add abuse controls.
- Deleting is a soft delete plus cache invalidation, so feeds stop showing the post.

**Common mistakes**
- Offset pagination on a feed that is constantly changing (duplicates and skips).
- A cursor on a single non-unique column.
- N+1 queries for authors and counts.
- Computing counts with §COUNT(*)§ on every request.
- Verbs in the path (§/getFeed§, §/likePost§) and §200§ for everything.
- Returning the user's password hash or private fields because a row was serialised directly.
- No limit cap, so §?limit=100000§ takes the server down.

**One-line answer:** resource endpoints with the right methods, a cursor-paginated §GET /feed§ keyed on §(created_at, id)§ with an index, a fan-out strategy chosen by the numbers (read, write or hybrid), Redis for hot timelines and counters, and validation, auth, rate limits and idempotent writes around it.`,
          ["Why is offset pagination a bad fit for a feed?", "Fan-out on read or on write: how do you choose?", "How do you handle a user who follows millions, or is followed by millions?", "How do you keep like counts fast and correct?", "How would you make POST /posts safe to retry?"], ["rest-api-design-methods-status-codes-idempotency", "pagination-offset-vs-cursor-node", "pagination-offset-vs-cursor", "cache-aside", "api-rate-limiting-in-express"]),
      ]),
    ],
  },
];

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
      ]),
    ],
  },
];

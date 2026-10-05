import { q, questions, type CategoryDef } from "./types.js";

/** Node.js (event loop, errors, performance), REST APIs and JWT/authentication. */
export const backend: CategoryDef[] = [
  {
    slug: "rest-apis",
    name: "REST APIs",
    description: "Designing HTTP APIs that clients can rely on: methods, status codes, pagination and versioning.",
    sections: [
      questions("REST design questions with answers you can say out loud.", [
        q("put-vs-patch", "PUT vs PATCH", "Replace the whole thing, or change part of it.", "EASY", ["HTTP"],
`**PUT** replaces the resource with the body you send (missing fields are cleared) and is idempotent. **PATCH** applies a partial change. Most real update endpoints are PATCH, because clients rarely have the whole object.`),
        q("idempotency", "What does idempotent mean, and which methods are?", "Repeating the request has the same effect as doing it once.", "MEDIUM", ["HTTP"],
`GET, PUT, DELETE (and HEAD, OPTIONS) are idempotent; **POST is not**; PATCH depends on how it is defined. It matters because networks fail: clients retry, and a retried POST can create duplicates. Fix with an **idempotency key** header that the server remembers for a while (payment APIs do this).`),
        q("http-status-codes", "Which status codes would you use for common cases?", "Be specific; the code is part of the contract.", "EASY", ["HTTP"],
`200 OK, **201** Created (with a Location header), **204** No Content, 304 Not Modified; **400** malformed, **401** not authenticated, **403** authenticated but not allowed, **404** not found, **409** conflict (duplicate, version clash), **422** validation failed, **429** too many requests; **500** server bug, **503** unavailable.

401 vs 403 is the favourite follow-up: 401 means "who are you?", 403 means "I know you, and no".`),
        q("pagination-offset-vs-cursor", "Offset vs cursor pagination", "Pages by number, or by 'everything after this item'.", "MEDIUM", ["Database"],
`**Offset** (§?page=3&limit=20§) is simple and allows jumping to a page, but gets slow on big tables and skips or repeats rows when data changes. **Cursor** (§?after=<id>§) uses an indexed position: fast at any depth and stable under inserts, but you can only move next/previous.

Use cursors for feeds and logs, offsets for small admin tables.`),
        q("api-versioning", "How do you version an API?", "Prefer additive changes; version when you must break.", "MEDIUM", [],
`Common styles: **URL** (§/api/v1/...§, the simplest and most visible), a **header** (§Accept: application/vnd.app.v2+json§), or a query parameter. First try to avoid breaking changes: add fields, never rename or remove them. When you must break, ship a new version and deprecate the old one with a date.`),
        q("rest-vs-graphql", "REST vs GraphQL", "Many fixed endpoints versus one flexible query endpoint.", "MEDIUM", [],
`REST: resources and standard HTTP caching, simple tooling, but over- or under-fetching. GraphQL: the client asks for exactly the fields it needs in one request, but caching, rate limiting and N+1 queries need more care. For a straightforward CRUD API, REST is usually the simpler choice.`),
        q("safe-validation", "Where should validation happen?", "At the edge, on the server, always.", "EASY", ["Security"],
`Client-side checks are for user experience only; **the server must validate every input** (shape, types, ranges) before it touches business logic, using a schema library such as Zod, and return a 422 with per-field messages. Never trust the client.`),
      ]),
    ],
  },
  {
    slug: "jwt-authentication",
    name: "JWT & Authentication",
    description: "Sessions, tokens, cookies and the security questions that go with them.",
    sections: [
      questions("Authentication questions with practical answers.", [
        q("what-is-a-jwt", "What is a JWT and how is it verified?", "A signed, base64url-encoded JSON token: header.payload.signature.", "EASY", ["JWT", "Security"],
`A JWT has three parts: **header** (algorithm), **payload** (claims such as §sub§, §exp§), **signature**. The server signs header+payload with a secret (HS256) or private key (RS256). To verify, it recomputes the signature and checks §exp§.

The payload is only **encoded, not encrypted**: anyone can read it, so never put secrets in it.`, ["What is the alg: none attack?", "HS256 vs RS256?"]),
        q("jwt-storage", "Where should the browser store a JWT?", "httpOnly cookies beat localStorage for XSS safety.", "MEDIUM", ["JWT", "Security"],
`**localStorage** is readable by any script, so an XSS bug leaks the token. An **httpOnly, Secure, SameSite cookie** cannot be read by JavaScript, but the browser sends it automatically, which brings **CSRF** risk, handled with SameSite=Lax/Strict and CSRF tokens for risky cases.`, ["Explain CSRF", "What does SameSite do?"]),
        q("jwt-revocation", "How do you revoke a JWT?", "You cannot, so make it short-lived or check a server-side record.", "HARD", ["JWT", "Security"],
`A signed JWT is valid until §exp§. Options: keep access tokens **short (5-15 min)** with a revocable **refresh token** stored hashed in the database; maintain a **denylist** of token ids; or tie each token to a **session row** and check it on each request (instant revocation, one lookup per request).`, [], ["access-and-refresh-tokens"]),
        q("refresh-token-rotation", "What is refresh-token rotation and reuse detection?", "Every refresh issues a new token and invalidates the old one.", "HARD", ["JWT", "Security"],
`On each refresh the server returns a **new** refresh token and marks the old one used. If an **already used** token appears again, someone copied it (the thief or the user is replaying), so the server revokes the whole session family and forces a new login.`, [], ["access-and-refresh-tokens"]),
        q("password-hashing", "How should passwords be stored?", "Slow, salted hashes: bcrypt, scrypt or argon2.", "EASY", ["Security"],
`Never store passwords or fast hashes (MD5, SHA-256). Use a **slow, salted** algorithm designed for passwords: **bcrypt**, scrypt or argon2. The cost factor makes brute force expensive and the per-password salt defeats rainbow tables. Compare with the library's constant-time function.`),
        q("session-vs-jwt", "Sessions vs JWT: how do you choose?", "Server-side state is simple and revocable; tokens scale statelessly.", "MEDIUM", ["JWT", "Security"],
`**Sessions**: an opaque id in a cookie, data in a store such as Redis. Easy to revoke, but each request needs the store. **JWT**: self-contained, so services can verify without a lookup, but hard to revoke.

A common hybrid (used in this project): a short JWT for access plus a server-side session for revocation.`),
        q("authn-vs-authz", "Authentication vs authorization (and RBAC)", "Who are you, versus what may you do.", "EASY", ["Security", "RBAC"],
`**Authentication** proves identity (login). **Authorization** decides access. **RBAC** assigns permissions to roles and roles to users. Check **permissions** in code (§can("entry.publish")§), not role names, so roles can change without touching the code.`),
      ]),
    ],
  },
];

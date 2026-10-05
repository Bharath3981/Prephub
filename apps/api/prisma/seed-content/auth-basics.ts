import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started";
const G2 = "2. Passwords and login";
const G3 = "3. Sessions and cookies";
const G4 = "4. JSON Web Tokens";
const G5 = "5. Access and refresh tokens";
const G6 = "6. Authorization";
const G7 = "7. OAuth and single sign-on";
const G8 = "8. Attacks and defences";
const G9 = "9. Authentication in PrepHub";

/** Authentication and JWT from zero, in learning order. */
export const authBasics: CategoryDef[] = [
  {
    slug: "jwt-authentication",
    name: "JWT & Authentication",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn authentication and authorization from the basics: passwords, sessions, JWTs, refresh tokens, roles and OAuth.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "auth-authentication-vs-authorization", "Authentication vs authorization", "Who are you, and what may you do?", ["Basics", "Authentication"],
`Two questions every secure app answers, in this order:

- **Authentication (authn)**: *Who are you?* The user proves their identity, usually with a password, a code or a passkey. Result: the system knows which account is calling.
- **Authorization (authz)**: *What are you allowed to do?* Given who you are, may you read this page, edit that record, delete users? Result: allow or deny.

Example: logging into a bank is authentication. Being able to see **your** account but not someone else's, and being unable to approve loans because you are not a manager, is authorization.

Mixing them up causes real bugs. A user who is **authenticated** is not automatically **authorized**: HTTP has separate codes for them. **401 Unauthorized** really means "not authenticated"; **403 Forbidden** means "authenticated, but not allowed".`, 3, ["authn-vs-authz"]),
          lesson(G1, "auth-factors-and-credentials", "Credentials and authentication factors", "Something you know, have, or are.", ["Basics", "Authentication"],
`A **credential** is what a user presents to prove who they are. Factors fall into three groups:

- **Knowledge** (something you know): a password, a PIN.
- **Possession** (something you have): a phone with an authenticator app, a hardware key, a code sent by SMS or email.
- **Inherence** (something you are): a fingerprint or face.

**Multi-factor authentication (MFA / 2FA)** combines **two or more different groups**: a password plus a code from an app. It blocks most account takeovers, because a stolen password alone is no longer enough.

Strength order for the second factor: hardware key / passkey > authenticator app (TOTP) > push approval > SMS (can be intercepted or SIM-swapped) . Always offer a safe **recovery** path (backup codes), and treat recovery as part of the security design, since attackers use it.`, 4),
          lesson(G1, "auth-stateless-http-and-identity", "How a website remembers you", "HTTP forgets everything, so something must carry your identity.", ["Basics", "HTTP"],
`HTTP is **stateless**: each request stands alone, and the server does not remember the previous one. Yet after you log in, every page knows who you are. How?

After a successful login the server gives the browser a **proof of identity** to send with **every later request**:

1. A **session id** (a random string) in a cookie. The server looks it up in its **session store** to find the user. *(stateful: the server remembers)*
2. A **token** (such as a **JWT**) that contains the user's identity, signed so it cannot be forged. The server only **verifies** it. *(stateless: the token carries the data)*

Both usually travel in a **cookie** or in an **§Authorization: Bearer§ header**. The next lessons cover each in detail. Whatever you choose, the proof must be **hard to guess, hard to steal, expirable and revocable**.`, 4, ["session-vs-jwt"]),

          // ------------------------------------------------------------------ 2. Passwords and login
          lesson(G2, "auth-storing-passwords", "Storing passwords safely", "Never store them: store a slow, salted hash.", ["Passwords", "Security"],
`If your database leaks, passwords must still be safe. So you never store the password; you store a **hash**.

- A **hash function** turns input into a fixed-length fingerprint, and **cannot be reversed**.
- A **salt** is a random value added **per password** before hashing, so identical passwords produce different hashes and **rainbow tables** (precomputed hashes) are useless.
- A **slow** algorithm makes guessing expensive. General-purpose hashes (MD5, SHA-1, SHA-256) are **far too fast**; use a **password hash**: **bcrypt**, **scrypt** or **argon2id**. They have a tunable **cost** you raise as hardware improves.

§§§js
import bcrypt from "bcryptjs";

const hash = await bcrypt.hash(password, 12);        // salt is generated and stored inside the hash
const ok = await bcrypt.compare(attempt, hash);      // constant-time comparison
§§§

Never log passwords, never email them, never put a maximum length so low that passphrases fail (72 bytes is bcrypt's own limit), and re-hash on login when the cost is outdated.`, 5, ["password-hashing", "password-security"]),
          lesson(G2, "auth-login-flow", "The login flow, step by step", "From the form to a session.", ["Passwords", "Authentication"],
`1. The user submits **email and password** over **HTTPS**.
2. The server **validates** the input and finds the user by email.
3. It **compares** the password with the stored hash (always run a comparison even if the user does not exist, so timing does not reveal accounts).
4. It checks the account is **active** and not **locked**.
5. On success it **creates a session or tokens** and sends them in **httpOnly cookies**; it records the login (time, IP, device).
6. On failure it returns a **generic** message ("Email or password is incorrect"), counts the failure, and may **lock or slow** the account.

§§§text
POST /auth/login  { email, password }
200  Set-Cookie: access_token=…; HttpOnly; Secure; SameSite=Lax
     { user: { id, name, role, permissions } }
§§§

Do **not** tell the visitor whether the email exists, and write an **audit event** for success and failure.`, 5, ["auth-account-lockout"]),
          lesson(G2, "auth-account-lockout", "Brute force, lockout and rate limiting", "Slow down people who guess.", ["Passwords", "Security"],
`Attackers try millions of passwords (**brute force**) or one common password against many accounts (**password spraying**) and reuse leaked pairs from other sites (**credential stuffing**).

Layered defences:
- **Rate limit** login by IP **and** by account.
- **Account lockout**: after N failures, lock for a few minutes (growing each time) rather than forever, otherwise attackers can lock real users out.
- **Generic errors** and consistent response time.
- **Check passwords against breached lists** (Have I Been Pwned's k-anonymity API) when users choose one.
- **MFA** makes stolen passwords useless.
- **Alerts**: notify users of new-device logins and repeated failures.
- **CAPTCHA** or proof-of-work after suspicious activity, as a last resort.

Record every attempt in the **audit log**; patterns show up there first.`, 4, ["rate-limit-vs-lockout"]),
          lesson(G2, "auth-password-reset", "Password reset and invitations", "Emailed one-time links, done safely.", ["Passwords", "Security"],
`A reset (or an **invite** for a new staff account) emails a link. That link is a **password** in disguise, so treat it like one:

1. Generate a **long random token** (at least 32 bytes from a cryptographic generator).
2. Store only its **hash**, with an **expiry** (30-60 minutes for resets, longer for invites) and the user id. If the database leaks, the tokens are useless.
3. Email the link containing the raw token. Never show whether the email exists: always answer "If that account exists, we sent an email".
4. When used: check the hash and expiry, set the new password, **mark the token used** (single use), and **end all existing sessions** for that user.
5. Send a "your password was changed" email.

Let the user **choose their own password** through the link; an admin should never set or know it. Rate limit the request endpoint to prevent email bombing.`, 5, ["password-security"]),
          lesson(G2, "auth-mfa-and-passkeys", "MFA, TOTP and passkeys", "Stronger proof than a password alone.", ["Passwords", "Security"],
`**TOTP** (time-based one-time password): the server and an authenticator app share a **secret** (set up with a QR code). Both compute a 6-digit code from the secret and the current 30-second time window, so the server can verify the code without any network call to the phone. Store the secret **encrypted**, accept a small time drift, and give the user **backup codes**.

**SMS/email codes** are easy but weaker (SIM swap, intercepted mail).

**Passkeys (WebAuthn / FIDO2)** replace the password with a **public-key pair**: the private key stays on the device (protected by a fingerprint or PIN), the server stores the **public key**. Logging in means the device **signs a challenge** from the server. Passkeys are **phishing-resistant** (bound to your site's domain) and nothing secret is stored on the server.

Plan for the future: design your user model so a user can have **several credentials** (password, passkey, TOTP) rather than one password column.`, 5),

          // ------------------------------------------------------------------ 3. Sessions and cookies
          lesson(G3, "auth-cookies-in-depth", "Cookies and their security flags", "HttpOnly, Secure, SameSite, Path and expiry.", ["Cookies", "Security"],
`A **cookie** is a small piece of data the server asks the browser to store (§Set-Cookie§) and then send back with matching requests (§Cookie§).

§§§http
Set-Cookie: access_token=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=900
§§§

The flags that matter:
- **§HttpOnly§**: JavaScript on the page **cannot read** the cookie, so an XSS bug cannot steal it. Always set it for session and token cookies.
- **§Secure§**: only sent over **HTTPS**.
- **§SameSite§**: **Strict** (never sent on cross-site requests), **Lax** (sent on top-level navigation like clicking a link, not on cross-site POST or embedded requests: the sensible default), **None** (always sent; requires Secure).
- **§Path§** and **§Domain§**: limit where the cookie is sent. A refresh-token cookie can be restricted to §Path=/api/v1/auth§ so it travels only to the auth endpoints.
- **§Max-Age§ / §Expires§**: lifetime; without it the cookie dies with the browser session.

Prefix names with §__Host-§ for extra protection (forces Secure, Path=/, no Domain).`, 5),
          lesson(G3, "auth-server-side-sessions", "Server-side sessions", "A random id in a cookie, the data on the server.", ["Sessions"],
`With **sessions** the cookie holds only a **random session id**; the real data (user id, role, login time) lives on the server in a **session store**.

§§§text
Browser                          Server
  │  POST /login ─────────────▶  verify password
  │  ◀── Set-Cookie: sid=9fA…    store { sid → userId, expires } in the session store
  │  GET /profile (Cookie: sid) ▶ look up sid → userId → respond
§§§

Strengths: **instant revocation** (delete the session and the user is out), nothing sensitive in the browser, tiny cookie.
Costs: a **lookup on every request**, and the store must be shared and fast when you run several servers: use **Redis** (or the database) rather than memory.

Good practice: generate ids with a cryptographic random generator (at least 128 bits), **regenerate the id on login** (prevents **session fixation**), set an **idle timeout** and an **absolute maximum** lifetime, and delete sessions on logout and password change.`, 5, ["session-vs-jwt"]),
          lesson(G3, "auth-logout-and-revocation", "Logging out and revoking access", "Making \"signed out\" really mean it.", ["Sessions", "Security"],
`Logging out must do more than hide a button.

- **Server sessions**: delete the session row; the id is dead immediately.
- **Token systems**: clear the cookies **and** invalidate the refresh token on the server; short-lived access tokens then expire by themselves. (Pure stateless JWTs cannot be revoked before expiry: see the JWT lessons.)
- **Log out everywhere**: revoke every session of the user (after a password change, a suspected theft, or an admin action).
- **List devices**: show active sessions (browser, IP, last used) and let users end any of them.
- **Disabled accounts** must lose access at once: that is why many systems check the session record on each request, accepting one cheap lookup in exchange for instant revocation.
- Expire **idle** sessions, and cap the **total** lifetime so a stolen session cannot live forever.

Always return success from logout even if the session was already gone.`, 4, ["jwt-revocation"]),
          lesson(G3, "auth-remember-me", "\"Remember me\" and long-lived logins", "Stay signed in without staying vulnerable.", ["Sessions"],
`Users do not want to log in every 15 minutes. The pattern is **a short-lived credential plus a long-lived, revocable one**:

- A **session cookie or access token** that lasts minutes to hours.
- A **long-lived refresh / remember-me token** (days to weeks) stored **hashed** in the database, bound to a device, **rotated on use** and revocable.

When the short credential expires the app silently trades the long one for a new pair. If the long token is stolen, **rotation and reuse detection** reveal it (the next lesson set explains how).

Rules: make "remember me" **opt-in**, put the long-lived token in an **httpOnly, Secure, narrow-Path** cookie, ask for the **password again** before sensitive actions (change email, delete account), and let users see and end remembered devices.`, 4),

          // ------------------------------------------------------------------ 4. JWT
          lesson(G4, "auth-what-is-a-jwt", "What is a JWT?", "A signed, self-contained token: header.payload.signature.", ["JWT"],
`A **JSON Web Token (JWT, pronounced "jot")** is a compact string with three parts separated by dots:

§§§text
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiI0MiIsImV4cCI6MTc2MDAwMDAwMH0 . 8Kx3…
      header                         payload                       signature
§§§

- **Header**: the algorithm (§{ "alg": "HS256", "typ": "JWT" }§).
- **Payload**: **claims**, statements about the user and the token (§sub§, §exp§, a role).
- **Signature**: computed over header and payload with a **secret or private key**.

Each of the first two parts is just **base64url-encoded JSON**: anyone can **decode and read** them. The signature proves the token was **issued by someone with the key** and **not modified**.

So: a JWT is **signed, not encrypted**. Never put secrets or sensitive personal data in it. The server **verifies** the signature and the expiry; it does not need to look anything up, which is why JWTs suit **stateless** APIs and **service-to-service** calls.`, 5, ["what-is-a-jwt"]),
          lesson(G4, "auth-jwt-claims", "JWT claims", "sub, iss, aud, exp, iat and your own fields.", ["JWT"],
`The payload is a set of **claims**. Standard (registered) ones:

- **§sub§** (subject): who the token is about, usually the user id.
- **§iss§** (issuer): who created it. **§aud§** (audience): who it is meant for. Verify both.
- **§exp§** (expiration time): after this moment the token is invalid. **Always set it.**
- **§iat§** (issued at), **§nbf§** (not before).
- **§jti§** (JWT id): a unique id, handy for a revocation list.

§§§json
{ "sub": "usr_42", "iss": "https://api.example.com", "aud": "web-app",
  "iat": 1760000000, "exp": 1760000900, "role": "EDITOR" }
§§§

Add **custom claims** sparingly (role, tenant id): each one makes the token bigger (it travels on every request) and can go **stale** until the token expires (a role removed at noon is still in the token until it expires). Keep tokens small and put volatile data in the database.`, 4),
          lesson(G4, "auth-jwt-signing", "Signing: HS256 vs RS256", "Shared secret or public/private key pair.", ["JWT", "Security"],
`The signature algorithm decides **who can create** and **who can verify** tokens.

- **HS256** (HMAC + SHA-256, **symmetric**): one **shared secret** both signs and verifies. Simple and fast. Every service that can verify can also **forge** tokens, so use it when one service both issues and checks (a single API).
- **RS256 / ES256** (**asymmetric**): the issuer signs with a **private key**; everyone verifies with the **public key** (often published as a **JWKS** endpoint). Services can verify without being able to forge. Choose this for several services, third-party verification, and identity providers.

Practical rules:
- Use a **long, random** secret (at least 32 bytes), kept in a secrets manager, never in the repo.
- **Rotate keys**: put a key id (§kid§) in the header so old and new keys work during the switch.
- Pin the **expected algorithm** when verifying (next lesson explains why).

§§§js
import jwt from "jsonwebtoken";
const token = jwt.sign({ sub: user.id }, secret, { algorithm: "HS256", expiresIn: "15m", issuer: "api", audience: "web" });
const claims = jwt.verify(token, secret, { algorithms: ["HS256"], issuer: "api", audience: "web" });
§§§`, 5),
          lesson(G4, "auth-verifying-jwts-correctly", "Verifying JWTs correctly", "The mistakes behind famous JWT vulnerabilities.", ["JWT", "Security"],
`A JWT is only as safe as the code that checks it. Always:

1. **Verify the signature** with a trusted key (decoding is not verifying!).
2. **Pin the algorithm** (§algorithms: ["HS256"]§). Never trust the token's own §alg§ header:
   - **§alg: none§ attack**: the attacker sets the algorithm to "none", removes the signature, and a naive library accepts it.
   - **Key confusion**: the attacker switches RS256 to HS256 and signs with the **public key** as if it were a secret.
3. **Check §exp§** (and §nbf§), **§iss§** and **§aud§**.
4. **Reject** tokens of the wrong **type** (an access token must not be accepted where a refresh token is expected).
5. Read claims **only after** verification; **do not** use the data in an unverified token.
6. Keep your JWT library **updated**.

If a token is invalid, expired or malformed, return the same **401** without detail about why.`, 5, ["what-is-a-jwt"]),
          lesson(G4, "auth-where-to-store-tokens", "Where to store tokens in the browser", "httpOnly cookies versus localStorage, with the trade-offs.", ["JWT", "Security"],
`**localStorage / sessionStorage**
- Easy to use from JavaScript and to send as a header.
- **Any script on the page can read it**, so one **XSS** bug (or one malicious dependency) leaks the token. A stolen token works from anywhere until it expires.

**httpOnly, Secure, SameSite cookie**
- **JavaScript cannot read it**, so XSS cannot exfiltrate it (an attacker can still make requests from the victim's browser while the page is open, but cannot take the token away).
- The browser attaches it automatically, which brings **CSRF** risk: defend with **SameSite=Lax/Strict**, CSRF tokens for risky actions, and Origin checks.

**In memory** (a JavaScript variable): safest from storage theft, but lost on reload (you refresh from a cookie).

A solid default for a website with its own API: **httpOnly cookies** for both tokens, the refresh cookie restricted by **Path**, and a **same-origin proxy** so cookies are first-party. For mobile apps use the platform's secure storage (Keychain / Keystore).`, 5, ["jwt-storage"]),
          lesson(G4, "auth-jwt-pitfalls", "JWT pitfalls and when not to use them", "Revocation, size, staleness and over-use.", ["JWT"],
`JWTs are popular, and often over-used. Know the costs:

- **Cannot be revoked early** (it is valid until §exp§ on its own). Fixes: short lifetimes, a **denylist** of §jti§, or checking a **server-side session** (which brings back the lookup).
- **Stale claims**: a role or permission baked into the token stays until it expires.
- **Size**: sent on **every request**; big payloads waste bandwidth and can exceed cookie limits (about 4 KB).
- **Readable by anyone**: do not include secrets or private data.
- **Easy to implement wrongly** (algorithm, expiry and audience checks).
- **Not a session**: for a single web app with its own database, plain **server-side sessions** are simpler and safer.

Good fits: **short-lived access tokens**, **service-to-service** calls, **identity tokens** from a provider, and **password-reset or email-verification links** that carry their own expiry. For everything else ask first: "do I need statelessness?".`, 4, ["session-vs-jwt", "jwt-revocation"]),

          // ------------------------------------------------------------------ 5. Access and refresh
          lesson(G5, "auth-access-and-refresh-tokens", "Access tokens and refresh tokens", "A short credential everywhere, a long one almost nowhere.", ["JWT", "Tokens"],
`Two tokens, two jobs:

- **Access token**: sent on **every API request**. Short-lived (5-15 minutes), usually a JWT. Because it is exposed so often, its short life limits the damage if it leaks.
- **Refresh token**: long-lived (days or weeks), sent **only** to the token endpoint to get a **new** access token. Stored **hashed** in the database, so it can be **revoked** and **rotated**.

§§§text
Login            → access (15 min) + refresh (30 days)
API call         → access
access expired   → POST /auth/refresh (with refresh) → new access + new refresh
Logout           → delete the refresh record
§§§

The user stays signed in for weeks, yet a stolen **access** token works for minutes, and a stolen **refresh** token can be detected and cut off. This is the core of modern token-based sign-in.`, 5, ["access-and-refresh-tokens"]),
          lesson(G5, "auth-refresh-rotation-and-reuse", "Refresh token rotation and reuse detection", "Every refresh replaces the token; replays reveal theft.", ["JWT", "Security"],
`**Rotation**: each refresh returns a **new** refresh token and marks the old one as **used**. A refresh token is therefore valid **once**.

**Reuse detection**: if a token that was **already used** shows up again, two parties hold copies: the real user and a thief. The server cannot tell which, so it **revokes the whole token family** (that session), forcing a new login. The thief's stolen token is dead, and the user simply logs in again.

§§§text
User  refresh(T1) → gets T2          (T1 marked used)
Thief refresh(T1) → T1 is already used → REVOKE the session, alert
§§§

Implementation notes:
- Store a **hash** of each refresh token with a **family/session id**, an expiry and a **used** flag.
- Do the rotation in one **transaction** so two simultaneous requests cannot both succeed.
- Allow a short **grace window** or serialise refreshes on the client so a legitimate retry or two parallel tabs do not look like theft.`, 5, ["refresh-token-rotation"]),
          lesson(G5, "auth-silent-refresh-in-the-browser", "Silent refresh in the browser", "Renew the session without bothering the user.", ["JWT", "Frontend"],
`When the access token expires, the next API call returns **401**. A good client then:

1. Calls **§POST /auth/refresh§** (the browser attaches the refresh cookie).
2. If it succeeds, **retries** the original request once.
3. If it fails, sends the user to the **login page** (remembering where they were, safely).

Two details decide whether it works:

- **Single flight**: if five requests fail at the same moment, only **one** refresh must run; the others wait for its result. With rotation, five parallel refreshes would look like **token reuse** and revoke the session.
- **Do not loop**: never retry the login, refresh or logout calls themselves.

Also validate any **§?next=§** redirect so it can only point to a path on your own site (an **open redirect** otherwise lets attackers bounce users to a phishing page after login).`, 5),
          lesson(G5, "auth-token-lifetimes", "Choosing token lifetimes", "Balancing safety and convenience.", ["JWT", "Design"],
`There is no universal number; think in terms of **damage window** versus **annoyance**.

- **Access token**: 5-15 minutes. The shorter it is, the less a leak is worth, at the cost of more refresh calls.
- **Refresh token**: days to a few weeks, with an **absolute maximum** (for example 30-90 days), after which a password is required again. Consider an **idle timeout** (unused for 14 days = expired).
- **Password-reset and invite links**: 30-60 minutes for resets, a few days for invites; single use.
- **Email-verification links**: 24 hours.
- **High-risk actions**: require a **fresh login** (re-enter the password or MFA) even inside a valid session.

Make lifetimes **configuration**, not constants in code, and log refreshes so you can see how often tokens are renewed and spot abuse.`, 3),

          // ------------------------------------------------------------------ 6. Authorization
          lesson(G6, "auth-rbac", "Role-based access control (RBAC)", "Roles group permissions; users get roles.", ["Authorization", "RBAC"],
`**RBAC** assigns **permissions** to **roles**, and **roles** to users.

§§§text
Role EDITOR  → entry.create, entry.edit, entry.publish
Role ADMIN   → everything, plus user.manage, role.manage
User Ada     → EDITOR
§§§

Why it works: adding a person means choosing a role, not editing dozens of rules; audits can answer "who may publish?".

Design tips:
- Check **permissions** in code (§can("entry.publish")§), **never role names** (§if (role === "admin")§). New roles then need no code change.
- Define permissions **in code** (they are tied to features); keep **roles and their mapping in the database** so admins can edit them without a deploy.
- Prefer **few, meaningful** permissions per resource and action.
- Add **guards against escalation**: you cannot grant a permission you do not hold, change someone with more power than you, or remove the last administrator.`, 5, ["rbac-permissions"]),
          lesson(G6, "auth-object-level-authorization", "Checking ownership of each object", "Having a permission is not enough: is it your record?", ["Authorization", "Security"],
`A user may have the permission "edit orders", yet must edit only **their own** orders. Missing this check is **BOLA / IDOR** (broken object-level authorization), the most common serious API flaw.

§§§js
// Vulnerable: trusts the id in the URL
const order = await db.order.findUnique({ where: { id: req.params.id } });

// Safe: the ownership condition is part of the query
const order = await db.order.findFirst({ where: { id: req.params.id, userId: req.user.id } });
if (!order) throw new NotFoundError("Order");
§§§

Habits:
- Put the **owner / tenant** in the **query**, so a wrong id simply finds nothing.
- Return **404** (not 403) when the caller must not know the record exists.
- Never accept **user ids or roles from the request body** for the acting user: take them from the verified token or session.
- For multi-tenant apps, scope **every** query by tenant.
- **Test it**: log in as user A and request user B's ids.`, 5, ["rest-authorization"]),
          lesson(G6, "auth-abac-and-policies", "Beyond roles: attributes and policies", "When \"what may you do\" depends on context.", ["Authorization"],
`Roles are coarse. Sometimes the rule is "managers may approve expense reports **under 1,000** from **their own team**, **during business hours**". That depends on **attributes** of the user, the resource and the situation: **ABAC** (attribute-based access control).

Approaches:
- **Policy functions** in code: §canApprove(user, report)§ returning true or false, called from services. Simple and testable.
- **Policy engines** (OPA, Cedar, Casbin) that evaluate rules written in a policy language, keeping authorization out of business code.
- **Relationship-based** access (Zanzibar-style: "viewer of this document", "member of this team") for sharing features like Google Docs.

Start with RBAC plus object-level checks. Move to policies only when rules genuinely depend on attributes. Whatever the model, keep **one place** where decisions are made and **log denials**.`, 4),
          lesson(G6, "auth-guards-in-express", "Authentication and permission middleware", "protect and authorize, in order.", ["Authorization", "Express"],
`Two small middlewares express most of an API's security rules:

§§§js
// 1. protect: who is calling? (401 if nobody)
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies.access_token;
  if (!token) throw new UnauthorizedError();
  const claims = verifyAccessToken(token);                       // signature, exp, iss, aud, algorithm
  req.auth = await loadUserAndSession(claims);                   // also checks the session and the account status
  next();
});

// 2. authorize: may they do this? (403 if not)
export const authorize = (permission) => (req, res, next) => {
  if (!req.auth.permissions.includes(permission)) throw new ForbiddenError();
  next();
};

router.delete("/entries/:id", protect, authorize("entry.delete"), validate(...), controller.remove);
§§§

Order matters: **authenticate → authorize → validate → handle**. Apply §protect§ to a whole router so a new route is protected **by default**, and open specific public routes deliberately.`, 4),

          // ------------------------------------------------------------------ 7. OAuth
          lesson(G7, "auth-oauth2-basics", "OAuth 2.0 in plain words", "Letting an app act on your behalf without your password.", ["OAuth"],
`**OAuth 2.0** is a framework for **delegated authorization**: "let this app read my calendar" without giving it my password.

Roles:
- **Resource owner**: the user.
- **Client**: the app that wants access.
- **Authorization server**: where the user logs in and approves (Google, GitHub, Auth0).
- **Resource server**: the API that holds the data.

The result is an **access token** with limited **scopes** (§calendar.read§) that the client sends to the resource server, plus often a **refresh token**. The user can **revoke** the grant at any time.

Important: OAuth 2.0 by itself is about **authorization**, not login. To learn **who** the user is, use **OpenID Connect** (next lessons).`, 4),
          lesson(G7, "auth-authorization-code-pkce", "Authorization Code flow with PKCE", "The recommended flow for web, mobile and single-page apps.", ["OAuth", "Security"],
`The **authorization code flow** keeps tokens out of the browser's address bar:

1. The app redirects the user to the provider with a **client id**, requested **scopes**, a **state** value and a **code challenge**.
2. The user logs in and **approves**.
3. The provider redirects back with a short-lived, one-time **authorization code**.
4. The app **exchanges the code** (plus the matching **code verifier**) at the token endpoint for tokens.

**PKCE** (Proof Key for Code Exchange) adds the challenge and verifier: a random secret created per login attempt, so a stolen code is useless to anyone who lacks the verifier. It is required for apps that **cannot keep a secret** (SPAs, mobile) and recommended for all.

Always check **§state§** on return (stops CSRF), use **exact redirect URIs**, and prefer this flow over the old **implicit** flow (deprecated) and the **password** grant (do not use).`, 5),
          lesson(G7, "auth-openid-connect-and-sso", "OpenID Connect and single sign-on", "Logging in with Google, Microsoft or your company account.", ["OAuth", "SSO"],
`**OpenID Connect (OIDC)** is a thin layer on top of OAuth 2.0 that adds **authentication**: besides the access token the provider returns an **ID token**, a **JWT** that says who the user is (§sub§, §email§, §name§) and how and when they logged in.

You **verify** the ID token (signature via the provider's **JWKS**, §iss§, §aud§ = your client id, §exp§, the **nonce**) and then create **your own session** for that user.

**Single sign-on (SSO)**: one login gives access to many apps. Companies use **OIDC** or **SAML** (an older XML-based standard) with a central identity provider (Okta, Azure AD, Google Workspace). Benefits: one place to enforce MFA, onboard and **offboard** people.

Gotchas: match users by the provider's stable **§sub§**, not just email (emails change and can be unverified); decide how to **link** a social login to an existing password account; plan **account recovery** when a provider is unavailable.`, 5),
          lesson(G7, "auth-api-keys-and-service-auth", "API keys and service-to-service authentication", "Credentials for programs, not people.", ["Authentication", "API"],
`Not every caller is a person. For programs:

- **API keys**: a long random string identifying an application or customer. Send in a **header** (§Authorization: Bearer …§ or §X-API-Key§), **never in the URL** (URLs end up in logs). Store only a **hash** of it, show the key **once**, allow **several keys**, **scopes**, **rotation** and **revocation**, and track **last used**.
- **OAuth client credentials flow**: a backend service exchanges its **client id and secret** for a short-lived access token with scopes. Better than a static key because tokens expire.
- **JWTs between services**: signed with asymmetric keys so each service can verify without sharing secrets.
- **mTLS** (mutual TLS): both sides present certificates: strong, common inside service meshes.
- **Cloud identity** (AWS IAM roles): services get **temporary credentials** automatically; avoid long-lived keys.

Principle: **least privilege**, short lifetimes, no secrets in code or logs.`, 4),

          // ------------------------------------------------------------------ 8. Attacks
          lesson(G8, "auth-xss-and-token-theft", "XSS and token theft", "Why where you store credentials matters.", ["Security", "XSS"],
`**Cross-site scripting (XSS)** means an attacker's JavaScript runs inside **your** page (through unsanitised user content, a compromised dependency or an injected ad). That script can read anything the page can: **localStorage**, **non-httpOnly cookies**, the DOM, form fields.

Reducing the impact:
- Keep credentials in **httpOnly cookies** so the script **cannot read** them.
- **Prevent XSS**: escape output (frameworks do by default), **sanitise** any HTML you must render with an allowlist, avoid §innerHTML§ and §dangerouslySetInnerHTML§ with untrusted data.
- A strict **Content-Security-Policy** limits where scripts may load from.
- **Audit dependencies**; remove what you do not need.
- **Short-lived access tokens** and **rotating refresh tokens** shrink what a theft is worth.

Remember: httpOnly stops **stealing** the cookie, but an XSS script can still **make requests as the user** while the page is open: preventing XSS remains the real fix.`, 4),
          lesson(G8, "auth-csrf-in-depth", "CSRF in depth", "Forged requests that ride on your cookies.", ["Security", "CSRF"],
`**CSRF**: while you are logged in to bank.com, a malicious page makes your browser send §POST bank.com/transfer§. The browser **automatically attaches your cookie**, so the bank cannot tell it from a real request.

Defences, strongest combination first:
1. **§SameSite=Lax§ (or Strict)** cookies: the browser does not send them on cross-site POSTs. This alone blocks most CSRF in modern browsers.
2. **Never change state on GET**, so Lax cookies on top-level navigations cannot trigger actions.
3. **CSRF tokens**: a random value in the page that must be sent back in a header or hidden field (the **synchroniser token** or **double-submit cookie** pattern).
4. **Check the §Origin§ / §Referer§** header against your own site.
5. Require a **custom header** (§X-Requested-With§) or JSON content type that simple forms cannot send.

APIs that authenticate with an **Authorization header** (not cookies) are not CSRF-prone, because the browser never adds that header by itself.`, 4, ["rest-cors-and-csrf"]),
          lesson(G8, "auth-user-enumeration-and-open-redirects", "Enumeration, open redirects and other login traps", "Small leaks that help attackers.", ["Security"],
`- **User enumeration**: "No account with that email" vs "Wrong password" tells attackers which emails exist. Use **identical messages and timing** for login, signup ("check your email"), and reset.
- **Open redirect**: §/login?next=https://evil.com§ sends users to a look-alike site right after login. Only accept **relative paths on your own site** (starting with a single §/§, not §//§ or §/\\§).
- **Session fixation**: always issue a **new** session id when a user logs in.
- **Missing logout on password change**: end all other sessions.
- **Verbose errors**: stack traces and SQL in responses help attackers; log them instead.
- **Weak reset links**: guessable tokens, no expiry, reusable.
- **Trusting client data**: roles or user ids from the request body.
- **Default or shared credentials**, secrets in the repository.
- **HTTP instead of HTTPS**, missing **HSTS**.`, 4),
          lesson(G8, "auth-security-checklist", "An authentication security checklist", "Review your login system against this list.", ["Security"],
`**Passwords**: bcrypt/argon2id, breached-password check, no composition-rule nonsense, MFA available.
**Login**: generic errors, rate limiting, lockout with growth, audit log, new-device alerts.
**Sessions/tokens**: httpOnly + Secure + SameSite cookies; short-lived access tokens; hashed, rotating refresh tokens with reuse detection; absolute and idle expiry; logout and revoke-all.
**JWT**: pinned algorithm, checked exp/iss/aud, strong secret or asymmetric keys, key rotation, no secrets in payload.
**Authorization**: permissions not role names, object-level checks, deny by default, escalation guards, server-side enforcement.
**Recovery**: single-use, expiring, hashed reset tokens; end sessions after reset; notify the user.
**Transport and headers**: HTTPS, HSTS, helmet, strict CORS, CSP.
**Operations**: secrets in a manager, structured audit logs without secrets, monitoring and alerts, dependency updates, tests for the unhappy paths.`, 4),

          // ------------------------------------------------------------------ 9. In PrepHub
          lesson(G9, "prephub-login-and-sessions", "PrepHub: how login works", "Cookies, sessions and the checks on every request.", ["Authentication", "JWT"],
`PrepHub's login follows the patterns above:

- The password is checked against a **bcrypt hash**. Repeated failures **lock** the account for a while. Messages are generic. Every attempt writes an **audit event**.
- On success the API creates a **session row** and sets two **httpOnly** cookies: a **15-minute JWT access token** and an opaque **refresh token** (only its **hash** is stored), whose cookie is limited to §Path=/api/v1/auth§.
- On **every request**, §protect§ verifies the JWT **and** loads the session and the user, so disabling an account or ending a session takes effect **immediately** (the price is one lookup per request).
- The website and API share one origin through a **rewrite**, so the cookies are first-party and **CORS** is not needed.
- The login page accepts a §?next=§ path only if it is a safe local path.`, 5, ["jwt-cookie-authentication"]),
          lesson(G9, "prephub-refresh-and-revocation", "PrepHub: refresh rotation and reuse detection", "How the long-lived token is protected.", ["JWT", "Security"],
`The refresh token is **rotated on every use**: §POST /auth/refresh§ returns a new pair and marks the old refresh record used, inside a **transaction**. If a **used** token is presented again, the API treats it as **theft**: the whole session is revoked and the event is audited.

In the browser the client uses **single flight**: when several requests get a 401 together, **one** refresh runs and the others wait for it, so legitimate parallel requests never look like reuse.

Other revocation paths: **logout** (deletes the session), **log out everywhere** and **disable account** (admin actions), and **password change** (ends the user's other sessions). The account page lists active sessions with device and last-used time, and lets the user end any of them.`, 4, ["auth-refresh-rotation-and-reuse"]),
          lesson(G9, "prephub-permissions-and-roles", "PrepHub: permissions, roles and guards", "RBAC with safety rules.", ["Authorization", "RBAC"],
`Permissions such as §entry.publish§ and §user.manage§ are **defined in code**. **Roles** (Admin, Editor, and custom ones) and their permission lists live in the **database**, and admins edit them in the console.

Routes are guarded with §protect§ then §authorize("permission")§: the code never checks a role name. The web menu hides what a user cannot use, but the API enforces every call.

Safety rules in the Management API:
- You cannot hand out or edit **permissions you do not hold**.
- You cannot act on someone with **more permissions** than you, or on **yourself** (no self-demotion or self-disable).
- Built-in roles can only **gain** permissions.
- Changes that could remove the **last user manager** run under a database **advisory lock**, so two admins cannot race each other into a lockout.
- Hidden or unavailable records answer **404**, not 403.`, 5, ["auth-rbac", "rbac-permissions"]),
          lesson(G9, "prephub-invites-resets-and-audit", "PrepHub: invites, resets and the audit trail", "Emailed links through a queue, and an append-only log.", ["Passwords", "Auditing"],
`Admins **invite** staff; they never choose passwords. The invite (and a forgotten-password request) creates a **random token** whose **hash** is stored with an expiry. The email is sent by a **background job** through a **queue** with retries, so requests stay fast; in development the link is written to the server log instead of being emailed.

Using the link sets the new password, **consumes the token**, and ends the user's other sessions. The forgot-password endpoint always answers the same way, so it cannot be used to discover accounts.

Everything important (logins, failures, role changes, publishing) writes an **audit row** (actor, action, target, before/after, IP, request id) through the queue. A **database trigger** makes that table **append-only**, so history cannot be edited. Admins read it with filters and cursor pagination.`, 5, ["password-security", "audit-log"]),
        ],
      },
    ],
  },
];

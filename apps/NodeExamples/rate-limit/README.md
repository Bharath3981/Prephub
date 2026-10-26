# Rate limiting: a fixed-window limiter

Interview question: **API rate limiting: algorithms, in-memory vs Redis, 429 + Retry-After**
(`docs/NODE-INTERVIEW-QUESTIONS.md`, #6). Run from `apps/NodeExamples`. No dependencies.

| Script | What it does |
|---|---|
| `yarn rate-limit:demo` | sends 65 requests (60 pass, 5 get 429), then shows a small window resetting |
| `yarn rate-limit:server` | `GET http://localhost:3100/user` returns a dummy user; the 61st request in a minute gets 429 |

Files: `limiter.mjs` (the algorithm, about 30 lines), `server.mjs` (one endpoint), `demo.mjs`.

## How it works

1. Identify the client: here the IP address (`req.socket.remoteAddress`).
2. Keep `{ count, resetAt }` per client. The first request starts a window of 60 seconds.
3. Each request adds 1 to `count`. If `count > 60`, answer **429** with `Retry-After` (seconds until `resetAt`).
4. When `resetAt` has passed, the next request starts a new window and the count starts again at 1.

Responses carry `RateLimit-Limit` and `RateLimit-Remaining` so clients can slow down early.

## Limits of this version (what the interview follow-ups are about)

- **Boundary burst:** 60 requests at the end of one window plus 60 at the start of the next is 120 in a few seconds. Sliding window or token bucket fixes it.
- **In-memory:** each server process counts alone, and a restart forgets everything. With 4 instances the real limit is 240. A shared store (Redis `INCR` + `EXPIRE`, or a Lua script) fixes it.
- **Behind a proxy**, `remoteAddress` is the proxy. Real apps set Express `trust proxy` and use `req.ip`.
- **One IP can be many users** (an office network). Prefer a user id or API key when logged in.

## Interview questions

1. Why is there no race condition between reading and increasing the count here, and why would there be one with Redis `GET` then `SET`?
2. What does `Retry-After` tell the client, and how should a client react to a 429?
3. How would you change this to a token bucket?
4. Why does the sweeper timer call `unref()`?

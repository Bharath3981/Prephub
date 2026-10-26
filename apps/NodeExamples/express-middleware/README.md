# How Express middleware works: a mini Express

Interview question: **How does Express middleware work internally? (build a mini Express)**
(`docs/NODE-INTERVIEW-QUESTIONS.md`, #4). Run from `apps/NodeExamples`: `yarn express-middleware:demo`.

`mini-express.mjs` is the whole idea in about 40 lines. `demo.mjs` sends five requests through it.

## The idea

1. `app.use(fn)` and `app.get(path, fn)` only push a layer into **one ordered list**.
2. For each request, `next()` walks that list from the top, one layer at a time.
3. A layer that does not match (other URL or method) is skipped.
4. A layer can **answer** (`res.end`), which stops the chain, or call **`next()`**, which goes on.
5. `next(err)`, or a `throw`, switches to **error mode**: normal layers are skipped, and only functions with **4 parameters** `(err, req, res, next)` run.
6. If the list runs out: 404, or 500 when there was an error.

## What the demo prints

| Request | Result | Why |
|---|---|---|
| `/hello` | 200 `hello` | logger calls `next()`, the route answers |
| `/admin`, no token | 401 | the auth layer answers and does not call `next()` |
| `/admin`, with token | 200 | auth calls `next()`, the route answers |
| `/boom` | 500 | the route throws, the 4-parameter handler answers |
| `/nothing` | 404 | the list ran out |

## Differences from real Express (4.x)

- Real Express matches paths with patterns (`/users/:id`), mounts routers under a prefix, and has `next('route')`.
- It builds `res.json`, `res.status`, `req.params` and more onto the request and response.
- It ends with the `finalhandler` package instead of a plain `res.end`.
- Express 4 ignores a returned promise, so an `async` handler that rejects needs `.catch(next)`; Express 5 does it for you.

## Interview questions

1. How does Express know a function is an error handler?
2. What happens if a middleware neither answers nor calls `next()`?
3. What happens if `next()` is called twice?
4. Why must the error handler be registered last?
5. Why does the 404 handler have 3 parameters and the error handler 4?

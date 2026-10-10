# Case study: memory growth with `cacheComponents` (Next.js 16.3.0 to 16.3.4)

Written 2026-10-09. Origin: a previous project on ECS with `cacheComponents: true` where memory grew with every navigation until
the task ran out of memory and restarted.

## Verdict
A real Next.js bug, not application code, fixed in **16.3.5** (released 2026-09-11). Affected: **16.3.0, 16.3.1, 16.3.2, 16.3.3, 16.3.4**
(not 16.2.x). It needs `cacheComponents: true`, production, and a `"use cache"` fill that runs while the request is dynamic.

## What the bug is
In `dist/server/use-cache/use-cache-wrapper.js` a `"use cache"` fill builds a composite abort signal:

- **16.2.12 (no leak):** `AbortSignal.any([dynamicAccessAbortSignal, outerWorkUnitStore.renderSignal, timeoutAbortController.signal])`.
  When the render ended, `renderSignal` aborted and the composite was released.
- **16.3.0 to 16.3.4 (leak):** `renderSignal` was removed from the list (PR #96426 per the reporter). On the normal success path
  the timer is cleared and nothing aborts, so the composite is never released. Node keeps unreleased composite signals alive
  (`gcPersistentSignals`), and React's listener on them pins the request scope: the request, the response, the rendered HTML,
  and stack frames. About 2 MiB stayed in memory for every request.
- **16.3.5 (fixed):** after the fill finishes, the code now aborts its own controller to release React's listener:

```js
clearTimeout(timer);
const didTimeout = timeoutAbortController.signal.aborted;
if (dynamicAccessAbortSignal) {
  // Release React's listener from the composite signal.
  timeoutAbortController.abort();
}
if (didTimeout) { ... }
```
(Fix PR named in the issue: #97476, "Fix use cache prerender signal retention".)

## How it was reproduced (isolated scratch app, not PrepHub)
`cacheComponents: true`; `app/[slug]/page.js` with `generateStaticParams` returning one seed slug; a `"use cache"` function
returning about 565 KB per slug; a `<Suspense>` boundary around a component that awaits `headers()`. 300 distinct slugs requested
(4 in parallel). Heap read after two forced GCs (`--expose-gc` plus a small probe), every 50 requests. Node 22.13.1.

| Next.js | After 50 slugs | After 150 | After 300 | Trend |
|---|---|---|---|---|
| 16.3.4 | 116 MB heap | 295 MB | **563 MB** (+175 MB buffers) | Linear, about 1.8 MB heap and 0.6 MB buffers per request |
| 16.3.5 | 89 MB | 143 MB | **144 MB** | Flat once the 50 MB cache is full |
| 16.4.0 | 29 MB | 31 MB | **33 MB** | Flat |

Also measured in PrepHub (16.3.8, 660 distinct pages, 8 passes): heap after GC plateaued at about 162 MB.

## Lessons (also good interview points)
- Measure retained memory **after a forced GC**; raw RSS looks like a leak even when it is not.
- A request-per-navigation framework leaks per navigation: every `<Link>` click is a server request.
- Pin and track the framework version; read the release notes and issue tracker when behaviour changes after an upgrade.
- Mitigations while stuck on an affected version: upgrade; set `NODE_OPTIONS=--max-old-space-size` below the container limit
  (so V8 fails fast and predictably); monitor RSS; restart tasks gracefully before the limit.
- Other open issues to know: #99848 (default handler pins Buffer pool slabs, memory far above `cacheMaxMemorySize` on Node 26),
  #97424 (growth with nested `"use cache"` and distinct keys; closed without a visible fix).

Sources: vercel/next.js issues #97938, #97776, #97424, #99848 and discussion #88603; the published `use-cache-wrapper.js` of each version.

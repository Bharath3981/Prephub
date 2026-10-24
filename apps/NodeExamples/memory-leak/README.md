# Memory leak in a running Node service

Interview question: **Memory leaks in a Node service: causes, how to find and fix them (heap snapshots)**
(`docs/NODE-INTERVIEW-QUESTIONS.md`, #2). Run from `apps/NodeExamples`.

A small profile service (`server.mjs`) with a built-in traffic generator (about 200 requests/s). Start it and watch.
Every 2 seconds it forces a garbage collection and prints what is still in memory, so a leak shows as a staircase.

| Script | What happens |
|---|---|
| `yarn memory-leak:leaky` | `heapUsed` after GC climbs about 1.7 MB per second; after about 2.5 minutes (I measured 148 s) Node dies with `heap out of memory` (limit 256 MB) |
| `yarn memory-leak:fixed` | same traffic; `heapUsed` stays flat (about 15 MB) |
| `yarn memory-leak:inspect` | leaky version with `--inspect`, for Chrome DevTools |

Stop with Ctrl+C.

## The two leaks (marked in `server.mjs`)

1. **Unbounded cache:** `cache` is a `Map` that is never trimmed. User ids are random in a big range, so there are almost no cache hits and every request adds an 8 KB entry. Fix: an LRU cache with a maximum size (1000 entries).
2. **Listener never removed:** every request does `bus.on('config:changed', handler)` and the handler closes over `req`, so every request object stays alive. Node prints `MaxListenersExceededWarning` once: that warning is the hint. Fix: remove the listener when the response closes (`res.on('close', () => bus.off(...))`).

## How to read the output

```
time   requests   heapUsed(after GC)   rss      cache entries   listeners   change
  20s      3804     12.3 MB            78.8 MB        3800           3804    +0.6 MB
```

- `heapUsed(after GC)` is what the code still references. In a healthy service it goes up and down around a flat line.
- `rss` is everything the OS gave the process (it is larger and noisier).
- `cache entries` and `listeners` growing in step with `requests` point straight at the two leaks.

## Practice: find it with heap snapshots (three-snapshot technique)

1. `yarn memory-leak:inspect`, then open `chrome://inspect`, click **inspect**, go to the **Memory** tab.
2. Take **Snapshot 1** after about 10 seconds (warm-up).
3. Wait about 20 seconds, take **Snapshot 2**. Wait 20 more seconds, take **Snapshot 3**.
4. In Snapshot 3 choose **Objects allocated between Snapshot 1 and Snapshot 2**, or use the Comparison view. Sort by **# Delta**.
5. Look for constructors that keep growing: `Array` (the history numbers), `IncomingMessage` (the leaked `req`), closures.
6. Click one `IncomingMessage` and read **Retainers**: the path goes through the `EventEmitter` listener list. That is leak 2.

Without DevTools: `kill -USR2 <pid>` writes a `.heapsnapshot` file (the leaky script enables this) that you can load in DevTools later.

## Interview questions

1. Why do we force a GC before reading `heapUsed`?
2. The cache is "just a Map". Why is it a leak, and what makes an LRU different?
3. What does `MaxListenersExceededWarning` tell you, and why is raising the limit the wrong fix?
4. `rss` grows but `heapUsed` is flat. What do you check next?
5. What is the risk of taking a heap snapshot on a production instance?

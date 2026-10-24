# Event loop: phases and output order

Interview question: **Event loop: phases, `nextTick` vs microtasks vs `setImmediate` vs `setTimeout`, output order.**
Tracker: `docs/NODE-INTERVIEW-QUESTIONS.md`, question #1. No dependencies; Node 22 was used.

Run one file: `node event-loop/01-main-script-order.js` (or `yarn event-loop:1` from `apps/NodeExamples`).
`.js` = CommonJS, `.mjs` = ES module. The module type changes the order (see 06), so it is part of the lesson.

## The model in four lines

1. The main script runs first, then the middle part (all `nextTick`s, then all promises).
2. The loop then goes through: timers, pending, idle/prepare, poll, check, close (libuv `uv_run`).
3. After **each callback** (Node 11+), the middle part runs again.
4. Only poll can sleep; it waits at most until the next timer is due.

## The examples

| File | Shows | Output |
|---|---|---|
| `01-main-script-order.js` | all five schedulers from the main script | sync first, `nextTick`, promise, then timeout and immediate **in either order** (run it several times) |
| `02-inside-io-callback.mjs` | inside an I/O callback | `immediate`, then `timeout`, **always** |
| `03-nexttick-then-promises.js` | the middle part is not alternating | `T1 T2 T3 P1 P2 T4` |
| `04-after-each-callback.js` | drain after each callback | `timer 1`, tick, promise, `timer 2` |
| `05-starvation.js` | recursive `nextTick` starves timers, `setImmediate` does not | part 1 timer after the ticks; part 2 timer before the immediates end |
| `06-esm-order.mjs` | ES module flips the order | `sync`, `promise`, `nextTick` |
| `07-practice-quiz.js` | predict first, then run | see the answer below |

## Practice quiz answer (07)

`E G C D F` then `A B` (or `B A`).

- `E`, `G`: synchronous code; the async function runs synchronously up to its first `await`.
- `C`: the `nextTick` queue is drained first.
- `D`, `F`: promise queue in order; `F` is the continuation after `await null`, queued after `D`.
- `A`, `B`: timeout vs immediate from the main script is not guaranteed.

## Interview questions on this

1. Which runs first, `nextTick` or a resolved promise? (CommonJS: `nextTick`. ES module: the promise.)
2. `setTimeout(fn, 0)` vs `setImmediate` from the main script? From an I/O callback?
3. Is the drain after each callback or each phase? What changed in Node 11?
4. Why can recursive `nextTick` freeze a server but recursive `setImmediate` cannot?
5. Which phase can block, and for how long?

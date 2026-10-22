# JavaScript interview question checklist (senior front-end)

Compiled 2026-10-10. Tick a question when you can answer it out loud with an example and, for the live-coding group, write it from
memory. **On site** = already answered in JavaScript, Interview Questions (format: two-sentence interview answer, then the deep dive);
**To add** = not yet written. Study order: Part 1 and 2 of `docs/INTERVIEW-PLAN.md` §4.1, starting with prototypes (#7 and #8).

Seniors are expected to explain the mechanism, predict output, write the code live and name trade-offs and failure modes.

## 1. Language core

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 1 | Closures: use cases, loop pitfalls, memory implications | On site |
| [ ] | 2 | `var` / `let` / `const`, hoisting, Temporal Dead Zone | On site |
| [ ] | 3 | Execution context, lexical environment, scope chain | On site |
| [ ] | 4 | `==` vs `===`, type coercion; `typeof`, `NaN`, `Object.is` | On site |
| [ ] | 5 | Primitives vs references; pass by value vs by sharing | To add |
| [ ] | 6 | `this` rules; `call` / `apply` / `bind`; arrow functions | On site |
| [ ] | 7 | Prototypes and the prototype chain; `Object.create`; `new` step by step | On site |
| [ ] | 8 | `class` as syntax over prototypes; `super`, private fields, static, getters/setters | On site (partly: getters/setters, private fields to deepen) |
| [ ] | 9 | Property descriptors; `Object.freeze` vs `seal` vs `defineProperty` | On site |
| [ ] | 10 | `Symbol`, `Proxy` and `Reflect`; practical uses (validation, reactivity) | To add |
| [ ] | 11 | `Map` / `Set` / `WeakMap` / `WeakSet`: when to prefer them over objects and arrays | On site |
| [ ] | 12 | Iterators, generators, `for...of` vs `for...in`, async iterators | To add |
| [ ] | 13 | Destructuring, spread/rest, optional chaining, `??` vs `||` | To add |

## 2. Async and the runtime

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 14 | Event loop: call stack, microtasks vs macrotasks, `queueMicrotask` | On site |
| [ ] | 15 | Promises vs async/await; `all` / `allSettled` / `race` / `any` | On site |
| [ ] | 16 | Error handling in async code; unhandled rejections | On site (promises); async/await patterns to deepen |
| [ ] | 17 | Sequential vs parallel awaits; `await` in loops; concurrency limits | To add |
| [ ] | 18 | Cancellation with `AbortController`; avoiding stale responses (race conditions) | To add |
| [ ] | 19 | Retries with backoff; timeouts around `fetch` | To add |
| [ ] | 20 | Web Workers, `requestAnimationFrame`, `requestIdleCallback`: what runs where | To add |
| [ ] | 21 | Long tasks and keeping the main thread responsive (chunking, `scheduler.yield`) | To add |

## 3. Functions and patterns

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 22 | Higher-order functions, currying, composition, partial application | On site |
| [ ] | 23 | Pure functions, immutability, side effects | To add |
| [ ] | 24 | Memoization and its cache-invalidation trade-offs | To add |
| [ ] | 25 | Debounce vs throttle; implement both | On site |
| [ ] | 26 | Module pattern, factory vs constructor, mixins | To add |
| [ ] | 27 | Observer / pub-sub / event emitter: implement one | To add |
| [ ] | 28 | Dependency injection and the strategy pattern in plain JS | To add |

## 4. Data and copying

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 29 | Shallow vs deep copy; `structuredClone` and its limits | On site |
| [ ] | 30 | `map` / `filter` / `reduce`; `flatMap`, `toSorted`, `Object.groupBy` | On site |
| [ ] | 31 | Sorting stability and comparator pitfalls | To add |
| [ ] | 32 | Equality of objects; implement a deep equal | To add |
| [ ] | 33 | Dates, time zones and `Intl`; floating point (`0.1 + 0.2`) and `BigInt` | To add |

## 5. Modules and tooling

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 34 | ESM vs CommonJS: live bindings, circular imports, top-level await | To add |
| [ ] | 35 | Dynamic `import()`, code splitting, tree shaking, side effects | To add |
| [ ] | 36 | Bundlers, transpilation, polyfills, browserslist | To add |
| [ ] | 37 | Source maps and debugging a production-only bug | To add |

## 6. Browser and DOM

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 38 | Event bubbling, capturing, delegation; `stopPropagation` vs `preventDefault` | On site |
| [ ] | 39 | Critical rendering path; reflow vs repaint; layout thrashing | To add |
| [ ] | 40 | Storage: cookies vs `localStorage` vs `sessionStorage` vs IndexedDB | To add |
| [ ] | 41 | `fetch` vs XHR; CORS and preflight; cookies with `SameSite` | To add |
| [ ] | 42 | `IntersectionObserver`, `MutationObserver`, `ResizeObserver` | To add |
| [ ] | 43 | Service workers and caching strategies | To add |
| [ ] | 44 | Same-origin policy, XSS, CSRF, CSP, safe use of `innerHTML` | To add |

## 7. Memory and performance

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 45 | Garbage collection (mark and sweep); what makes an object collectable | To add |
| [ ] | 46 | Common leaks: listeners, timers, closures, detached DOM nodes, global caches | To add |
| [ ] | 47 | `WeakRef` / `FinalizationRegistry`; finding a leak with heap snapshots | To add |
| [ ] | 48 | Debugging slow interactions (INP); profiling with the Performance panel | To add |
| [ ] | 49 | Virtualised lists, lazy loading, avoiding unnecessary re-renders | To add |

## 8. Write it from memory (live coding)

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 50 | `once`, `memoize`, `debounce`, `throttle` | To add |
| [ ] | 51 | `bind` / `call` / `apply` polyfills; the `new` operator | To add |
| [ ] | 52 | `Promise.all`, `Promise.race`, a mini `Promise` | To add |
| [ ] | 53 | `curry`, `compose` / `pipe`, `flatten`, `deepClone`, `deepEqual` | To add |
| [ ] | 54 | Event emitter, LRU cache, pub-sub, `fetch` retry wrapper | To add |
| [ ] | 55 | Async pool (limit concurrency), task queue, `sleep` with cancellation | To add |
| [ ] | 56 | Autocomplete and infinite scroll (Coding Round + React demos) | On site (Coding Round) |

## 9. Predict the output

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 57 | Closures in loops (`var` vs `let`), `this` lost in callbacks | To add |
| [ ] | 58 | `setTimeout` + Promise + `async` ordering | To add |
| [ ] | 59 | Hoisting and TDZ traps; function vs variable name clash | To add |
| [ ] | 60 | Coercion puzzles (`[] + {}`, `[] == ![]`); prototype property shadowing | To add |
| [ ] | 71 | `reduce` with an object as the initial value: calling `acc.push` throws `TypeError` (report 19) | To add |

## 10. Senior-level discussion (no code)

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 61 | How do you structure a large JS codebase (modules, boundaries, naming)? | To add |
| [ ] | 62 | Library vs writing the utility yourself: how do you decide? | To add |
| [ ] | 63 | Error monitoring, logging and feature flags in the browser | To add |
| [ ] | 64 | Describe a performance or memory problem you diagnosed and fixed | To add |
| [ ] | 65 | Keeping JS bundles small as a team scales | To add |

## 11. DSA warm-ups for frontend rounds (from Myntra, report 11)

| Done | # | Question | Status |
|---|---|---|---|
| [ ] | 66 | First non-repeating character in a string in O(n) | To add |
| [ ] | 67 | Merge K sorted linked lists (min-heap, O(N log K)) | To add |
| [ ] | 68 | Lowest Common Ancestor in a binary tree (and in a BST) | To add |
| [ ] | 69 | Sliding window maximum with a monotonic deque, O(n) | To add |
| [ ] | 70 | Explain an approach and its time and space complexity out loud (Big-O habits) | To add |

**Total: 71 questions; 13 on site, 58 to add (one of the on-site ones is covered through the Coding Round topic).**

# JavaScript interview questions: ranked list and tracker

One list of every JavaScript question collected so far: the questions from the LinkedIn reports (`docs/LINKEDIN-INTERVIEW-REPORTS.md`, reports 1 to 39), plus the senior front-end checklist (the old
`JS-SENIOR-INTERVIEW-LIST.md`, now merged into this file: its questions are the rows with "Asked in: not yet seen in a report") for the topics no report has asked yet, with duplicates merged. The list is **ranked by how many reports asked each question**, so the number
of a question is its rank: **#1 is the most asked**. Coding questions are in the same list and also have their own view. Model answers live on the site (JavaScript, Interview Questions,
and Coding Round); this file is the **queue and the tracker**.

## How this list is used

1. **"Next JavaScript question":** take the lowest-numbered question whose status is `todo` (or `partly`). That is the most asked one you have not studied. Explain it in depth: the idea in
   plain words, how it works inside, **many tricky questions with answers**, a one-minute interview answer, and a checklist of traps. For a **Coding** question: write it, run it, explain
   the time and space complexity, then the follow-up the interviewer would ask. For an **Output** question: predict first, then run it. Then set the status to `done` here and add a line to the discussion log.
2. **A specific question:** if you name a question or a number, take that one instead.
3. **New questions from LinkedIn or elsewhere:** paste them. They are matched against this list (the same question in different words counts as one: add the new report to its "Asked in",
   which raises its rank). Questions that are not here get a new row and a new rank; the post is logged as the next report in `LINKEDIN-INTERVIEW-REPORTS.md`.
4. Status values: `todo` (not studied), `partly` (some of it was covered inside another discussion), `done` (explained in depth, and you can say it in your own words).
5. **Types:** Concept (explain it), Output (predict what it prints), Coding (write it live), DSA (data structure or algorithm), Discussion (talk about your experience).
6. **Ranking rule:** more reports first; on a tie, the order the questions were added. When a count changes, move the row (the numbers are re-assigned).

## Next up

**#1: Closures: explain with an example, practical uses, loop pitfalls and how they cause memory leaks** (asked in 6 reports)

Progress: **0 done**, 0 partly, 111 todo, out of 111 questions (80 were asked in at least one report; 31 come from the senior checklist and have not been seen in a report yet).
By type: 55 Concept, 10 Output, 30 Coding, 9 DSA, 7 Discussion.

## Coding questions (write it live), ranked

39 questions: 30 Coding and 9 DSA. The numbers are the same as in the full list below.

| # | Question | Type | Times asked | Asked in | Status |
|---|---|---|---|---|---|
| 3 | Flatten a nested array without `flat()` (with a depth parameter) | Coding | 3 | R2, R11, R13 | todo |
| 11 | First non-repeating character in a string in O(n) | Coding | 2 | R11, R13 | todo |
| 12 | Group an array of objects by a property with `reduce()` (names by city) | Coding | 2 | R3, R13 | todo |
| 13 | Print the numbers 1 to 10 with a one-second delay between them | Coding | 2 | R6, R14 | todo |
| 14 | Capitalise the first letter of every word (`split`, `map`, `join`) | Coding | 2 | R6, R14 | todo |
| 15 | Implement `Promise.all` from scratch (and `allSettled`) | Coding | 2 | R8, R9 | todo |
| 35 | Implement a debounce function (with `cancel` and `flush`) | Coding | 2 | R13, R21 | todo |
| 36 | A promise-based delay function (`sleep`) | Coding | 1 | R13 | todo |
| 37 | Merge two objects so the skills sit inside `emp` (nested spread) | Coding | 1 | R3 | todo |
| 38 | A timer with `setInterval` that shows `hh:mm:ss` from 0 | Coding | 1 | R3 | todo |
| 39 | Infinite currying: `sum(1)(2)(3)()` gives 6 | Coding | 1 | R8 | todo |
| 40 | Implement `once()` and `memoize()` | Coding | 1 | R8 | todo |
| 41 | Deep-compare two nested objects and arrays (write `deepEqual`) | Coding | 1 | R8 | todo |
| 42 | Implement a deep clone function | Coding | 1 | R9 | todo |
| 43 | Implement a custom `bind()` (and `call`, `apply`) | Coding | 1 | R9 | todo |
| 44 | Shopping cart in vanilla JavaScript, HTML and CSS (add and remove, quantity, totals, the UI in sync with the data) | Coding | 2 | R2, R24 | todo |
| 45 | Reverse a linked list in O(n) time and O(1) space | DSA | 1 | R2 | todo |
| 46 | Merge K sorted linked lists (min-heap, O(N log K)) | DSA | 1 | R11 | todo |
| 47 | Lowest Common Ancestor in a binary tree (and in a BST) | DSA | 1 | R11 | todo |
| 48 | Sliding window maximum with a monotonic deque, O(n) | DSA | 1 | R11 | todo |
| 109 | Number of Islands in a grid (DFS and BFS flood fill) | DSA | 1 | R37 | todo |
| 110 | Implement `mapAsync` (results in input order, optional concurrency limit) | Coding | 1 | R37 | todo |
| 97 | Pattern matching in a string (wildcard `?` and `*`, or substring search) | DSA | 1 | R26 | todo |
| 98 | Find the next palindrome | DSA | 1 | R26 | todo |
| 99 | Implement a chainable calculator (`calc.add(5).multiply(2).value()`) | Coding | 1 | R26 | todo |
| 100 | Split an array into two parts with the smallest absolute difference of sums (prefix sums, negative numbers) | DSA | 1 | R26 | todo |
| 101 | An n × n memory pattern game in vanilla JavaScript and CSS | Coding | 1 | R26 | todo |
| 102 | Gas station on a circular route (greedy, O(n)) | DSA | 1 | R26 | todo |
| 103 | Delete all siblings of a DOM node without deleting the node (and the BFS/DFS follow-up) | Coding | 1 | R26 | todo |
| 77 | Implement `throttle` | Coding | 0 | not yet seen | todo |
| 78 | Implement the `new` operator | Coding | 0 | not yet seen | todo |
| 79 | Implement `Promise.race` and a mini `Promise` | Coding | 1 | R37 | todo |
| 80 | Implement `curry`, `compose` and `pipe` | Coding | 1 | R36 | todo |
| 81 | Implement an event emitter (pub-sub) | Coding | 0 | not yet seen | todo |
| 82 | Implement an LRU cache | Coding | 0 | not yet seen | todo |
| 83 | Implement a `fetch` retry wrapper | Coding | 0 | not yet seen | todo |
| 84 | Implement an async pool (limit concurrency) and a task queue | Coding | 0 | not yet seen | todo |
| 85 | Implement `sleep` with cancellation | Coding | 0 | not yet seen | todo |
| 86 | Live search in plain JavaScript (debounce, keyboard navigation, click-outside), and infinite scroll | Coding | 1 | R21 | todo |

React coding questions (a timer, toast, OTP input, autocomplete, and so on) are in `docs/REACT-INTERVIEW-QUESTIONS.md`, section J.

## By topic

| Topic | Questions (numbers) |
|---|---|
| Language core | #106, #1, #9, #17, #20, #21, #22, #23, #24, #25, #32, #33, #50, #51, #52, #87, #88, #89 |
| Browser and storage | #111, #2, #8, #31, #70, #71, #72, #73, #95, #103, #104 |
| Arrays and strings | #3, #11, #12, #14, #34, #63, #64 |
| Async and the runtime | #110, #108, #107, #105, #4, #6, #7, #13, #15, #18, #19, #26, #36, #38, #53, #54, #55, #56, #79, #83, #84, #85 |
| Memory and performance | #5, #30, #74, #75, #76 |
| General | #10, #90, #91, #92, #93, #94 |
| Functions and patterns | #99, #96, #16, #35, #39, #40, #43, #57, #58, #59, #60, #61, #62, #77, #78, #80, #81 |
| Data and objects | #27, #28, #29, #37, #41, #42, #65, #82 |
| UI coding | #44, #86, #101 |
| DSA | #109, #45, #46, #47, #48, #49, #97, #98, #100, #102 |
| Modules and tooling | #66, #67, #68, #69 |

## The ranked list (all 111 questions)

| # | Question | Type | Topic | Times asked | Asked in | Status | PrepHub entry |
|---|---|---|---|---|---|---|---|
| 1 | Closures: explain with an example, practical uses, loop pitfalls and how they cause memory leaks | Concept | Language core | 7 | R1, R6, R9, R11, R13, R14, R21 | todo | `closures` (JavaScript), `what-is-a-closure` (JavaScript) |
| 2 | `localStorage` vs `sessionStorage` (and cookies): differences and when to use each | Concept | Browser and storage | 4 | R6, R11, R14, R16 | todo | `localstorage-vs-sessionstorage-vs-cookies` (JavaScript), `browser-storage` (JavaScript) |
| 3 | Flatten a nested array without `flat()` (with a depth parameter) | Coding | Arrays and strings | 3 | R2, R11, R13 | todo | `flatten-nested-array` (JavaScript) |
| 4 | The event loop: call stack, microtasks vs macrotasks, how it works | Concept | Async and the runtime | 6 | R9, R11, R13, R21, R32, R36 | todo | `the-event-loop` (JavaScript), `explain-the-event-loop` (JavaScript), `call-stack-and-async` (JavaScript) |
| 5 | Garbage collection and memory leaks (closures, listeners, timers, detached DOM nodes) | Concept | Memory and performance | 6 | R9, R10, R18, R21, R35, R39 | todo | `garbage-collection-and-memory-leaks-in-javascript` (JavaScript), `memory-and-garbage-collection` (JavaScript) |
| 6 | Predict the output: sync code, `setTimeout`, `Promise.then` and `async/await` ordering | Output | Async and the runtime | 3 | R3, R8, R32 | todo | `event-loop-output-order-timeout-promise-microtask-async` (JavaScript), `javascript-output-based-quick-fire` (JavaScript) |
| 7 | Race conditions in async code: stale search results and how `AbortController` cancels a request | Concept | Async and the runtime | 2 | R9, R18 | todo | `abortcontroller-cancel-requests-and-async-race-conditions` (JavaScript) |
| 8 | Event bubbling vs event capturing, and event delegation | Concept | Browser and storage | 5 | R6, R14, R20, R21, R36 | todo | `event-bubbling-capturing-delegation` (JavaScript), `dom-events` (JavaScript) |
| 9 | Hoisting, lexical scope and the Temporal Dead Zone | Concept | Language core | 3 | R9, R11, R32 | todo | `var-let-const` (JavaScript), `scope-and-hoisting` (JavaScript), `execution-context-lexical-environment-scope-chain` (JavaScript) |
| 10 | Rate yourself in JavaScript; the practical concepts you used in your projects | Discussion | General | 2 | R1, R3 | todo | `rate-yourself-and-describe-your-experience-javascript-react-node` (JavaScript) |
| 11 | First non-repeating character in a string in O(n) | Coding | Arrays and strings | 2 | R11, R13 | todo | none yet |
| 12 | Group an array of objects by a property with `reduce()` (names by city) | Coding | Arrays and strings | 2 | R3, R13 | todo | `group-array-of-objects-by-key` (JavaScript), `map-filter-reduce` (JavaScript) |
| 13 | Print the numbers 1 to 10 with a one-second delay between them | Coding | Async and the runtime | 2 | R6, R14 | todo | `print-numbers-1-to-10-with-a-one-second-delay` (JavaScript) |
| 14 | Capitalise the first letter of every word (`split`, `map`, `join`) | Coding | Arrays and strings | 2 | R6, R14 | todo | `capitalize-first-letter-of-each-word` (JavaScript) |
| 15 | Implement `Promise.all` from scratch (and `allSettled`) | Coding | Async and the runtime | 2 | R8, R9 | todo | `promise-all-polyfill` (JavaScript), `promise-all-how-it-works` (JavaScript) |
| 16 | Debouncing vs throttling | Concept | Functions and patterns | 1 | R9 | todo | `debounce-vs-throttle` (JavaScript), `memoization-debounce-throttle` (JavaScript) |
| 17 | Call stack and execution context | Concept | Language core | 1 | R9 | todo | `call-stack-and-async` (JavaScript), `execution-context-lexical-environment-scope-chain` (JavaScript) |
| 18 | What happens internally with `async/await` | Concept | Async and the runtime | 1 | R9 | todo | `how-async-await-works-internally` (JavaScript), `js-async-await` (JavaScript) |
| 19 | Synchronous vs asynchronous execution | Concept | Async and the runtime | 1 | R13 | todo | `call-stack-and-async` (JavaScript), `promises-vs-async-await` (JavaScript) |
| 20 | Type coercion: `==` vs `===`, truthiness | Concept | Language core | 1 | R11 | todo | `operators-and-coercion` (JavaScript), `equality-operators` (JavaScript) |
| 21 | `this` in regular functions, arrow functions and classes | Concept | Language core | 1 | R9 | todo | `this-keyword` (JavaScript), `this-keyword-lesson` (JavaScript) |
| 22 | `call`, `apply` and `bind` | Concept | Language core | 2 | R9, R29 | todo | `this-keyword` (JavaScript), `implement-custom-bind-call-apply` (JavaScript) |
| 23 | Prototypal inheritance and the prototype chain | Concept | Language core | 3 | R9, R32, R36 | todo | `prototypes-and-the-prototype-chain` (JavaScript), `prototypal-inheritance-in-javascript` (JavaScript), `prototypes-lesson` (JavaScript) |
| 24 | `Object.freeze` vs `seal` vs `preventExtensions` | Concept | Language core | 1 | R9 | todo | `property-descriptors-freeze-seal-defineproperty` (JavaScript) |
| 25 | Iterators, generators and `Symbol.iterator` | Concept | Language core | 2 | R9, R36 | todo | `iterators-generators-and-symbol-iterator` (JavaScript), `iterators-and-generators` (JavaScript) |
| 26 | `Promise.all` vs `race` vs `any` vs `allSettled` | Concept | Async and the runtime | 2 | R9, R32 | todo | `promise-allsettled-race-any` (JavaScript), `promises-vs-async-await` (JavaScript) |
| 27 | Shallow copy vs deep copy | Concept | Data and objects | 1 | R9 | todo | `shallow-vs-deep-copy` (JavaScript) |
| 28 | `Map` vs `Set` vs `WeakMap` vs `WeakSet` | Concept | Data and objects | 2 | R9, R36 | todo | `map-set-weakmap-weakset-vs-objects-and-arrays` (JavaScript), `maps-sets-and-weak-collections` (JavaScript) |
| 29 | Destructuring, spread, rest, optional chaining and `??` | Concept | Data and objects | 1 | R16 | todo | `objects-and-destructuring` (JavaScript), `modern-javascript-features` (JavaScript) |
| 30 | Why JavaScript blocks the UI (long tasks), and when Web Workers make sense | Concept | Memory and performance | 1 | R18 | todo | `javascript-web-apis` (JavaScript) |
| 31 | XSS, CSRF and safe use of `innerHTML` in the browser | Concept | Browser and storage | 3 | R18, R35, R37 | todo | `auth-xss-and-token-theft` (JavaScript), `auth-csrf-in-depth` (JavaScript), `markdown-and-xss` (JavaScript) |
| 32 | Predict the output: `var x = 21; var func = function () { console.log(x); var x = 20; }; func();` (hoisting and shadowing) | Output | Language core | 1 | R3 | todo | `scope-and-hoisting` (JavaScript), `javascript-output-based-quick-fire` (JavaScript) |
| 33 | Predict the output: `for (var ...)` with `setTimeout` prints the same value; fix it with an IIFE (no `let`) | Output | Language core | 2 | R3, R32 | todo | `closures` (JavaScript), `javascript-output-based-quick-fire` (JavaScript) |
| 34 | Predict the output: `reduce` with an object as the initial value and `acc.push(...)` (it throws `TypeError`) | Output | Arrays and strings | 1 | R19 | todo | `map-filter-reduce` (JavaScript) |
| 35 | Implement a debounce function (with `cancel` and `flush`) | Coding | Functions and patterns | 2 | R13, R21 | todo | `debounce-vs-throttle` (JavaScript), `debounce-a-search-box` (JavaScript) |
| 36 | A promise-based delay function (`sleep`) | Coding | Async and the runtime | 1 | R13 | todo | `print-numbers-1-to-10-with-a-one-second-delay` (JavaScript) |
| 37 | Merge two objects so the skills sit inside `emp` (nested spread) | Coding | Data and objects | 1 | R3 | todo | `merge-two-objects-nested-spread` (JavaScript) |
| 38 | A timer with `setInterval` that shows `hh:mm:ss` from 0 | Coding | Async and the runtime | 1 | R3 | todo | `timer-hh-mm-ss-with-setinterval` (JavaScript) |
| 39 | Infinite currying: `sum(1)(2)(3)()` gives 6 | Coding | Functions and patterns | 1 | R8 | todo | `sum-with-infinite-currying` (JavaScript) |
| 40 | Implement `once()` and `memoize()` | Coding | Functions and patterns | 1 | R8 | todo | `implement-once-and-memoize` (JavaScript) |
| 41 | Deep-compare two nested objects and arrays (write `deepEqual`) | Coding | Data and objects | 1 | R8 | todo | `deep-compare-nested-objects-and-arrays` (JavaScript) |
| 42 | Implement a deep clone function | Coding | Data and objects | 1 | R9 | todo | `shallow-vs-deep-copy` (JavaScript) |
| 43 | Implement a custom `bind()` (and `call`, `apply`) | Coding | Functions and patterns | 1 | R9 | todo | `implement-custom-bind-call-apply` (JavaScript) |
| 44 | Shopping cart in vanilla JavaScript, HTML and CSS (add and remove, quantity, totals, the UI in sync with the data) | Coding | UI coding | 2 | R2, R24 | todo | none yet |
| 45 | Reverse a linked list in O(n) time and O(1) space | DSA | DSA | 1 | R2 | todo | none yet |
| 46 | Merge K sorted linked lists (min-heap, O(N log K)) | DSA | DSA | 1 | R11 | todo | none yet |
| 47 | Lowest Common Ancestor in a binary tree (and in a BST) | DSA | DSA | 1 | R11 | todo | none yet |
| 48 | Sliding window maximum with a monotonic deque, O(n) | DSA | DSA | 1 | R11 | todo | none yet |
| 49 | Explain your approach and its time and space complexity out loud (Big-O habits) | Discussion | DSA | 1 | R11 | todo | none yet |
| 50 | Primitives vs references; pass by value vs pass by sharing | Concept | Language core | 0 | not yet seen in a report | todo | `data-types` (JavaScript) |
| 51 | `class` as syntax over prototypes: `super`, private fields, `static`, getters and setters | Concept | Language core | 0 | not yet seen in a report | todo | `classes` (JavaScript) |
| 52 | `Symbol`, `Proxy` and `Reflect`: practical uses (validation, reactivity) | Concept | Language core | 0 | not yet seen in a report | todo | none yet |
| 53 | Error handling in async code; unhandled rejections | Concept | Async and the runtime | 1 | R32 | todo | `js-error-handling` (JavaScript) |
| 54 | Sequential vs parallel awaits; `await` in loops; concurrency limits | Concept | Async and the runtime | 1 | R29 | todo | `promises-vs-async-await` (JavaScript) |
| 55 | Retries with backoff; timeouts around `fetch` | Concept | Async and the runtime | 0 | not yet seen in a report | todo | `fetch-api` (JavaScript) |
| 56 | Web Workers, `requestAnimationFrame`, `requestIdleCallback`: what runs where | Concept | Async and the runtime | 1 | R35 | todo | `browser-apis` (JavaScript) |
| 57 | Higher-order functions, currying, composition, partial application | Concept | Functions and patterns | 1 | R32 | todo | `higher-order-functions` (JavaScript), `currying-and-function-composition` (JavaScript) |
| 58 | Pure functions, immutability and side effects | Concept | Functions and patterns | 0 | not yet seen in a report | todo | `functional-programming-basics` (JavaScript) |
| 59 | Memoization and its cache-invalidation trade-offs | Concept | Functions and patterns | 0 | not yet seen in a report | todo | `memoization-debounce-throttle` (JavaScript) |
| 60 | Module pattern, factory vs constructor, mixins | Concept | Functions and patterns | 1 | R36 | todo | none yet |
| 61 | Observer, pub-sub and the event emitter pattern | Concept | Functions and patterns | 0 | not yet seen in a report | todo | none yet |
| 62 | Dependency injection and the strategy pattern in plain JavaScript | Concept | Functions and patterns | 0 | not yet seen in a report | todo | none yet |
| 63 | `map`, `filter`, `reduce`; `flatMap`, `toSorted`, `Object.groupBy` | Concept | Arrays and strings | 0 | not yet seen in a report | todo | `map-filter-reduce` (JavaScript), `arrays-and-array-methods` (JavaScript) |
| 64 | Sorting stability and comparator pitfalls | Concept | Arrays and strings | 0 | not yet seen in a report | todo | `arrays-and-array-methods` (JavaScript) |
| 65 | Dates, time zones and `Intl`; floating point (`0.1 + 0.2`) and `BigInt` | Concept | Data and objects | 0 | not yet seen in a report | todo | `dates-and-time` (JavaScript), `numbers-and-math` (JavaScript) |
| 66 | ESM vs CommonJS: live bindings, circular imports, top-level await | Concept | Modules and tooling | 0 | not yet seen in a report | todo | `js-modules` (JavaScript) |
| 67 | Dynamic `import()`, code splitting, tree shaking, side effects | Concept | Modules and tooling | 0 | not yet seen in a report | todo | `js-modules` (JavaScript) |
| 68 | Bundlers, transpilation, polyfills, browserslist | Concept | Modules and tooling | 0 | not yet seen in a report | todo | `js-tooling` (JavaScript) |
| 69 | Source maps and debugging a production-only bug | Concept | Modules and tooling | 1 | R38 | todo | none yet |
| 70 | Critical rendering path (why CSS blocks rendering); reflow vs repaint; layout thrashing | Concept | Browser and storage | 2 | R21, R30 | todo | none yet |
| 71 | `fetch` vs XHR; CORS and preflight; cookies with `SameSite` | Concept | Browser and storage | 2 | R30, R37 | todo | `fetch-api` (JavaScript), `rest-cors-and-csrf` (JavaScript) |
| 72 | `IntersectionObserver`, `MutationObserver`, `ResizeObserver` | Concept | Browser and storage | 1 | R37 | todo | `browser-apis` (JavaScript) |
| 73 | Service workers and caching strategies | Concept | Browser and storage | 2 | R30, R34 | todo | none yet |
| 74 | `WeakRef` / `FinalizationRegistry`; finding a leak with heap snapshots | Concept | Memory and performance | 0 | not yet seen in a report | todo | none yet |
| 75 | Debugging slow interactions (INP); profiling with the Performance panel | Concept | Memory and performance | 0 | not yet seen in a report | todo | none yet |
| 76 | Virtualised lists, lazy loading, avoiding unnecessary re-renders | Concept | Memory and performance | 0 | not yet seen in a report | todo | `react-render-a-large-list-virtualisation` (React) |
| 77 | Implement `throttle` | Coding | Functions and patterns | 0 | not yet seen in a report | todo | `debounce-vs-throttle` (JavaScript) |
| 78 | Implement the `new` operator | Coding | Functions and patterns | 0 | not yet seen in a report | todo | `prototypes-and-the-prototype-chain` (JavaScript) |
| 79 | Implement `Promise.race` and a mini `Promise` | Coding | Async and the runtime | 1 | R37 | todo | `promise-all-polyfill` (JavaScript) |
| 80 | Implement `curry`, `compose` and `pipe` | Coding | Functions and patterns | 1 | R36 | todo | `currying-and-function-composition` (JavaScript) |
| 81 | Implement an event emitter (pub-sub) | Coding | Functions and patterns | 0 | not yet seen in a report | todo | none yet |
| 82 | Implement an LRU cache | Coding | Data and objects | 0 | not yet seen in a report | todo | `cache-in-memory-and-lru` (Caching) |
| 83 | Implement a `fetch` retry wrapper | Coding | Async and the runtime | 0 | not yet seen in a report | todo | none yet |
| 84 | Implement an async pool (limit concurrency) and a task queue | Coding | Async and the runtime | 0 | not yet seen in a report | todo | none yet |
| 85 | Implement `sleep` with cancellation | Coding | Async and the runtime | 0 | not yet seen in a report | todo | none yet |
| 86 | Live search in plain JavaScript (debounce, keyboard navigation, click-outside), and infinite scroll | Coding | UI coding | 1 | R21 | todo | `react-machine-coding-autocomplete-debounce` (JavaScript), `react-machine-coding-infinite-scroll` (Coding Round) |
| 87 | Predict the output: coercion puzzles (`[] + {}`, `[] == ![]`) and prototype property shadowing | Output | Language core | 0 | not yet seen in a report | todo | `operators-and-coercion` (JavaScript), `javascript-output-based-quick-fire` (JavaScript) |
| 88 | Predict the output: `this` lost in callbacks | Output | Language core | 0 | not yet seen in a report | todo | `this-keyword` (JavaScript), `javascript-output-based-quick-fire` (JavaScript) |
| 89 | Predict the output: hoisting and TDZ traps; a function and a variable with the same name | Output | Language core | 0 | not yet seen in a report | todo | `var-let-const` (JavaScript), `javascript-output-based-quick-fire` (JavaScript) |
| 90 | How do you structure a large JavaScript codebase (modules, boundaries, naming)? | Discussion | General | 0 | not yet seen in a report | todo | `structure-and-scale-a-large-react-codebase` (React) |
| 91 | Library vs writing the utility yourself: how do you decide? | Discussion | General | 0 | not yet seen in a report | todo | none yet |
| 92 | Error monitoring, logging and feature flags in the browser | Discussion | General | 2 | R34, R35 | todo | none yet |
| 93 | Describe a performance or memory problem you diagnosed and fixed | Discussion | General | 0 | not yet seen in a report | todo | `defend-performance-numbers-30-percent-faster` (JavaScript) |
| 94 | Keeping JavaScript bundles small as a team scales | Discussion | General | 0 | not yet seen in a report | todo | none yet |
| 95 | `async` vs `defer` scripts: how each downloads and runs (and where `type="module"` fits) | Concept | Browser and storage | 2 | R21, R30 | todo | none yet |
| 96 | Predict the output: `const sum = (...args) => args.reduce((t, n) => t + n, 0); sum([1, 2, 3, 4])` (rest wraps the array; the result is the string `"01,2,3,4"`) | Output | Functions and patterns | 1 | R23 | todo | `map-filter-reduce` (JavaScript), `javascript-output-based-quick-fire` (JavaScript) |
| 97 | Pattern matching in a string (wildcard `?` and `*`, or substring search) | DSA | DSA | 1 | R26 | todo | none yet |
| 98 | Find the next palindrome | DSA | DSA | 1 | R26 | todo | none yet |
| 99 | Implement a chainable calculator (`calc.add(5).multiply(2).value()`) | Coding | Functions and patterns | 1 | R26 | todo | none yet |
| 100 | Split an array into two parts with the smallest absolute difference of sums (prefix sums, negative numbers) | DSA | DSA | 1 | R26 | todo | none yet |
| 101 | An n × n memory pattern game in vanilla JavaScript and CSS | Coding | UI coding | 1 | R26 | todo | none yet |
| 102 | Gas station on a circular route (greedy, O(n)) | DSA | DSA | 1 | R26 | todo | none yet |
| 103 | Delete all siblings of a DOM node without deleting the node (and the BFS/DFS follow-up) | Coding | Browser and storage | 1 | R26 | todo | none yet |
| 104 | HTTP caching: `Cache-Control`, `ETag` and `304`, `stale-while-revalidate`, browser and CDN caches | Concept | Browser and storage | 1 | R30 | todo | none yet |
| 105 | Predict the output: `await delay()` where `delay` starts a `setTimeout` but returns nothing (`1, 3, 2`; await only waits for a Promise) | Output | Async and the runtime | 1 | R31 | todo | `event-loop-output-order-timeout-promise-microtask-async` (JavaScript) |
| 106 | Recursion: base case, the call stack and stack overflow, recursion vs a loop, memoisation | Concept | Language core | 1 | R32 | todo | none yet |
| 107 | `setTimeout` vs `setInterval`: drift, `clearInterval`, and a recursive `setTimeout` | Concept | Async and the runtime | 1 | R32 | todo | none yet |
| 108 | Predict the output: sync code, `setTimeout`, `queueMicrotask` and `Promise.then` (microtasks run in the order queued; `queueMicrotask` has no priority over a promise callback) | Output | Async and the runtime | 1 | R36 | todo | `event-loop-output-order-timeout-promise-microtask-async` (JavaScript) |
| 109 | Number of Islands in a grid (DFS and BFS flood fill) | DSA | DSA | 1 | R37 | todo | none yet |
| 110 | Implement `mapAsync` (results in input order, optional concurrency limit) | Coding | Async and the runtime | 1 | R37 | todo | none yet |
| 111 | Profile and fix a CSS animation that stutters on mobile (`transform` and `opacity`, layout thrashing, the compositor) | Concept | Browser and storage | 1 | R35 | todo | none yet |

Report legend: R1 Synechron, React; R2 Flipkart, frontend; R3 Deloitte, Angular; R4 React question list (post); R5 Backend, React, Node list; R6 Friend, frontend (React and JavaScript);
R7 Walmart, full stack; R8 Zepto, frontend SDE-2; R9 20 advanced JavaScript questions; R10 Walmart, frontend; R11 Myntra, frontend SDE-2; R12 React toughest interview series, challenge 2;
R13 Oracle, full stack; R14 Wissen Technology, React and JavaScript; R15 and R16 are LinkedIn study posts, not interviews (R16 lists modern JavaScript topics); R17 CTS Tech, system design;
R18 24 frontend challenges (list post); R19 JavaScript question 124; R20 LinkedIn preparation guide (React, architecture, behavioural); R21 four-round frontend interview; R22 scenario questions (React and Node); R23 JavaScript question 131; R24 product cart study post; R25 React question list; R26 Harness, frontend engineer; R27 repeat of R13; R28 your own interview (React and Node scenarios); R29 LinkedIn topic list (React deep dive); R30 Razorpay, frontend; R31 await on a non-Promise output; R32 42-question full-stack interview; R33 "the round went deep" (React and Next.js); R34 frontend lead questions; R35 15 practical scenarios; R36 Altimetrik, frontend; R37 three-round frontend interview (coding, technical, chat design); R38 production debugging story; R39 memory-leak study post.

## How the most asked questions were worded

The wording changes between interviews. These are the questions asked in three or more reports, with each report's own words.

**#1 Closures**
- R1: Explain JavaScript closures with an example
- R6: Explain closures in JavaScript
- R9: Closures, and how they cause memory leaks
- R11: MCQs on closures
- R13: Closures and their practical use
- R14: Closures with a practical example
- R21: Closures and memory leaks

**#2 `localStorage` vs `sessionStorage`**
- R6: localStorage vs sessionStorage, with practical examples
- R11: `localStorage` vs `sessionStorage`
- R14: differences and when to use each
- R16: Local Storage and Session Storage (study topic)

**#3 Flatten a nested array without `flat()`**
- R2: Implement `Array.prototype.flat` with a depth parameter
- R11: Flatten a deeply nested array without `flat()`
- R13: Flatten a nested array without the built-in `flat()` method

**#4 The event loop**
- R9: Event loop, microtasks vs macrotasks
- R11: MCQs on the event loop
- R13: How does the event loop work in JavaScript?
- R32: The Node.js event loop; microtasks and macrotasks; how the callback queue works
- R36: The event loop and execution order; predict the output with `queueMicrotask`, `Promise.then` and `setTimeout`
- R21: Microtasks vs macrotasks and the event loop

**#5 Garbage collection and memory leaks**
- R9: How garbage collection works, and what causes memory leaks
- R10: A memory leak in a React app: debug and fix
- R18: Debug memory leaks in React; memory grows after every route change
- R21: Closures and memory leaks

## Discussion log (what has been covered in depth)

| Date | Question | Tricky points covered |
|---|---|---|

## Adding new questions (checklist)

- [ ] Match each pasted question against the table above and the site (the same idea in different words counts as covered).
- [ ] An existing question gets the new report in "Asked in", and its rank is recalculated.
- [ ] A new question gets a row, a type, a topic, and the site entry (or "none yet").
- [ ] Update the counts and "Next up" here, and log the post in `LINKEDIN-INTERVIEW-REPORTS.md`.

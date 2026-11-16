# LinkedIn interview reports: real questions from real interviews

A running log of interview experiences people post (mostly on LinkedIn). Each report is broken into topics, mapped to
PrepHub, and reviewed later one by one. Add new reports at the **bottom** with the next number.

## How to use this file

1. Paste the post under a new `## Report N` heading (company, role, date seen).
2. Split it into **questions**, and for each one write where it lives in PrepHub (slug) or mark it **gap**.
3. Add what is missing to PrepHub (interview question in the house format, code run before publishing).
4. Set the **review status** and tick the study checkbox when you can answer it out loud.

Review status values: `new` (just logged), `mapped` (checked against PrepHub), `added` (gaps filled), `reviewed` (you answered it).

## Pattern across reports (update as more arrive)

- Interviews are **practical**: live coding with a hook and an API, then "explain why".
- The same core keeps returning: hooks and custom hooks, re-renders, state management choices, testing, closures, API
  error handling, React 18/19, Node.js depth, and AI-assisted work.
- Angular roles (report 3) pair a JavaScript output and coding warm-up with RxJS, router guards and reactive forms; the JavaScript half is covered here.
- Frontend design rounds (reports 7 and 10) ask for **measured reasoning**: a baseline, the dominant cost, one change at a time, and how you would prove it worked; and for **plain-language explanations** of performance to non-technical people.
- Advanced JavaScript checklists (report 9) ask you to **explain, predict the output, and implement**: async/await internals, iterators and generators, `bind`, `AbortController`, garbage collection.
- Machine-coding rounds (reports 2, 6, 8) give a small UI component and then **change the requirements**: a timer, a toast system, an OTP input, a star rating. Practise the first version in 30 minutes, then the follow-ups.
- Larger companies (report 7) ask **system design in plain words**: architecture, a feed, notifications, chat, microservices, monitoring. Answer with requirements, numbers, a layered design and the trade-off of each choice.
- Small timer tasks keep returning (JavaScript hh:mm:ss in report 2, a "print 1 to 10 with a delay" and a React start/pause/resume timer in report 6): know `setTimeout` vs `setInterval`, cleanup, and the `let` vs `var` loop trap.
- Product companies (report 11, Myntra) ask **hard DSA even for a frontend role**: linked lists, trees and sliding window after a JavaScript basics assessment. Practise the classic problems and **say the time and space complexity yourself**.
- "Tricky React" LinkedIn series (report 12) repeat the same core ideas as the interviews: state as a **snapshot**, batching, updater functions. Expect "what is the output?" on a click handler with several `setState` calls.
- The same **small JavaScript tasks** keep coming back across companies: flatten without `flat()` (reports 9, 11, 13), debounce (report 13), first non-repeating character (reports 11, 13), a delay between prints (reports 6, 14), capitalise each word (report 14). Write each from memory in under five minutes.
- Hooks questions repeat almost word for word: `useRef` vs `useState` and `useEffect` dependencies and cleanup (report 14, plus reports 4, 5, 6 and 10).
- Senior scenario rounds (report 17, CTS) ask **"it fails halfway, how do you stay consistent"**: sagas, the transactional outbox, the circuit breaker, partial releases and idempotency. Answer with the failure first and the repair second.
- "Challenge list" posts (report 18) say it themselves: the interviewer wants **structured debugging and trade-offs**, not 24 memorised answers.
- Bigger product companies (report 2) add **machine coding without a framework**, **implementing library functions
  yourself** (polyfills), a classic DSA question, and a **behavioural round** that needs your own stories.
- A "preparation guide" post (report 20) lays interviews out as **three rounds**: React and frontend fundamentals, architecture and system design, then managerial and behavioural. Most of its questions were already on the lists; the new ones are the **layout and platform basics** (Flexbox and Grid, Web Components) and the **large-change designs** (a gradual TypeScript migration, API version changes, a shared component library). Practise those as short, structured answers: the situation, the options, the order of steps, the risks.

---

## Report 1: Synechron, Frontend / React.js role

- **Source:** LinkedIn post, pasted 2026-10-12 (author's own interview experience).
- **Style:** more practical than theoretical.
- **Status:** `added`

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What React features have you used in real projects? | `react-hooks-used-in-real-projects-and-when` (new), `react-18-19-new-features` | added |
| 2 | Which hooks do you use and when? | `react-hooks-used-in-real-projects-and-when` (new) | added |
| 3 | Have you created custom hooks? Explain one. | `custom-hooks` (useDebounce), `react-machine-coding-usefetch-custom-hook` (new) | covered + added |
| 4 | Which React version are you using? Major changes in newer versions? | `react-18-19-new-features` | covered |
| 5 | How do you identify and fix unnecessary re-renders? | `react-find-and-fix-unnecessary-re-renders` (new, counts measured), `react-performance-optimisation` | added |
| 6 | Redux vs Context API: when each? | `context-vs-redux-zustand-react-query` | covered |
| 7 | **Live coding:** fetch from an API, custom data-fetching hook, handle errors, show all titles, then return only the first item | `react-machine-coding-usefetch-custom-hook` (new; 5 tests run) | added |
| 8 | Experience with Jest and React Testing Library? Types of test cases? How do you test components? | `react-testing-jest-rtl-types-of-tests` (new; code run), lesson `testing-react-components` | added |
| 9 | Rate yourself in JavaScript out of 5 | `rate-yourself-and-describe-your-experience-javascript-react-node` (new) | added |
| 10 | Explain JavaScript closures with an example | `what-is-a-closure` (JavaScript interview section) | covered |
| 11 | Practical JavaScript concepts used in your projects | `rate-yourself-...` (talking points), JavaScript senior questions | covered |
| 12 | Experience with Node.js? To what extent? | `rate-yourself-and-describe-your-experience-javascript-react-node` (new), Node.js interview section | added |
| 13 | Have you used GitHub Copilot or other AI tools? | `using-github-copilot-and-ai-coding-tools-in-real-work` (new) | added |

**Author's takeaway:** be able to apply concepts in real scenarios and explain the "why" behind decisions.

**Checklist the author recommends** (tick when you can answer without notes):

- [ ] React hooks and custom hooks
- [ ] API integration and error handling
- [ ] Performance and re-render optimisation
- [ ] Redux / Context API
- [ ] JavaScript fundamentals
- [ ] Jest and React Testing Library
- [ ] React 18 / 19 concepts
- [ ] Next.js and frontend architecture
- [ ] Practical coding problems (hook, debounce, infinite scroll)
- [ ] AI-assisted development

**Practice drill (30 minutes):** write `useFetch` from memory with an empty editor (state, `res.ok`, abort cleanup,
`select`), then write the three tests (loading and data, 500 error, abort on url change) in React Testing Library.

---

## Report 2: Flipkart, Frontend, Bangalore (about 38 LPA)

- **Source:** LinkedIn post, pasted 2026-10-14.
- **Style:** three rounds: machine coding in plain JavaScript (no React), a tech round on JavaScript and React internals, then a
  hiring manager round on judgement.
- **Status:** `mapped`

### Round 1: Machine coding, 90 minutes

Build a **shopping cart from scratch with vanilla JavaScript, HTML and CSS** (no React). Think through: adding and removing items,
updating quantities and totals, keeping the UI in sync with the data, structuring the code cleanly (easy to understand and extend).

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Shopping cart in vanilla JS, HTML, CSS (add/remove, quantity, totals, UI in sync with data, clean structure) | `react-usereducer-cart` is the React version; no vanilla DOM version | **gap** |

### Round 2: Tech round, 60 minutes

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 2 | Implement polyfills for `useMemo` and `useCallback` | `memo-usememo-usecallback` explains use, not the implementation | **gap** |
| 3 | Implement `Array.prototype.flat` with a depth parameter | `flatten-nested-array` (recursive, iterative and with depth) | covered |
| 4 | Explain React hydration and when it can break | `hydration-what-it-is-and-why-it-matters`, `server-client-rendering-and-hydration`, demo `/examples/nextjs/hydration-mismatch` | covered |
| 5 | Reverse a linked list in O(n) time and O(1) space | no linked-list question yet | **gap** |

### Round 3: Hiring manager, 45 minutes

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 6 | What is the toughest production bug you have debugged? | `application-is-slow-find-the-cause` (a method, not your own story) | **gap** (needs your own STAR story) |
| 7 | How do you choose between rewriting and refactoring legacy code? | none | **gap** |
| 8 | Tell me about a time you disagreed with your manager | none | **gap** (STAR story) |
| 9 | Why Flipkart? | none (company-specific) | **gap** (your own answer) |

**Author's advice:** be ready to explain how your implementation works, not just reproduce code from memory; use real examples with
context, trade-offs and why you chose the approach.

**Study checklist** (tick when you can do it without notes):

- [ ] Vanilla JS cart: state object, render function, event delegation, no framework (60 to 90 minutes, from an empty file)
- [ ] `useMemo` and `useCallback` polyfills (a cache keyed by the dependency array, compared with `Object.is`)
- [ ] `Array.prototype.flat(depth)` from memory (recursion and iterative)
- [ ] Hydration: what it is, a mismatch example, three causes, the fixes
- [ ] Reverse a singly linked list, iterative with three pointers (prev, current, next)
- [ ] Two STAR stories: a production bug, and a disagreement with a manager (situation, action, result, what you learned)
- [ ] A 60-second rewrite vs refactor answer with criteria (tests, risk, deadline, team knowledge, strangler approach)
- [ ] A short, honest "why this company" answer

---

## Report 3: Deloitte, UI Developer (Angular, 5 years), L1 interview

- **Source:** LinkedIn post, pasted 2026-10-15.
- **Panel and length:** 2 interviewers, about 1 hour.
- **Style:** JavaScript output questions (pasted in a Teams chat), a coding task, then Angular concepts.
- **Status:** `mapped` (non-Angular items added; Angular items only noted, as asked)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Introduce yourself and the projects you worked on | `rate-yourself-and-describe-your-experience-javascript-react-node` (talking points) | covered (your own story) |
| 2 | Rate yourself out of 5 in HTML, CSS, JavaScript and Angular | `rate-yourself-and-describe-your-experience-javascript-react-node` (JavaScript, React, Node); HTML and CSS not covered | partly covered |
| 3 | Output: `var x = 21; var func = function () { console.log(x); var x = 20; }; func();` (answer: `undefined`, hoisting and shadowing) | `var-let-const`, example `/examples/javascript/scope` (creation phase), `what-is-a-closure` | covered |
| 4 | Output: `A`, `setTimeout(...B...)`, `Promise.then(...C...)`, `D` (answer: A D C B) | `explain-the-event-loop`, `/examples/javascript/event-loop`, `/examples/javascript/promises` | covered |
| 5 | Merge two objects so skills sit inside `emp` | `merge-two-objects-nested-spread` (new, code run) | added |
| 6 | `for (var ...)` with `setTimeout` prints 5 five times; fix with an IIFE, no `let` | `what-is-a-closure`, `/examples/javascript/closures` (examples 5 and 6) | covered |
| 7 | Group the names by city (`reduce`) | `group-array-of-objects-by-key` (new, code run) | added |
| 8 | What is an observable? How is it different from a promise? | Promise side: `what-is-a-promise-in-javascript`; Observable / RxJS: not in scope | angular (noted) |
| 9 | Subject vs BehaviorSubject vs ReplaySubject | RxJS: not in scope | angular (noted) |
| 10 | Search box calling an API per keystroke: which operator, are previous subscriptions cancelled? (`switchMap`, with `debounceTime` and `distinctUntilChanged`) | JavaScript side: `debounce-vs-throttle`, `/examples/react/autocomplete`; RxJS: not in scope | angular (noted) |
| 11 | Restrict unauthenticated and role-based access; which guard for roles; which guard avoids loading the whole module (`CanMatch` / `CanLoad`) | Concept only: `jwt-authentication` (RBAC); Angular guards: not in scope | angular (noted) |
| 12 | Fetch data before a route activates (`resolve`) | Next.js equivalent: Server Components; Angular: not in scope | angular (noted) |
| 13 | Reactive forms: conditional validators (subscribe checkbox makes email required) | Angular: not in scope | angular (noted) |
| 14 | Confirm password must match password in a reactive form | Angular: not in scope | angular (noted) |
| 15 | What are mixins in CSS? (a Sass feature: `@mixin` and `@include`) | no CSS topic yet | **gap** (CSS) |
| 16 | Place a loader exactly in the middle of the screen (`position: fixed` plus `inset: 0` with grid or flex centring) | no CSS topic yet | **gap** (CSS) |
| 17 | What are generics in TypeScript? Give an example | `typescript-generics` | covered |
| 18 | How did you use a custom component in AG Grid? | Angular / AG Grid: not in scope | angular (noted) |
| 19 | Timer with `setInterval` showing `hh:mm:ss` from 0 | `timer-hh-mm-ss-with-setinterval` (new, code run) | added |

**Answers given in the post, checked:** Q3 `undefined`, Q4 `A D C B`, Q5 `{ ...obj1, emp: { ...obj1.emp, ...obj2 } }`, Q6 IIFE, Q7 `reduce`: all correct (run in Node).

**Pattern for Angular-role interviews:** a JavaScript output and coding warm-up (hoisting, event loop order, spread, IIFE and closures, `reduce` grouping, a timer), then RxJS (Observable vs Promise, Subjects, `switchMap`), router guards and resolvers, reactive-form validators, and TypeScript generics. The JavaScript half is fully covered on PrepHub.

**Study checklist** (tick when you can do it without notes):

- [ ] Hoisting output question (`var x` shadowed inside a function) and why it prints `undefined`
- [ ] Event loop output: sync, then microtask, then macrotask
- [ ] Nested object merge with spread (and the shallow copy caveat)
- [ ] `var` in a loop with `setTimeout`: the IIFE fix and the `let` fix
- [ ] Group by with `reduce`, and with `Object.groupBy`
- [ ] A `hh:mm:ss` timer with start, stop and reset (and the drift follow-up)
- [ ] TypeScript generics with a constraint and an example
- [ ] (If you take Angular roles) `switchMap` vs `mergeMap` vs `concatMap`, Subject types, `CanActivate` / `CanMatch`, `resolve`, cross-field validators
- [ ] (CSS) Sass mixin and centring an element with flex, grid and `position: fixed`

---

## Report 4: React.js developer question list (LinkedIn "important questions" post)

- **Source:** LinkedIn post, pasted 2026-10-16. A topic list, not one person's interview.
- **Style:** six groups from fundamentals to advanced concepts.
- **Status:** `added`

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What is React.js and what are its key features? | `react-what-is-react-and-its-key-features` (new) | added |
| 2 | What is JSX, and how does it work? | `jsx-what-it-is-and-how-it-compiles` (new; compiled output checked with esbuild) | added |
| 3 | State vs props | `state-vs-props` | covered |
| 4 | Functional vs class components | `functional-vs-class-components-and-why-hooks-were-introduced` (new) | added |
| 5 | What is the Virtual DOM? | `virtual-dom-reconciliation` | covered |
| 6 | Controlled vs uncontrolled components | `controlled-vs-uncontrolled` | covered |
| 7 | What are hooks, and why were they introduced? | `functional-vs-class-components-and-why-hooks-were-introduced` (new), `react-rules-of-hooks` | added |
| 8 | useState and useEffect with examples | `react-usestate-batching-functional-updates`, `useeffect-cleanup` | covered |
| 9 | useEffect vs useLayoutEffect | `react-lifecycle-to-hooks-uselayouteffect` | covered |
| 10 | When to use useMemo and useCallback | `memo-usememo-usecallback` | covered |
| 11 | What is useRef and when to use it | `react-useref` | covered |
| 12 | How do you create and use custom hooks? | `custom-hooks`, `react-machine-coding-usefetch-custom-hook` | covered |
| 13 | What is React.memo, and when to use it | `memo-usememo-usecallback` | covered |
| 14 | What causes unnecessary re-renders? | `react-find-and-fix-unnecessary-re-renders` (counts measured) | covered |
| 15 | How do you optimise a slow React app? / identify and fix performance issues | `react-performance-optimisation`, `react-find-and-fix-unnecessary-re-renders` | covered |
| 16 | What is lazy loading, and how does React.lazy work? | `react-lazy-loading-and-code-splitting` (new; fallback then component tested) | added |
| 17 | Why are keys important? | `keys-in-lists` | covered |
| 18 | What is Context API, and when to use it? | `context-vs-redux-zustand-react-query`, `prop-drilling-and-how-to-avoid-it` (new) | covered + added |
| 19 | Context API vs Redux | `context-vs-redux-zustand-react-query` | covered |
| 20 | What is Redux Toolkit? | `redux-toolkit-and-managing-global-state-in-large-apps` (new; slice, immer and selector tested) | added |
| 21 | How do you manage global state in a large application? | `redux-toolkit-and-managing-global-state-in-large-apps` (new) | added |
| 22 | What is prop drilling, and how to avoid it? | `prop-drilling-and-how-to-avoid-it` (new) | added |
| 23 | What is React Router? | `react-router-basics-routes-links-params` (new; params and a protected route tested) | added |
| 24 | How do you implement protected routes? | `react-protected-routes-rbac`, `react-router-basics-routes-links-params` | covered |
| 25 | How do you fetch API data in React? / loading and error states | `react-machine-coding-usefetch-custom-hook`, lesson `fetching-data-in-react` | covered |
| 26 | How do you manage authentication using JWT? | `react-axios-interceptor-token-refresh`, `jwt-authentication-end-to-end`, `prephub-login-session-token-flow-end-to-end` | covered |
| 27 | How do you handle API calls and avoid race conditions? | `api-calls-and-race-conditions-in-react` (new; wrong and fixed behaviour tested) | added |
| 28 | Pagination and infinite scrolling | `pagination-in-react-page-based-and-cursor` (new; hook tested), `react-machine-coding-infinite-scroll` | added |
| 29 | What is reconciliation? | `virtual-dom-reconciliation` | covered |
| 30 | What are Synthetic Events? | `react-synthetic-events` (new; event order and stopPropagation tested) | added |
| 31 | useEffect vs event handlers | `useeffect-vs-event-handlers-in-react` (new) | added |
| 32 | What are Error Boundaries? | `error-boundaries` | covered |
| 33 | Client-side vs server-side rendering | `server-rendering-client-rendering-and-hydration` (Next.js section) | covered |
| 34 | Suspense and concurrent rendering | `suspense-and-concurrent-rendering-in-react` (new; transition render log measured) | added |

**Study checklist** (tick when you can answer without notes):

- [ ] What React is, in 20 seconds, with four key features
- [ ] JSX compiles to `jsx()` or `createElement()` calls (say what the output looks like)
- [ ] Why hooks exist (wrapper hell, scattered lifecycle logic, `this`)
- [ ] Handler or effect: the rule "because the user did X" vs "because this is on screen"
- [ ] Prop drilling: composition first, then context, then a store
- [ ] The five kinds of state: server, URL, form, local UI, shared client
- [ ] `React.lazy` plus `Suspense`, and where to put the error boundary
- [ ] Race condition: the cleanup flag and `AbortController`
- [ ] A transition: urgent update first, pending flag, then the result
- [ ] Offset vs cursor pagination

---

## Report 5: Backend, React, Node and system design question list (LinkedIn "interview focus" post)

- **Source:** LinkedIn post, pasted 2026-10-16. A topic list in five groups, each with an "interview focus" line.
- **Note:** the first group ("Data modeling, query optimization, and scalability") was pasted without its heading and questions, so it is not
  mapped. Paste it again if you want it covered (it is likely MongoDB or SQL).
- **Status:** `added`

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | How does middleware work internally? | `express-middleware-how-it-works-internally` (new; a mini Express compared with real Express 4) | added |
| 2 | How do you implement centralized error handling? | `express-error-middleware`, `express-middleware` | covered |
| 3 | How would you implement API rate limiting? | `api-rate-limiting-in-express` (new; 200, 200, 200, 429, 429 with Retry-After) | added |
| 4 | How do synchronous and asynchronous middleware differ? | `express-sync-vs-async-middleware-and-promise-errors` (new; Express 4 hangs, Express 5 handles) | added |
| 5 | What causes unnecessary re-renders? | `react-find-and-fix-unnecessary-re-renders` | covered |
| 6 | Explain reconciliation and the virtual DOM | `virtual-dom-reconciliation` | covered |
| 7 | Common useEffect dependency pitfalls | `useeffect-dependency-array-pitfalls` (new; run counts and a stale closure measured), `useeffect-cleanup` | added |
| 8 | How would you optimize rendering a large list? | `react-render-a-large-list-virtualisation` (new; 10,000 rows vs 13 in the DOM) | added |
| 9 | Explain the Node.js event loop phases | `nodejs-event-loop-phases` (new; output run), `explain-the-event-loop` | added |
| 10 | How does non-blocking I/O work? | `nodejs-non-blocking-io-and-the-thread-pool` (new; pool size 1 vs 4 measured) | added |
| 11 | How do you handle CPU-intensive tasks? | `nodejs-handle-cpu-intensive-tasks-worker-threads` (new; main vs worker measured) | added |
| 12 | What is clustering, and when would you use it? | `nodejs-clustering-when-to-use-it` (new; 3 workers, one killed) | added |
| 13 | JWT vs sessions: which would you choose and why? | `session-vs-jwt` (Backend basics), `jwt-authentication-end-to-end` | covered |
| 14 | How do you secure REST APIs? | `secure-a-node-express-api` | covered |
| 15 | How would you structure a production-ready MERN application? | `structure-a-production-ready-mern-application` (new) | added |
| 16 | How would you design CI/CD pipelines and manage environment configurations? | `ci-cd-pipeline-for-a-full-stack-app`, `manage-environment-configuration-and-secrets` (new; PrepHub env schema run) | covered + added |

**What the post says matters most:** explaining why you chose a solution, what trade-offs you considered, and how it performs in production.

**Study checklist** (tick when you can answer without notes):

- [ ] Middleware is an ordered stack walked by `next()`; four-argument functions are error handlers
- [ ] Express 4: an async handler that throws hangs the request; wrap it or use Express 5
- [ ] Rate limiting: key, window or bucket, 429 with `Retry-After`, shared store across instances
- [ ] Event loop phases: timers, pending, poll, check, close; `nextTick` and promises run between callbacks
- [ ] Which work uses the libuv thread pool (fs, DNS lookup, crypto, zlib) and which does not (network)
- [ ] CPU work: worker threads or a queue, never on the request thread
- [ ] Cluster: one process per core sharing a port; state in Redis; in containers scale replicas instead
- [ ] Large list: windowing, cheap rows, server pagination
- [ ] Effect dependencies: stabilise, do not silence the lint rule
- [ ] A production-ready API checklist (config, validation, errors, logging, auth, security, tests, Docker, CI)

---

## Report 6: Frontend Developer interview (a friend's experience, LinkedIn post; React and JavaScript)

- **Source:** LinkedIn post, pasted 2026-10-16. The company is not named.
- **Style:** conceptual and hands-on, mainly React hooks and asynchronous JavaScript.
- **Status:** `added`

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What is the useRef hook? | `react-useref` | covered |
| 2 | Use cases of useRef other than accessing DOM elements | `react-useref` (mutable value that persists: previous value, timer ids, counters) | covered |
| 3 | Explain the useEffect hook | `useeffect-cleanup`, `useeffect-dependency-array-pitfalls` | covered |
| 4 | What is the cleanup function inside useEffect? | `useeffect-cleanup` | covered |
| 5 | localStorage vs sessionStorage, with practical examples | `localstorage-vs-sessionstorage-vs-cookies` (new; two tabs measured: shared vs per-tab, the storage event, strings only) | added |
| 6 | Explain closures in JavaScript | `what-is-a-closure` | covered |
| 7 | Event bubbling vs event capturing | `event-bubbling-capturing-delegation` | covered |
| 8 | Capitalize the first letter of each word: "India is my country." | `capitalize-first-letter-of-each-word` (new; split/map/join, the `\b\w` regex trap, run) | added |
| 9 | Print 1 to 10 with a 1-second delay | `print-numbers-1-to-10-with-a-one-second-delay` (new; let vs var, await sleep, setInterval, chained setTimeout, all timed) | added |
| 10 | **React coding:** Start, Stop, Pause and Resume buttons with a counter that ticks every second | `react-machine-coding-timer-start-stop-pause-resume` (new; demo `apps/ReactExamples` `/examples/timer-controls`, measured in the browser) | added |

**Study checklist** (tick when you can answer without notes):

- [ ] useRef: a value that survives renders without causing one (previous value, interval id), plus DOM access
- [ ] useEffect cleanup runs before the next effect and on unmount
- [ ] localStorage persists and is shared across tabs; sessionStorage is per tab; both are strings only and never sent to the server
- [ ] Printing 1 to 10 with a delay: `let` in the loop, and why `var` prints 11 ten times
- [ ] Capitalize words: split, map, join, and the `\b\w` trap
- [ ] Timer component: status in state, interval in an effect that depends on it, cleanup clears it, functional update

---

## Report 7: Walmart, Full Stack Engineering (CTC 32 LPA, 4+ years), LinkedIn question list

- **Source:** LinkedIn post, pasted 2026-10-16. The post skips numbers 9 and 12.
- **Style:** system design and architecture across React, Node.js, data, DevOps and observability.
- **Status:** `added`

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | How did you design the architecture for a large-scale web application? | `design-architecture-for-a-large-scale-web-application` (new; layers, scaling path, trade-offs) | added |
| 2 | How would you optimize a React application that is rendering slowly? | `react-performance-optimisation`, `react-find-and-fix-unnecessary-re-renders` | covered |
| 3 | Manage state across components (Redux vs Context API) | `context-vs-redux-zustand-react-query`, `redux-toolkit-and-managing-global-state-in-large-apps` | covered |
| 4 | Design a RESTful API for a social media feed (Node.js, Express) | `rest-api-design-social-media-feed-node-express` (new; keyset cursor measured on PostgreSQL) | added |
| 5 | How does Docker help deploy full stack applications in a scalable way? | `docker-image-vs-container-dockerfile-compose`, `docker-compose`, `dockerfile-best-practices`, `ci-cd-pipeline-for-a-full-stack-app`; scaling part in the new architecture entry | covered |
| 6 | Design an event-driven notification system like Slack or Discord | `design-event-driven-notification-system-slack-discord` (new; retry, dedupe and dead-letter logic run) | added |
| 7 | Implement caching with Redis to reduce API response time | `cache-aside`, `redis-cache-aside-node-example` | covered |
| 8 | SSR vs CSR, and when to use each | `ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how`, `rsc-ssr-ssg-isr-csr-ppr-explained` | covered |
| 10 | React reconciliation and the Virtual DOM | `virtual-dom-reconciliation`, `react-fiber-architecture` | covered |
| 11 | Race conditions and concurrency in Node.js with shared data | `nodejs-race-conditions-shared-data-concurrency` (new; lost update measured, mutex and SQL locking run), `design-checkout-no-duplicate-orders-no-overselling` | added |
| 13 | SQL vs NoSQL in a full stack project | `sql-vs-nosql` | covered |
| 14 | CI/CD with GitHub Actions or Jenkins | `ci-cd-pipeline-for-a-full-stack-app` (mentions both) | covered |
| 15 | Monitor and log performance issues (Prometheus, ELK) | `monitoring-and-logging-production-prometheus-elk` (new; the Prometheus and Socket.IO snippets are sketches, not run) | added |
| 16 | Monolith vs microservices, and how to decide | `monolith-vs-microservices-how-do-you-decide` (new) | added |
| 17 | Design a real-time chat app with WebSockets or Socket.IO | `design-real-time-chat-application-websockets-socket-io` (new; server code is a sketch, not run), `websockets-vs-polling-vs-sse` | added |

**Study checklist** (tick when you can answer without notes):

- [ ] System design steps: clarify, estimate, layers, scale one bottleneck at a time, failure, observability
- [ ] Monolith vs microservices: start with a modular monolith; the signals that justify a split; the distributed monolith trap
- [ ] Feed API: resources, keyset cursor on (created_at, id), fan-out on read vs write vs hybrid
- [ ] Notification system: broker, preferences and presence, per-channel queues, retries and a dead-letter queue, idempotent consumers, outbox
- [ ] Node race conditions: the await gap, mutex in one process, atomic SQL or Redis across processes, optimistic locking
- [ ] Chat: authenticate on connect, persist then ack then broadcast, Redis adapter and sticky sessions, history by id
- [ ] Observability: metrics, logs, traces; RED and USE; percentiles; alert on symptoms; label cardinality

---

## Report 8: Zepto, Frontend SDE-2, Bangalore (30 to 40 LPA), LinkedIn post

- **Source:** LinkedIn post, pasted 2026-10-16. The post says it is compiled from publicly reported interview patterns.
- **Style:** JavaScript implementation round, a React machine-coding round with changing requirements, then a hiring manager round.
- **Status:** `added`

### Round 1: JavaScript deep dive (60 minutes)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Infinite currying: `sum(1)(2)(3)()` gives 6 | `sum-with-infinite-currying` | covered |
| 2 | Implement `Promise.all` and `Promise.allSettled` | `promise-all-polyfill` | covered |
| 3 | Execution order with `setTimeout`, Promises and `async/await` | `event-loop-output-order-timeout-promise-microtask-async`, `explain-the-event-loop` | covered |
| 4 | Implement `once()` and `memoize()` | `implement-once-and-memoize` (new; cache key, `this`, async rejection trap, all run) | added |
| 5 | Deep-compare nested objects and arrays | `deep-compare-nested-objects-and-arrays` (new; 18 checks run, the JSON.stringify traps measured) | added |

### Round 2: React machine coding (90 minutes)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 6 | Toast system: variants, auto-dismiss, queue, positions, dismiss by ref, no app-wide re-renders | `react-machine-coding-toast-notification-system` (new; run in the browser: queue of 3, ref dismissal, render counts 1 vs 5) | added |
| 7 | 6-box OTP input with paste and keyboard handling | `react-machine-coding-otp-input-paste-keyboard` (new; typing, backspace, arrows, paste and autofill measured) | added |
| 8 | Star rating with half-star support | `react-machine-coding-star-rating-half-star` (new; hover preview, clicks and keys measured) | added |
| 9 | Debounced typeahead search | `react-machine-coding-autocomplete-debounce` | covered |

**The post's point:** requirements keep changing after the first version, so keep components reusable, state clean, and re-renders under control. Each of the three new entries has a table of likely follow-up requirements.

### Round 3: Hiring manager (45 minutes)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 10 | Walk through your most challenging frontend project | `walk-me-through-your-project` | covered (needs your own story) |
| 11 | Explain a production performance bug you fixed | `defend-performance-numbers-30-percent-faster`, `application-is-slow-find-the-cause` | covered (method; needs your own story) |
| 12 | A disagreement with product or design | `disagreement-with-product-or-design-how-to-answer` (new; STAR structure and a fill-in template, no invented story) | added (needs your own story) |
| 13 | What would you change about the Zepto app? | `what-would-you-change-about-our-app-product-critique` (new; use the real app first, then problem, evidence, change, metric, trade-off) | added |
| 14 | Why Zepto over other quick-commerce companies? | `why-do-you-want-to-join-this-company-why-us-over-others` (new; a framework to fill with your own research) | added (needs your own answer) |

These three behavioural entries also give a structure for Report 2 items 8 (disagreement with a manager) and 9 (why Flipkart).

**Study checklist** (tick when you can answer without notes):

- [ ] `once()` and `memoize()` from memory, with the cache key, `this`, and the async failure trap
- [ ] `deepEqual`: Object.is, prototype, key count, recursion, cycles, Date, Map and Set
- [ ] Toast system: external store, `useSyncExternalStore`, a stable `useToast()`, a provider ref, a queue
- [ ] OTP input: one `fill()` for typing, paste and autofill; Backspace on an empty box; arrow keys
- [ ] Star rating: clipped fill, two hit areas per star, hover preview, slider semantics
- [ ] Two written stories (a disagreement, a production performance bug) and three real observations about the company's product

---

## Report 9: 20 advanced JavaScript questions (LinkedIn checklist for Frontend and MERN interviews)

- **Source:** LinkedIn post, pasted 2026-10-16. A checklist in four groups; the tip is to explain in simple words, predict outputs and implement from scratch.
- **Status:** `added`

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Event loop, microtasks vs macrotasks | `explain-the-event-loop`, `event-loop-output-order-timeout-promise-microtask-async` | covered |
| 2 | What happens internally with async/await | `how-async-await-works-internally` (new; generator runner compared with the real thing, microtask turns measured) | added |
| 3 | Call stack and execution context | `execution-context-lexical-environment-scope-chain` | covered |
| 4 | Closures, and how they cause memory leaks | `what-is-a-closure`, `garbage-collection-and-memory-leaks-in-javascript` (new; closure heap sizes measured) | covered + added |
| 5 | `this` in regular functions, arrow functions and classes | `this-keyword` | covered |
| 6 | Prototypal inheritance and the prototype chain | `prototypes-and-the-prototype-chain`, `prototypal-inheritance-in-javascript` | covered |
| 7 | Lexical scope and the Temporal Dead Zone | `var-let-const`, `execution-context-lexical-environment-scope-chain` | covered |
| 8 | `Object.freeze` vs `seal` vs `preventExtensions` | `property-descriptors-freeze-seal-defineproperty` | covered |
| 9 | `call`, `apply` and `bind` | `this-keyword`, `implement-custom-bind-call-apply` (new) | covered + added |
| 10 | Iterators, generators and `Symbol.iterator` | `iterators-generators-and-symbol-iterator` (new; all outputs run) | added |
| 11 | Implement `Promise.all` from scratch | `promise-all-polyfill` | covered |
| 12 | `all` vs `race` vs `any` vs `allSettled` | `promise-allsettled-race-any`, `promise-all-how-it-works` | covered |
| 13 | Race conditions in asynchronous code | `abortcontroller-cancel-requests-and-async-race-conditions` (new; stale response measured), `api-calls-and-race-conditions-in-react`, `nodejs-race-conditions-shared-data-concurrency` | added |
| 14 | Debouncing vs throttling | `debounce-vs-throttle` | covered |
| 15 | How `AbortController` cancels requests | `abortcontroller-cancel-requests-and-async-race-conditions` (new; run against a local server) | added |
| 16 | Implement a deep clone function | `shallow-vs-deep-copy` (includes a recursive `deepClone` with a `WeakMap`) | covered |
| 17 | Implement a custom `bind()` | `implement-custom-bind-call-apply` (new; 16 checks against native bind) | added |
| 18 | Shallow copy vs deep copy | `shallow-vs-deep-copy` | covered |
| 19 | `Map` vs `Set` vs `WeakMap` vs `WeakSet` | `map-set-weakmap-weakset-vs-objects-and-arrays` | covered |
| 20 | How garbage collection works, and what causes memory leaks | `garbage-collection-and-memory-leaks-in-javascript` (new; Map vs WeakMap, timers, listeners and closures measured) | added |

**The post's tip:** explain in simple words, predict the output of tricky snippets, and implement from scratch. The new entries each have runnable code, a measured table and the common mistakes.

**Study checklist** (tick when you can answer without notes):

- [ ] async/await: runs synchronously to the first await, each await is a microtask, a generator driven by promises
- [ ] Iterable vs iterator, a generator by hand, laziness, `next(value)`, `return` and `throw`
- [ ] AbortController: abort, reason, `AbortSignal.timeout`, and "latest wins" for races
- [ ] `call` with a Symbol key, `apply`, and `bind` with `new` support
- [ ] Garbage collection: reachability, mark and sweep, generations; the leak list and how to find one in DevTools

---

## Report 10: Walmart, Frontend Engineer (referral, about 22 LPA), LinkedIn post

- **Source:** LinkedIn post, pasted 2026-10-17. Three rounds: technical, deep technical, managerial and behavioural.
- **Status:** `added`

### Round 1: Technical

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Design a performant web app that renders large data tables with real-time updates | `design-performant-real-time-data-table-react` (new; batching run: 1,800 messages became 15 renders) | added |
| 2 | Reduce the initial page load time of a React app by 40% | `reduce-react-initial-page-load-time-by-40-percent` (new; a measure-first method and a table of levers, no invented numbers) | added |
| 3 | A memory leak in a React app: debug and fix | `garbage-collection-and-memory-leaks-in-javascript`, `useeffect-cleanup` | covered |
| 4 | Consistent rendering and layout across browsers and devices | `cross-browser-and-device-consistency-frontend` (new) | added |
| 5 | Structure and optimise a large-scale React codebase | `structure-and-scale-a-large-react-codebase` (new) | added |

### Round 2: Deep technical

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 6 | How React's reconciliation (Fiber) works internally and why it helps performance | `react-fiber-architecture`, `virtual-dom-reconciliation` | covered |
| 7 | Dynamic theming (light and dark) without performance issues | `dynamic-theming-light-dark-mode-react` (new; attribute toggle: 0 React renders, context toggle: 5 renders for 5 toggles) | added |
| 8 | A dashboard lags when users apply filters: profile and optimise | `dashboard-lagging-when-filters-change-profile-and-optimise` (new; 2,122 vs 189 row renders over 12 keystrokes), `react-find-and-fix-unnecessary-re-renders` | added |
| 9 | Client-side caching, API retries and error boundaries | `client-side-caching-api-retries-and-error-boundaries-design` (new; retry helper run), `error-boundaries` | added |
| 10 | Managing global state with multiple teams | `context-vs-redux-zustand-react-query`, `redux-toolkit-and-managing-global-state-in-large-apps`, `structure-and-scale-a-large-react-codebase` | covered |
| 11 | Accessibility and WCAG compliance | `accessibility-wcag-compliance-react-frontend` (new; checklist and process, snippets not run) | added |

### Round 3: Managerial and behavioural

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 12 | A feature delivered under a tight deadline: prioritise and execute | `deliver-a-frontend-feature-under-a-tight-deadline-how-to-answer` (new; structure and a fill-in template, no invented story) | added (needs your own story) |
| 13 | A disagreement with a designer or backend developer | `disagreement-with-product-or-design-how-to-answer` (applies to a backend developer too) | covered (needs your own story) |
| 14 | A production build that caused a major UI issue: response and fix | `production-build-caused-a-major-ui-issue-how-to-answer` (new; incident order and production-only causes) | added (needs your own story) |
| 15 | Explain TTI, FCP and CLS to non-technical stakeholders | `explain-web-performance-metrics-to-non-technical-stakeholders` (new; one plain question per metric) | added |

**Study checklist** (tick when you can answer without notes):

- [ ] Real-time table: server paging, virtualisation, a normalised store, batching to one render per frame, sequence numbers on reconnect
- [ ] The 40% load question: set a metric and a baseline, find what dominates, less JavaScript and the LCP image first, then verify
- [ ] Filter lag: profile, move state down, memoise rows and derived data, `useDeferredValue`, virtualise
- [ ] Theme: CSS variables, an attribute on `html`, an inline script before first paint, light, dark and system
- [ ] Retries: transient errors only, exponential backoff with jitter, never blind retries of writes; error boundaries do not catch event handlers
- [ ] Accessibility: semantic HTML, keyboard and focus, labels, contrast, then axe plus manual tests
- [ ] Two written stories (a tight deadline, a production incident) and one plain-language explanation of LCP, INP and CLS

---

## Report 11: Myntra, Frontend Engineer SDE-2, Bangalore (about 34 LPA), LinkedIn post

- **Source:** LinkedIn post, pasted 2026-10-22. Four rounds: an online assessment, DSA live coding, the hiring manager, HR.
- **Style:** the first LinkedIn report with **hard DSA for a frontend role** (linked lists, trees, sliding window), after a JavaScript basics assessment. The post says to practise explaining the approach **and the complexity**, not only writing code.
- **Status:** `mapped` (the gaps are listed in the JavaScript checklist as items 66 to 70; no site entries were written yet)

### Round 1: Online assessment (60 minutes, HackerRank)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Flatten a deeply nested array without `flat()` | `flatten-nested-array` | covered |
| 2 | Find the first non-repeating character in a string in O(n) | none | **gap** (JS checklist item 66) |
| 3 | MCQs: hoisting | `scope-and-hoisting`, `var-let-const` | covered |
| 4 | MCQs: closures | `closures`, `what-is-a-closure` | covered |
| 5 | MCQs: type coercion | `operators-and-coercion` | covered |
| 6 | MCQs: the event loop | `the-event-loop`, `explain-the-event-loop`, `event-loop-output-order-timeout-promise-microtask-async` | covered |
| 7 | `localStorage` vs `sessionStorage` | `localstorage-vs-sessionstorage-vs-cookies` | covered |

### Round 2: DSA live coding

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 8 | Merge K sorted linked lists | none | **gap** (JS checklist item 67) |
| 9 | Lowest Common Ancestor in a binary tree | none | **gap** (item 68) |
| 10 | Sliding window maximum | none (only a rate-limiting entry that uses a sliding window, a different problem) | **gap** (item 69) |
| 11 | Explain your approach and its time and space complexity out loud | none | **gap** (item 70) |

### Round 3: Hiring manager

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 12 | Discuss your most complex frontend project | `walk-me-through-your-project` | covered (needs your own story) |
| 13 | Your role and contributions in that project, the decisions, the challenges and the impact | `walk-me-through-your-project` | covered (needs your own story) |

### Round 4: HR

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 14 | Why do you want to join Myntra | `why-do-you-want-to-join-this-company-why-us-over-others` | covered |
| 15 | Team fit | the same entry covers what you look for in a team; no entry on culture fit as such | partly covered |
| 16 | Compensation expectations | none | **gap** (how to answer: research the range, give a range, anchor on value, never lie about the current salary) |

**Study checklist** (tick when you can answer without notes):

- [ ] First non-repeating character: one pass to count (a `Map`), one pass to find, O(n) time and O(k) space for k distinct characters; also the single-pass-with-order variant
- [ ] Merge K sorted lists: a min-heap of the K heads (O(N log K)) vs merging pairs (divide and conquer, also O(N log K)) vs one by one (O(NK))
- [ ] Lowest Common Ancestor: recursion on a binary tree in O(n); then the binary search tree shortcut in O(h), and the case where one node is missing
- [ ] Sliding window maximum: a monotonic deque of indices, O(n); why the brute force is O(nk)
- [ ] Say the complexity of every solution before being asked, time and space, and why
- [ ] A 5-minute walkthrough of your most complex project: the problem, your role, two decisions with trade-offs, one failure, the measured result
- [ ] Compensation: a researched range and one calm sentence

---

## Report 12: "React toughest interview series", challenge 2 (state feels one step behind), LinkedIn post

- **Source:** LinkedIn post, pasted 2026-10-22. One question with a worked example and a closing challenge.
- **Style:** a single tricky React question: state is a snapshot, batching, functional updates.
- **Status:** `mapped` (everything is already covered; set to `reviewed` when you answer the challenge without notes)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Why doesn't `setState()` immediately update the state variable? How do batching and functional updates work? | React master list **#4** (studied in depth), `react-usestate-batching-functional-updates`, ReactExamples `/examples/use-state` | covered |
| 2 | Three `setCount(count + 1)` calls and a `console.log(count)` in one handler: what are the display and the log? (1, and the old value) | the same entry; this is panel 1 of `/examples/use-state` | covered |
| 3 | The same handler with `setCount(c => c + 1)` three times | the same entry | covered |
| 4 | Challenge: what is shown after one click for `setCount(count + 5); setCount(c => c + 2); setCount(c => c * 2);` | worked below | covered |

**Worked answer to the challenge** (the post does not say the starting value; the usual one is 0):

```
queue, starting from count = 0 (the snapshot of this render):
  setCount(count + 5)   -> "replace with 5"   (count is 0 in this render, so 0 + 5)
  setCount(c => c + 2)  -> 5 + 2 = 7
  setCount(c => c * 2)  -> 7 * 2 = 14
shown: 14
```

In general: `(count + 5 + 2) * 2`. A plain value replaces the queue's result; each updater receives the result so far.

**Study checklist:**

- [ ] State is a snapshot of one render: the variable never changes inside the running function
- [ ] Three `setCount(count + 1)` calls give +1; three updaters give +3
- [ ] Mixed queue: a value replaces, an updater transforms, processed in order (the challenge gives 14 from 0)
- [ ] Batching: one render for many updates; automatic in React 18 everywhere, only inside React events before

---

## Report 13: Oracle, Full-stack Developer (14 LPA offer), a friend's experience on LinkedIn

- **Source:** LinkedIn post, pasted 2026-10-22. Three rounds: technical coding, tech lead discussion, managerial.
- **Style:** five short JavaScript coding tasks, then a project and fundamentals discussion, then behavioural questions.
- **Status:** `mapped` (one DSA gap already on the JavaScript checklist; three behavioural gaps)

### Round 1: Technical coding

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Flatten a nested array without `flat()` | `flatten-nested-array` | covered (also in Reports 9 and 11) |
| 2 | Implement a debounce function | `debounce-vs-throttle`, `memoization-debounce-throttle`, `debounce-a-search-box`; ReactExamples `/examples/debounce` | covered |
| 3 | Group an array of objects by a property with `reduce()` | `group-array-of-objects-by-key`, `map-filter-reduce` | covered |
| 4 | First non-repeating character in a string | none | **gap** (JavaScript checklist item 66; asked in Reports 11 and 13) |
| 5 | A promise-based delay function (`sleep`) | `print-numbers-1-to-10-with-a-one-second-delay`, `how-async-await-works-internally` | covered |

### Round 2: Tech lead discussion

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 6 | Explain the architecture of your recent project | `walk-me-through-your-project`, `design-architecture-for-a-large-scale-web-application` | covered (needs your own story) |
| 7 | How does the event loop work? | `the-event-loop`, `explain-the-event-loop` | covered |
| 8 | Synchronous vs asynchronous execution | `call-stack-and-async`, `promises-vs-async-await` | covered |
| 9 | How do you optimise React components for performance? | React master list **#19, #20** (`react-performance-optimisation`, `react-find-and-fix-unnecessary-re-renders`) | covered |
| 10 | Closures and their practical use | `closures`, `what-is-a-closure` | covered |
| 11 | Manage API calls efficiently in large applications | React master list **#23** (`api-calls-and-race-conditions-in-react`), **#41** (`client-side-caching-api-retries-and-error-boundaries-design`), `tanstack-query`, `rest-caching` | covered |

### Round 3: Managerial

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 12 | A deployment that caused a UI issue, and how you handled it | `production-build-caused-a-major-ui-issue-how-to-answer` | covered (needs your own story) |
| 13 | Last-minute design or functionality changes from the client | none | **gap** (behavioural: acknowledge, size the change, trade scope or date, write it down, protect quality) |
| 14 | Balancing performance optimisation and delivery deadlines | `deliver-a-frontend-feature-under-a-tight-deadline-how-to-answer` | partly covered |
| 15 | Collaborating with backend teams and designers | `disagreement-with-product-or-design-how-to-answer` | covered (needs your own story) |
| 16 | Mentoring junior developers | none (only listed as a STAR story in `docs/INTERVIEW-PLAN.md`) | **gap** (behavioural) |
| 17 | Your career growth plan as a JavaScript developer | none | **gap** (behavioural) |

**Study checklist:**

- [ ] First non-repeating character in O(n); debounce from memory; `groupBy` with `reduce`; a `sleep(ms)` that returns a Promise
- [ ] Two STAR stories you have not written yet: a last-minute client change, mentoring a junior
- [ ] A 60-second career plan for the next three years

---

## Report 14: Wissen Technology, React.js and JavaScript, a friend's experience on LinkedIn

- **Source:** LinkedIn post, pasted 2026-10-22.
- **Style:** hooks questions, two JavaScript concepts, two small JavaScript tasks and a React timer.
- **Status:** `mapped` (everything is covered; the React questions were already studied)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What is `useRef`, and how is it different from `useState`? | React master list **#10** (done), `react-useref`, ReactExamples `/examples/use-ref` | covered |
| 2 | Apart from DOM access, where is `useRef` useful? | the same (timer id, previous value, latest value, flags) | covered |
| 3 | How does `useEffect` work, and how do dependency arrays affect it? | React master list **#5** (done) and **#6** (partly), `useeffect-cleanup`, `useeffect-dependency-array-pitfalls` | covered |
| 4 | Why use cleanup functions inside `useEffect`? | **#5** | covered |
| 5 | `localStorage` vs `sessionStorage`: differences and when to use each | `localstorage-vs-sessionstorage-vs-cookies` | covered |
| 6 | Closures with a practical example | `closures`, `what-is-a-closure` | covered |
| 7 | Event bubbling vs event capturing | `event-bubbling-capturing-delegation`, `dom-events` | covered |
| 8 | Capitalise every word with `split()`, `map()`, `join()` | `capitalize-first-letter-of-each-word` | covered |
| 9 | Print 1 to 10 with a one-second delay | `print-numbers-1-to-10-with-a-one-second-delay` | covered (also in Report 6) |
| 10 | React timer with Start, Pause, Resume, Stop | React master list **#49**, `react-machine-coding-timer-start-stop-pause-resume`, ReactExamples `/examples/timer-controls` | covered (also in Report 6) |

**Study checklist:**

- [ ] `useRef` vs `useState` in one sentence, plus three uses that are not the DOM
- [ ] The timer with all four buttons, from memory, with the interval cleaned up
- [ ] Bubbling vs capturing, and where `stopPropagation` and delegation fit

---

## Report 15: "Core React" study post: the controlled `<textarea>` (LinkedIn, not an interview)

- **Source:** LinkedIn study-notes post, pasted 2026-10-22. It lists topics, not interview questions.
- **Status:** `mapped` (no gap)

| # | Topic in the post | Where in PrepHub | Status |
|---|---|---|---|
| 1 | A controlled `<textarea>` with `useState` (`value` and `onChange`), the initial value, `placeholder`, `rows`, `cols`, `maxLength` | React master list **#15** (controlled vs uncontrolled), `controlled-forms-basics`, `controlled-vs-uncontrolled` | covered (a textarea behaves exactly like an input in React: `value` plus `onChange`) |
| 2 | A live character counter with `text.length`, and basic validation | `controlled-forms-basics`, `forms-with-react-hook-form` | covered |

---

## Report 16: "Today's learning" study post: modern JavaScript used by React (LinkedIn, not an interview)

- **Source:** LinkedIn study-notes post, pasted 2026-10-22. A list of six topics.
- **Status:** `mapped` (no gap)

| # | Topic in the post | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Object destructuring and array destructuring | `objects-and-destructuring` | covered |
| 2 | Spread operator | `merge-two-objects-nested-spread`, `modern-javascript-features` | covered |
| 3 | Rest operator and rest parameters | `functions`, `objects-and-destructuring`, `currying-and-function-composition` | covered |
| 4 | Optional chaining `?.` (and `??`) | `objects-and-destructuring`, `operators-and-coercion`, `modern-javascript-features` | covered |
| 5 | `localStorage` and `sessionStorage` | `localstorage-vs-sessionstorage-vs-cookies` | covered |

---

## Report 17: CTS (Cognizant) Tech, "Real Interview Experiences #01" (CodeWithKG, a 12+ years author), LinkedIn post

- **Source:** LinkedIn post, pasted 2026-10-22. Nine questions "actually discussed": senior system design and backend scenarios.
- **Style:** all scenario questions: design it, then say how it fails and how you keep it consistent. Not React.
- **Status:** `mapped` (the gaps are listed in `docs/INTERVIEW-PLAN.md`; no site entries written)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Design a real-time notification system for millions of users: unread counts, targeted notifications | `design-event-driven-notification-system-slack-discord` (fan-out, per-user preferences, outbox) | partly covered (no unread-count design: a per-user counter in Redis plus a read cursor) |
| 2 | SSE vs WebSockets: which and why | `websockets-vs-polling-vs-sse`, `rest-realtime-options` | covered |
| 3 | The last product is bought but payment fails: handle the distributed transaction | `design-checkout-no-duplicate-orders-no-overselling` (reserve stock, release on failure) | partly covered (no dedicated saga and compensation entry) |
| 4 | The database update succeeds but publishing the event fails: keep it consistent | the outbox is mentioned in `design-event-driven-notification-system-slack-discord`, no dedicated entry | partly covered (**gap**: transactional outbox) |
| 5 | Implement the Circuit Breaker pattern | one sentence in `redis-cache-with-fallback` | **gap** (states closed, open, half-open; a counter, a timeout, a trial request) |
| 6 | A bulk Excel upload with validation, duplicate detection and real-time progress | `long-running-and-bulk-operations` (a job with status, a webhook) | partly covered (**gap**: validation and duplicates per row, progress over SSE) |
| 7 | Give unique random numbers to 100 concurrent users without repetition | none | **gap** (a shuffled pool with an atomic pop, `SPOP` in Redis, or a unique constraint with retry) |
| 8 | Fifteen features are merged, the client wants to release ten | `cfg-feature-flags`, `git-merge-vs-rebase-resolve-conflicts` | partly covered (**gap**: revert the five, or cherry-pick the ten onto a release branch, or switch the five off with flags) |
| 9 | How is a custom AI coding agent different from Cursor | `using-github-copilot-and-ai-coding-tools-in-real-work` (no agent content) | **gap** |

**Study checklist:**

- [ ] Notifications: fan-out on write vs on read, unread count as a counter plus a "last read" cursor, targeting by topic and user
- [ ] Failed payment: a saga with a compensating step (release the stock), idempotent steps, retries
- [ ] Transactional outbox: write the event in the same transaction, a relay publishes it, consumers de-duplicate
- [ ] Circuit breaker: the three states, what counts as a failure, a fallback, and a half-open probe
- [ ] Bulk upload: chunk, validate each row, report row errors, duplicate keys, progress as a job
- [ ] Unique numbers under concurrency: an atomic operation, never "check then insert"
- [ ] Partial release: feature flags first, then revert or cherry-pick, and how you test the result

---

## Report 18: "24 frontend interview challenges that test real engineering skills" (LinkedIn list post)

- **Source:** LinkedIn post, pasted 2026-10-22. A list of 24 topics in four groups. The post itself says: do not memorise 24 answers.
- **What interviewers want (the post):** structured problem-solving, profiling and debugging, trade-off analysis, security awareness, production-ready practice.
- **Status:** `added` (six new rows in the React master list, numbers 53 to 58; the rest mapped)

### React and performance

| # | Challenge as listed | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Optimise rendering for 10,000+ records | React master list **#22**, **#37**, `react-render-a-large-list-virtualisation` | covered |
| 2 | Investigate why JavaScript blocks the UI | **#39** (profile first), `the-event-loop` | covered |
| 3 | Prevent unnecessary re-renders | **#19** | covered |
| 4 | Debug memory leaks in React | `garbage-collection-and-memory-leaks-in-javascript`, `useeffect-cleanup` (**#5**) | covered |
| 5 | Fix stale closures in hooks | studied inside **#4**, **#5**, **#6** and ReactExamples `/examples/use-state-stale-closure`; no row of its own | added as master-list **#53** |
| 6 | Optimise complex, dynamic forms | **#15** touches controlled forms only | added as **#54** |
| 7 | Choose between Redux, Context and local state | **#17**, **#18** | covered |
| 8 | Know when Web Workers make sense | mentioned only inside other entries | added as **#55** |

### Architecture and Next.js

| # | Challenge as listed | Where in PrepHub | Status |
|---|---|---|---|
| 9 | A frontend that scales to 1M+ users | **#42**, **#37**, `design-architecture-for-a-large-scale-web-application` | covered |
| 10 | Server Components vs Client Components | `react-server-components`, `server-vs-client-components-when-to-use` | on site, added as **#57** |
| 11 | SSR, CSR or SSG | Next.js: `rsc-ssr-ssg-isr-csr-ppr-explained` | covered (other topic) |
| 12 | Improve Core Web Vitals | **#38**, **#40** | covered |
| 13 | A micro-frontend architecture | only a mention in `structure-and-scale-a-large-react-codebase` | added as **#58** |
| 14 | Scalable infinite scrolling | **#47**, **#22** | covered |
| 15 | An effective frontend caching strategy | **#41**, `tanstack-query` | covered |
| 16 | Structure routing and state for a large application | **#42**, **#28**, **#17** | covered |

### APIs and security

| # | Challenge as listed | Where in PrepHub | Status |
|---|---|---|---|
| 17 | Prevent API race conditions in search | **#23**, **#46** | covered |
| 18 | Request cancellation, retries and failures | **#23**, **#41** | covered |
| 19 | Protect against XSS and CSRF | `auth-xss-and-token-theft`, `auth-csrf-in-depth`, `markdown-and-xss` | covered (other topic) |
| 20 | Standardise loading, error and empty states | `suspense-and-lazy-loading`, `error-boundaries-in-practice` (no single design answer) | added as **#56** |

### Real-world debugging

| # | Challenge as listed | Where in PrepHub | Status |
|---|---|---|---|
| 21 | The API is fast but the UI freezes: how do you investigate | **#39** | covered |
| 22 | Old search results overwrite newer ones | **#23** (`AbortController`), **#46** | covered |
| 23 | Memory grows after every route change | the memory-leak entries, `useeffect-cleanup` | covered |
| 24 | Several state stores give an inconsistent UI | **#17**, **#18** | covered |

**Study checklist:**

- [ ] For each of the four debugging questions: say the order (reproduce, measure, find the dominant cost, change one thing, prove it)
- [ ] Stale closures: three fixes (updater, ref, dependency) and when each is right
- [ ] When a Web Worker pays off (CPU work longer than about 50 ms that is not DOM work) and when it does not

---

## Report 19: JavaScript interview question #124, a `reduce` output puzzle ("85% get it wrong", LinkedIn)

- **Source:** LinkedIn post, pasted 2026-10-22. One predict-the-output question.
- **Status:** `mapped`, answered and run (JavaScript checklist item 71)

```js
const numbers = [10, 20, 30, 40];
const result = numbers.reduce((acc, curr, index) => {
  if (index % 2 === 0) {
    acc.push(curr * 2);
  }
  return acc;
}, { evenIndexValues: [] });
console.log(result);
```

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What does `console.log(result)` print? | `map-filter-reduce`, `javascript-output-based-quick-fire` | covered by the topic; this exact trap is new |

**Answer (run in Node):** nothing is logged. The program **throws** `TypeError: acc.push is not a function`.

- The initial value is the **object** `{ evenIndexValues: [] }`, not an array. On the first call `acc` is that object, and `index 0` is even, so it runs `acc.push(...)`. Objects have no `push` method.
- The fix is to push into the property: `acc.evenIndexValues.push(curr * 2)`, which gives `{ evenIndexValues: [20, 60] }`.
- Or use an array as the initial value: `reduce(..., [])` gives `[20, 60]`.
- The trap: the `if` has no `else`, but the real problem is that `acc` is not the array you mean. Always check what the initial value is before reading the callback.

**Study checklist:**

- [ ] `reduce`: the accumulator is exactly the initial value on the first call; no initial value means the first element is used and the loop starts at index 1

---

## Report 20: Practical interview preparation guide, React, architecture and behavioural rounds (LinkedIn list post)

- **Source:** LinkedIn post, pasted 2026-10-27. Twenty-one questions in three rounds. No company named.
- **What it shows:** the round order (fundamentals, then architecture and design, then managerial), and which topics a frontend interview keeps returning to.
- **Status:** `added` (six new rows in the React master list, numbers 63 to 68; the rest mapped; JavaScript list item 8 gains this report)

### Round 1: React and frontend fundamentals

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Build a React component that fetches API data and displays it in a table | React master list **#48** (custom hook, errors, list), **#23**, `react-machine-coding-usefetch-custom-hook`; ReactExamples `/examples/use-fetch` | covered |
| 2 | Props vs state: how do they differ? | **#35**, `state-vs-props` | covered |
| 3 | When would you use `useEffect` instead of `useLayoutEffect`? | **#8**, `react-lifecycle-to-hooks-uselayouteffect`; the order of layout effects, effects and cleanups is shown in `Prephub_React_Tanstack` at `/dev/react-19` | covered |
| 4 | How do you identify and fix React performance bottlenecks? | **#20**, **#19**, **#39** | covered |
| 5 | Explain event delegation and its benefits | JavaScript list **#8**, `event-bubbling-capturing-delegation`, `dom-events` | covered (JavaScript) |
| 6 | Create a responsive layout using Flexbox or CSS Grid | only a mention inside `cross-browser-and-device-consistency-frontend` (**#45**) | added as **#63** |
| 7 | Web Components vs React components: what distinguishes them? | no entry | added as **#64** |
| 8 | How do you troubleshoot browser compatibility issues? | **#45** | covered |
| 9 | Explain the Virtual DOM and React's rendering process | **#1**, **#3**, `virtual-dom-reconciliation` | covered |

### Round 2: Architecture and system design

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 10 | Design a real-time chat interface using React and WebSockets | server and protocols: Node.js `design-real-time-chat-application-websockets-socket-io`, `websockets-vs-polling-vs-sse`; REST APIs `rest-realtime-options`. The React client side is missing | added as **#65** (partly covered) |
| 11 | Explain the architecture of a complex frontend application you have built | **#42**, `walk-me-through-your-project` (Project and Scenario Questions) | covered |
| 12 | How would you gradually migrate a legacy JavaScript codebase to TypeScript? | only `typescript-strict-mode-tsconfig` (compiler settings) | added as **#66** |
| 13 | How do you manage API version changes and inconsistent response formats? | server side: `api-versioning`, `rest-versioning`. The frontend side (an adapter layer, runtime validation, tolerant parsing) is missing | added as **#67** (partly covered) |
| 14 | Which metrics and tools would you use to measure frontend performance? | **#40**, **#38** | covered |
| 15 | Design a reusable component library shared across multiple projects | no entry | added as **#68** |

### Round 3: Managerial and behavioural

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 16 | Describe how you resolved a critical production issue under pressure | `production-build-caused-a-major-ui-issue-how-to-answer` (Project and Scenario Questions) | covered |
| 17 | How do you explain technical trade-offs to non-technical stakeholders? | **#40** `explain-web-performance-metrics-to-non-technical-stakeholders` | covered |
| 18 | What would you do if a client demanded an unrealistic deadline? | `deliver-a-frontend-feature-under-a-tight-deadline-how-to-answer` | covered |
| 19 | How do you coordinate work across design, backend and QA teams? | related: `disagreement-with-product-or-design-how-to-answer`; the coordination story itself is a STAR story to prepare (see `INTERVIEW-PLAN.md`) | partly covered |
| 20 | How do you keep your frontend skills up to date? | related: `using-github-copilot-and-ai-coding-tools-in-real-work`; a personal answer to prepare (see `INTERVIEW-PLAN.md`) | partly covered |
| 21 | How do you prioritise competing tasks when every deadline is urgent? | `deliver-a-frontend-feature-under-a-tight-deadline-how-to-answer` | covered |

**What the new rows should contain when they are written** (not on the site yet):

- **#63 Flexbox or Grid:** one-dimension (Flexbox) vs two-dimension (Grid); a responsive card grid with `repeat(auto-fit, minmax(...))`; media and container queries; a holy-grail layout built live; the traps (min-width on flex items, `gap`, wrapping).
- **#64 Web Components vs React:** custom elements, shadow DOM, slots, templates; style isolation; data flow (attributes, properties and events versus props); where each fits (design systems shared across frameworks); using one inside the other.
- **#65 Real-time chat in React:** a socket hook with connect, reconnect with back-off and cleanup; message state and ordering; optimistic send and acknowledgement; scrolling to the newest message; presence and typing; WebSockets vs SSE vs polling.
- **#66 Gradual TypeScript migration:** `allowJs` and `checkJs`, convert leaf files first, `strict` flags one at a time, types for the API boundary first, a lint ratchet, no big-bang rewrite.
- **#67 API versions and inconsistent responses:** a mapper or adapter layer so components see one shape, runtime validation (zod), tolerant parsing and defaults, a version header or path, feature flags, contract tests.
- **#68 Shared component library:** a design-token layer, headless logic plus styled components, packaging (a monorepo, ESM, tree-shaking), semantic versioning and changelogs, Storybook and visual tests, accessibility built in, how teams adopt and give feedback.

**Study checklist:**

- [ ] Flexbox vs Grid in one sentence each, and a responsive grid without a media query
- [ ] Web Components in four words (custom element, shadow DOM, slot, template) and when React is still the better choice
- [ ] The chat design in order: connection, state, send and receive, reconnect, scroll, scale
- [ ] The migration plan to TypeScript in five steps, with the first file you would convert and why
- [ ] A STAR story for "coordinating design, backend and QA", and an honest answer to "how do you keep your skills up to date"


## Report 21: Four-round frontend interview (technical, vanilla JS machine coding, React machine coding, cultural fit) (LinkedIn post, "Some more questions")

- **Source:** LinkedIn post, pasted 2026-10-27. Twenty-five questions in four rounds. No company named.
- **What it shows:** the post's own takeaway is that frontend interviews test more than React: vanilla JavaScript machine coding, forms with validation and state, and rendering and performance trade-offs.
- **Status:** `added` (React master list rows 69 to 71, JavaScript list row 95 and a new ask on row 70; the rest mapped)

### Round 1: Technical

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Event bubbling vs event delegation | JavaScript list **#8**, `event-bubbling-capturing-delegation`, `dom-events` | covered |
| 2 | `async` vs `defer` and script execution | no entry (only a passing mention in `reduce-react-initial-page-load-time-by-40-percent`) | added as JavaScript **#95** |
| 3 | Why CSS can block rendering | JavaScript **#70** (critical rendering path); the render-blocking CSS answer is not written out | covered by #70 (R21 added) |
| 4 | Implement debounce with cancellation | JavaScript **#35**, `debounce-vs-throttle`, `debounce-a-search-box`; the `cancel` and `flush` methods are the follow-up | covered (note added to #35) |
| 5 | Closures and memory leaks | JavaScript **#1**, **#5**, `garbage-collection-and-memory-leaks-in-javascript` | covered |
| 6 | Discuss your projects and technical decisions | React **#42**, `walk-me-through-your-project` | covered |

### Round 2: Vanilla JavaScript machine coding

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 7 | Live search with debounced API calls, keyboard navigation and click-outside handling, in plain JavaScript | JavaScript **#86**, `react-machine-coding-autocomplete-debounce` (React version, debounce and stale answers). The vanilla version, arrow keys and click-outside are not written out | partly covered (#86 reworded) |
| 8 | React reconciliation and re-renders | React **#1**, **#3**, **#19** | covered |
| 9 | How Context updates affect components | **#17** covers when to choose Context, not what re-renders when the value changes | added as **#71** |
| 10 | Microtasks vs macrotasks and the event loop | JavaScript **#4**, **#6**, `explain-the-event-loop`, `event-loop-output-order-timeout-promise-microtask-async` | covered |
| 11 | SSR vs CSR vs ISR in Next.js | `rsc-ssr-ssg-isr-csr-ppr-explained`, `ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how` (Next.js) | covered |

### Round 3: React machine coding

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 12 | A multi-field PAN / Aadhaar form with validation and error states | related: **#15** `controlled-vs-uncontrolled`, **#60** (textarea validation). A masked, multi-field form is not written out | added as **#69** |
| 13 | Optimise a form with 10+ fields | **#54** `optimise-complex-dynamic-forms-in-react` (not on the site yet) | covered by #54 |
| 14 | Which fields cause unnecessary re-renders | **#19**, **#54** | covered |
| 15 | One state object vs multiple `useState` | no entry | added as **#70** |
| 16 | How dependent fields update | **#70** (derive instead of syncing with an effect) | added as **#70** |

### Round 4: Cultural fit

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 17 | Technical weaknesses and how you improve | related: `rate-yourself-and-describe-your-experience-javascript-react-node` (Project and Scenario Questions); the personal answer is yours to prepare | partly covered |
| 18 | How you approach an unfamiliar codebase | no entry; a method to prepare (see `INTERVIEW-PLAN.md`) | partly covered |
| 19 | A technical decision you regretted | no entry; a STAR story to prepare | partly covered |
| 20 | How you handle feedback from previous rounds | no entry; a short honest answer to prepare | partly covered |

**What the new rows should contain when they are written** (not on the site yet):

- **React #69 PAN / Aadhaar form:** PAN is `AAAAA9999A` (5 letters, 4 digits, 1 letter), Aadhaar is 12 digits with the first digit 2 to 9; uppercase PAN as typed, group Aadhaar as `1234 5678 9012`; validate on blur and again on submit; show the error only after the field was touched; `aria-invalid` and `aria-describedby`; disable submit while invalid; a mask must not break the caret or paste.
- **React #70 State shape:** one object vs several `useState` (related values change together, `useReducer` for many fields, one source of truth); never store what can be derived; dependent fields (country then state) are computed or reset in the same event handler, not with an effect that sets state; why a form library (React Hook Form with uncontrolled inputs) avoids a re-render per keystroke.
- **React #71 Context re-renders:** every consumer re-renders when the `value` changes by `Object.is`, even if it uses another field; an inline object as `value` changes on every parent render; fixes: memoise the value, split contexts (state and dispatch, or by concern), keep state low, `memo` does not stop a context re-render; `use(Context)` in React 19.
- **JavaScript #95 `async` vs `defer`:** a normal script blocks the parser; `async` downloads in parallel and runs as soon as it arrives (order not guaranteed, may run before the DOM is ready); `defer` downloads in parallel and runs in order after parsing, before `DOMContentLoaded`; module scripts are deferred; where each fits (analytics vs the app bundle); `preload` and `fetchpriority`.
- **JavaScript #70 Why CSS blocks rendering (inside the critical rendering path):** the browser needs the CSSOM before it paints (no flash of unstyled content); CSS is render-blocking, and it also blocks scripts that follow it because a script may read styles; keep the critical CSS small and inline, load the rest with `media` or `preload`, avoid `@import` chains; the critical rendering path from HTML to paint.

**Study checklist:**

- [ ] Write the live search in plain JavaScript once: debounce with `cancel`, ArrowUp, ArrowDown, Enter and Escape, click-outside with one document listener, a stale-response guard
- [ ] `async` vs `defer` in two sentences, and which one the app bundle should use
- [ ] The three ways a Context update re-renders more than it should, and the fix for each
- [ ] A PAN and Aadhaar form built with validation on blur, in under 30 minutes
- [ ] One state object or several: the rule you use, and how a dependent field is updated without an effect
- [ ] Answers for weaknesses, an unfamiliar codebase, a regretted decision and feedback (STAR, honest, ending in what changed)

## Report 22: Scenario-based questions, React and Node (LinkedIn post by an interviewer)

- **Source:** LinkedIn post, pasted 2026-10-27. Six scenarios the author asked candidates. No company named.
- **What it shows:** the interviewer's takeaway: years of experience do not equal skill; knowing definitions is not understanding real projects; a strong answer explains **why** the solution fits. The selected candidate stood out for practical understanding and problem-solving.
- **Status:** `added` (React rows 72 to 74, Node rows 49 and 50; Node #3 gains this report)

| # | Scenario as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | The API takes 5 seconds and the component re-renders several times: identify and fix the performance problem | related: React **#19**, **#23**, **#39**; the 5-second wait itself (loading state, cache, abort, stale-while-revalidate) is not framed as a scenario | added as React **#72** |
| 2 | A user adds a product at ₹200, the admin changes the price to ₹300 before checkout: what happens? | related: `react-usereducer-cart` (cart state only). The price rule (the server decides the price) is missing | added as React **#73** |
| 3 | After navigating, the previous page's state appears on the next page: reason and fix | related: `layout-vs-template-nextjs` (Next.js). The cause in React (same component at the same position keeps state; no `key`) is missing | added as React **#74** |
| 4 | 1,000 concurrent requests and the response time suddenly rises: investigate and resolve | pieces only: Node **#1**, **#8**, **#9**, **#16**, **#43** | added as Node **#49** |
| 5 | Two users book the last seat at the same moment: prevent a double booking | Node **#3** (race conditions); the working example is `apps/ReactExamples` PlaceOrder (naive, atomic update, row lock, optimistic version) and its API in `apps/api` | covered (Node #3 gains R22) |
| 6 | The API works in Postman but fails from the React frontend: debug it | partly: `cors` topics are not framed this way | added as Node **#50** |

**What the new rows should contain when they are written** (not on the site yet):

- **React #72 slow API and repeated renders:** measure first (Network panel timing, React Profiler, why-did-you-render); the renders are usually loading, data and error state changes plus a parent re-render, not the API itself; fixes: one request (dedupe, `useQuery`), a skeleton, cache with `staleTime`, abort on unmount or a new request, show stale data while refetching, move slow work on the server (indexes, caching, pagination), a timeout and retry policy, and tell the user about progress.
- **React #73 price changed after add-to-cart:** the client's price is never trusted; the cart stores product id and quantity, the server prices it; re-validate at checkout and return the new price with a clear message; keep a price snapshot only on the order; decide a rule (honour the old price for a short window or ask the user to confirm), and show a diff ("price changed from ₹200 to ₹300").
- **React #74 state from the previous page:** React keeps state when the same component type sits at the same place in the tree, so two routes that render the same component share its state; fix with `key={id}`, or reset in the route; also stale module-level variables, a global store that is not cleared, a cache entry shown as placeholder, Next.js layouts (kept) vs templates (re-created), a form not reset after submit.
- **Node #49 slow under 1,000 concurrent requests:** find the bottleneck by layer: event loop lag (blocking sync code, big JSON), CPU (profile with `--cpu-prof`), database (pool size, slow queries, missing index, N+1), downstream calls (timeouts), memory and GC pauses, connection limits; then fix: caching, pagination, worker threads, clustering and horizontal scale, rate limits, backpressure.
- **Node #50 Postman works, browser fails:** CORS (the browser enforces it, Postman does not): preflight `OPTIONS`, allowed origin, methods and headers, `Access-Control-Allow-Credentials` with a specific origin (not `*`) for cookies; also cookies (`SameSite`, `Secure`, `withCredentials`), mixed content, a proxy and a different base URL, the request body or content-type differences.

**Study checklist:**

- [ ] The first three steps for each scenario, said out loud, before any fix
- [ ] "The server decides the price" and the checkout re-validation flow
- [ ] When state survives navigation, and the `key` fix
- [ ] The layer-by-layer way to find a slowdown, and the CORS preflight steps

---

## Report 23: JavaScript interview question #131, `reduce` with a rest parameter ("80% fail", LinkedIn)

- **Source:** LinkedIn post, pasted 2026-10-27. One predict-the-output question.
- **Status:** `added` (JavaScript row 96, answered and run)

```js
const sum = (...args) => {
  return args.reduce((total, num) => total + num, 0);
};

console.log(sum([1, 2, 3, 4]));
```

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What does `console.log` print? | `map-filter-reduce`, `javascript-output-based-quick-fire` | covered by the topic; this exact trap added as JavaScript **#96** |

**Answer (run in Node):** `01,2,3,4` (a string), not `10`.

- `...args` collects **all** arguments into an array. One argument was passed (the array), so `args` is `[[1, 2, 3, 4]]`.
- `reduce` runs once: `0 + [1, 2, 3, 4]`. `+` with an array converts the array to a string (`"1,2,3,4"`), so the result is the string `"01,2,3,4"`.
- Fix: spread at the call, `sum(...[1, 2, 3, 4])` or `sum(1, 2, 3, 4)`, which gives `10`; or accept an array parameter.
- The trap: rest parameters wrap what you pass; the same `+` coercion is behind `[] + {}` puzzles.

**Study checklist:**

- [ ] `...args` (rest, in a definition) vs `...x` (spread, in a call), and what `args` holds for `sum([1,2,3])`
- [ ] `number + array` converts to a string; `reduce` with `0` starts the sum as a number

---

## Report 24: "Product cart" machine-coding study post (LinkedIn, not an interview)

- **Source:** LinkedIn post, pasted 2026-10-27. A learner's notes after building a cart with add, remove, quantity and a coupon.
- **Status:** `mapped` (a study post: it counts as one more ask for the cart task; React row 75 added)

| # | Topic in the post | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Update one property of an object in state without losing the rest | `state-vs-props`, `react-usestate-batching-functional-updates`, `react-usereducer-cart` | covered |
| 2 | Validate input before processing (the coupon code) | React **#60**, **#69** (validation) | covered |
| 3 | Make functions dynamic and reusable | `custom-hooks` (React) | covered |
| 4 | DRY: compute subtotal, discount and total in one place | derive totals from the items (**#70**: never store what can be derived) | covered |

**What React row 75 should contain:** items as `{id, price, qty}` in a reducer (`add`, `remove`, `setQty`, `applyCoupon`); totals derived in one pure function (subtotal, discount, final) and never stored; coupon validation (case, expiry, minimum amount, percentage vs flat, one coupon at a time); quantity limits and removing at zero; money in integer paise to avoid float errors; persistence in `localStorage`; the vanilla JavaScript version is JavaScript **#44**.

**Study checklist:**

- [ ] Build the cart once with `useReducer`, with the totals as one derived function
- [ ] A coupon that is invalid, expired, or below the minimum: three error messages

## Report 25: "95% fail frontend interviews": 40 React questions that appear in real interviews (LinkedIn list post)

- **Source:** LinkedIn post, pasted 2026-10-27. A list of 40 React questions in four groups; the author sells a preparation guide.
- **Status:** `added` (React master list rows 76 to 82; most of the list was already covered, and the matching rows gain R25)

### React fundamentals

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What is React? Describe its benefits | **#32**, `what-is-react` | covered |
| 2 | React Node vs React Element vs React Component | no entry | added as **#76** |
| 3 | What is JSX and how does it work? | **#33**, `jsx-basics` | covered |
| 4 | State vs props | **#35**, `state-vs-props` | covered |
| 5 | Purpose of the `key` prop | **#2**, `keys-in-lists` | covered |
| 6 | Why avoid array indices as keys | **#2**, `keys-in-lists` | covered |
| 7 | Controlled vs uncontrolled components | **#15**, `controlled-vs-uncontrolled` | covered |
| 8 | Pitfalls of using Context | **#71** (re-renders), **#17** | covered (#71 gains R25) |
| 9 | Benefits of Hooks | **#34**, `functional-vs-class-components-and-why-hooks-were-introduced` | covered |
| 10 | Rules of Hooks | **#9** | covered |

### React Hooks deep dive

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 11 | `useEffect` vs `useLayoutEffect` | **#8** | covered |
| 12 | Purpose of the callback form in `setState` | **#4** | covered |
| 13 | How the dependency array affects `useEffect` | **#5**, **#6** | covered |
| 14 | When to use `useRef` | **#10** | covered |
| 15 | When to use `useCallback` / `useMemo` | **#11** | covered |
| 16 | When to use `useReducer` | **#13**, `react-usereducer-cart` | covered |
| 17 | When to use `useId` | only mentioned in `react-18-19-new-features` | added as **#77** |
| 18 | What does re-rendering mean in React? | **#1**, **#19**, `how-react-renders` | covered |
| 19 | What are React Fragments for? | mentioned in `jsx-basics` | added as **#76** |

### Advanced React concepts

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 20 | What is `forwardRef()` used for? | mentioned in `react-18-19-new-features` and the toast example | added as **#77** |
| 21 | How do you reset a component's state? | **#2** and **#74** (the `key` trick) | covered (#74 gains R25) |
| 22 | Why does React recommend against mutating state? | `state-updates-and-immutability` | added as **#82** (on the site, not in the master list) |
| 23 | What are error boundaries? | **#25** | covered |
| 24 | How do you test React applications? | **#31** | covered |
| 25 | What is React hydration? | Next.js `hydration-what-it-is-and-why-it-matters` | covered (Next.js) |
| 26 | What are Portals used for? | only used inside the toast example | added as **#77** |
| 27 | How do you debug React apps effectively? | no entry | added as **#78** |
| 28 | What is Strict Mode and why use it? | no entry (the double render is explained in `Prephub_React_Tanstack` notes) | added as **#78** |
| 29 | How do you localise React applications? | no entry | added as **#81** |

### Architecture and optimisation

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 30 | What is code splitting in React? | **#21**, `suspense-and-lazy-loading` | covered |
| 31 | How do you optimise Context to reduce re-renders? | **#71** | covered (#71 gains R25) |
| 32 | What are higher-order components (HOCs)? | `functional-vs-class-components-and-why-hooks-were-introduced` (a mention); the runnable example is `apps/ReactExamples` `HigherOrderComponent.tsx` | added as **#80** |
| 33 | What is the Flux pattern and its benefits? | no entry | added as **#79** |
| 34 | One-way data flow and its advantages | `what-is-react` (a mention) | added as **#79** |
| 35 | How do you handle asynchronous data loading? | **#23**, **#48** | covered |
| 36 | Server-side rendering (SSR) and its benefits | Next.js `server-rendering-client-rendering-and-hydration` | covered (Next.js) |
| 37 | Static site generation (SSG) and its benefits | Next.js `ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how` | covered (Next.js) |
| 38 | Presentational vs container components | no entry | added as **#80** |
| 39 | Common pitfalls in data fetching | **#23** | covered |

**What the new rows should contain when they are written** (not on the site yet):

- **#76 Node, Element, Component, Fragment:** a React node is anything renderable (element, string, number, array, `null`); an element is a plain object `{type, props}` that describes UI; a component is a function that returns nodes; `<Fragment>` groups children without a DOM node (and takes a `key`).
- **#77 `forwardRef`, Portals, `useId`:** passing a ref through a component (React 19: `ref` is a normal prop); `createPortal` renders into another DOM node but keeps the React tree (events bubble through the React parent); `useId` gives a stable id that matches on server and client (labels, `aria-*`), not for list keys.
- **#78 Strict Mode and debugging:** Strict Mode double-invokes render and effects in development to expose impure code and missing cleanups (no effect in production); DevTools Components and Profiler, `why-did-you-render`, the console warnings, source maps, breakpoints, error boundaries and logging.
- **#79 Flux and one-way data flow:** action, dispatcher, store, view in a single direction; the reason (predictable updates, easy tracing); Redux as a Flux descendant; props down, events up in React.
- **#80 HOCs and presentational vs container:** a HOC is a function that takes a component and returns a new one (`withAuth`); the trade-offs (wrapper hell, name clashes, props pass-through); hooks replaced most uses; presentational (how it looks) vs container (how it works) and why hooks blur the line.
- **#81 Localisation:** `react-i18next` or `react-intl`, message catalogues per locale, plurals and interpolation, `Intl` for dates, numbers and currencies, right-to-left layouts, lazy-loading locale files, the locale in the URL or the context.
- **#82 Not mutating state:** React compares by reference (`Object.is`), so a mutated object looks unchanged and does not re-render; mutation breaks memoisation and Strict Mode; copy with spread, `map`, `filter`; `immer` for deep updates.

**Study checklist:**

- [ ] The 40 questions as a one-sentence answer each, said out loud
- [ ] Element vs component vs node, with the `{type, props}` object in your head
- [ ] Why Strict Mode renders twice, and what it is trying to catch
- [ ] A Portal modal and a `forwardRef` input, written once

---

## Report 26: Harness, Frontend Engineer (seven rounds: screening, DSA, machine coding, system design, leadership)

- **Source:** LinkedIn post, pasted 2026-10-27. Seven rounds; two links to solved practice questions are not followed.
- **What it shows:** a heavy DSA content for a frontend role (three rounds touch algorithms), plus vanilla JavaScript machine coding, a React page build, and a leadership culture round.
- **Status:** `added` (JavaScript rows 97 to 103, React row 83; the rest mapped)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Previous experience and impactful contributions | `walk-me-through-your-project` | covered (needs your own story) |
| 2 | Career goals and why this company | no entry (behavioural; see `INTERVIEW-PLAN.md`) | partly covered |
| 3 | Problem-solving approach and handling challenges | `disagreement-with-product-or-design-how-to-answer`, `production-build-caused-a-major-ui-issue-how-to-answer` | partly covered |
| 4 | Pattern matching in a string | no entry | added as JavaScript **#97** |
| 5 | Find the next palindrome | no entry | added as JavaScript **#98** |
| 6 | Implement a chainable calculator function | no entry | added as JavaScript **#99** |
| 7 | Split an array into two parts with the smallest absolute difference of sums (prefix sums, negative numbers, time-space trade-offs) | no entry | added as JavaScript **#100** |
| 8 | An n × n memory pattern game in vanilla JavaScript and CSS | no entry (the shopping cart #44 is the nearest UI task) | added as JavaScript **#101** |
| 9 | React rendering and state management | React **#1**, **#19**, **#17** | covered |
| 10 | Deep dive into previous projects | React **#42**, `walk-me-through-your-project` | covered |
| 11 | Frontend system design | React **#37**, **#42**, **#58**, **#65**, **#68** | covered |
| 12 | Gas station problem on a circular route | no entry | added as JavaScript **#102** |
| 13 | A GitHub Pull Request page in React: search, list, status indicators, comments | related: **#46**, **#56**; the build is missing | added as React **#83** |
| 14 | Delete all siblings of a given HTML node but not the node; BFS/DFS and edge cases | no entry | added as JavaScript **#103** |
| 15 | Career growth, work culture, professional values, culture fit | see `INTERVIEW-PLAN.md` | partly covered |

**What the new rows should contain when they are written** (not on the site yet):

- **JS #97 pattern matching:** the usual form is wildcard matching (`?` one character, `*` any run) with two pointers and backtracking, or dynamic programming; the naive search is O(n·m), KMP is O(n+m); state the pattern rules before coding; test the empty string and a pattern of only `*`.
- **JS #98 next palindrome:** mirror the left half onto the right; if the result is not larger, increment the middle and mirror again; carry across 9s; the all-9s case becomes `10…01`; strings, not numbers, for long input; O(n).
- **JS #99 chainable calculator:** each method returns `this` (or a new object) so calls chain, `calc.add(5).multiply(2).value()`; the follow-ups: immutability (return a new calculator), division by zero, an `undo`, and the function-style `calc(1).add(2)` form.
- **JS #100 minimum split difference:** the total is fixed, so look for the prefix whose sum is closest to half; with only positive numbers a single scan of prefix sums works in O(n); with negative numbers the prefix sums are not monotonic, so the split point must be checked at every index (O(n) and O(1) extra); if the two parts need not be contiguous this is the subset-sum partition problem (dynamic programming, O(n·S)). Say which one you were asked.
- **JS #101 memory pattern game:** an n × n grid, a sequence the player must repeat, a state machine (`showing`, `input`, `won`, `lost`), timers cleared on reset, event delegation on the grid, CSS grid with a CSS variable for n, and keyboard access.
- **JS #102 gas station:** if the total gas is less than the total cost there is no answer; otherwise scan once, and when the tank goes negative start again from the next station; O(n) time, O(1) space; why the greedy restart is correct.
- **JS #103 delete siblings of a node:** use `parentNode.children` and remove every child that is not the node (copy the list first, because a live collection changes while you remove); or `previousSibling` and `nextSibling` loops; the BFS/DFS follow-up is about collecting nodes in a tree by a condition; edge cases: no parent, text nodes, only child.
- **React #83 GitHub PR page:** a list with title, author, status badge (open, merged, closed), a search box (debounced, filters on the client), a detail view with comments, add a comment (optimistic), loading, empty and error states, and accessible status text; split into `PrList`, `PrItem`, `StatusBadge`, `CommentList`.

**Study checklist:**

- [ ] Gas station and the next palindrome from memory, with complexity
- [ ] The minimum-difference split: the prefix-sum version and when negatives change it
- [ ] A chainable calculator in 10 minutes, then the immutable version
- [ ] The memory game and the PR page built once with a timer
- [ ] Your answers to "why this company" and "career goals" (see `INTERVIEW-PLAN.md`)

---

## Report 27: Full-stack / JavaScript developer interview (technical, tech lead, managerial) (LinkedIn post, a repeat of Report 13)

- **Source:** LinkedIn post, pasted 2026-10-27. Five coding tasks, six tech-lead questions, six managerial questions.
- **Status:** `mapped` (the questions are the same as Report 13, Oracle, in the same order and words, so this is treated as a repost: no new rows and no counts changed)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 to 5 | Flatten without `flat()`; debounce; group by with `reduce()`; first non-repeating character; a promise-based delay | JavaScript **#3**, **#35**, **#12**, **#11**, **#36** | covered (as Report 13) |
| 6 to 11 | Architecture of your project; the event loop; sync vs async; optimising React components; closures; API calls at scale | React **#42**, **#19**, **#20**, **#23**; JavaScript **#4**, **#1** | covered (as Report 13) |
| 12 to 17 | A deployment that caused a UI issue; last-minute client changes; performance vs deadlines; working with backend and design; mentoring; career plan | `INTERVIEW-PLAN.md` behavioural list (reports 11 and 13) | covered (as Report 13) |

If this is a different interview that happens to use the same questions, tell me and the counts will be raised.

## Report 28: Techstart Group, your own interview (told in chat, 2026-10-28): React Fiber, five scenarios and a coding task

- **Source:** your own account of an interview you attended, told in chat. Seven questions. **Company: Techstart Group** (named by you on 2026-11-09). Next.js questions: #3 and #4.
- **What it shows:** after one definition question the whole interview was **scenarios**: find a bottleneck (twice), design for server rendering and live prices, a Redis experience question, and a small full-stack build.
- **Status:** `added` (React rows 84 and 85, Node row 51; React #3, #19, #22, #37, #39, #57 and Node #16, #49 gain this report)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What is React Fiber? | React **#3**, `react-fiber-architecture` | covered |
| 2 | A table of 10,000 records with search, filter and sorting; typing in the search box re-renders again and again and the page is very slow. How do you find the bottleneck? | React **#39**, **#19**, **#22**, **#37**, `dashboard-lagging-when-filters-change-profile-and-optimise`, `design-performant-real-time-data-table-react` | covered |
| 3 | An e-cart page: the order page is server rendered, the cart panel on the right is fully client-interactive (add, remove, increase, decrease, delete). How is this page rendered? | React **#57**; Next.js `server-vs-client-components-when-to-use`, `client-component-import-server-component-children-pattern`. The e-cart layout itself is not written as a scenario | partly covered (answer in the notes below) |
| 4 | The price of an item on the order page was updated. How does the page get the new price without rebuilding the whole page? | Next.js `isr-incremental-static-regeneration-nextjs-16`, `how-caching-works-internally-nextjs-16`; related **#73**. The "price changed" scenario in one answer is missing | added as **#84** |
| 5 | Where did you use Redis? | Node **#16**, **#6**; `redis-cache-aside-node-example`, `redis-node-ioredis`, `caching-multiple-instances-shared-cache-handler-redis`; your own story is yours to prepare | covered (needs your own story) |
| 6 | A Node API returns about 1,000 records and works locally. In production at 20,000 hits a minute the response time rises from 500 ms to about a minute. How do you find the bottleneck? | Node **#49** (the same kind of scenario as Report 22) | covered by #49 (gains R28) |
| 7 | Machine coding: a React product screen with search, edit and delete; the products live in a static JSON file on the back end; write the APIs for search, add, edit and delete | no entry | added as React **#85** and Node **#51** |

**Answer notes for the new and partly covered ones** (not on the site yet):

- **#3 the e-cart page:** the page is a Server Component (it fetches the order data on the server and sends HTML, no client JavaScript for it). The cart panel is a **Client Component** (`"use client"`) because it needs state and click handlers. Keep the cart state in one place (a store such as Zustand or Context in a client provider, kept in `localStorage` or synced to the server). Pass server data into the client panel as props, and put the interactive part as a small "island" so most of the page ships no JavaScript. Say what is server and what is client, and why.
- **#84 the price changes:** do not rebuild the whole site. Options by freshness: **on-demand revalidation** (`revalidateTag("product-42")` or `revalidatePath` called from a webhook when the price changes) for static or ISR pages; a short time-based `revalidate` for loose freshness; **dynamic rendering** (`no-store`) for pages that must be always right; on the client, refetch the price with polling, SSE or WebSockets for a live update. And never trust the page's price at checkout: the server prices the order (Report 22, #73). Cache tags let one product's page change while the rest stay cached.
- **#2 and #6 find the bottleneck:** say the method before any fix: reproduce, measure, find the layer, fix, measure again. Front end: React Profiler (why it re-rendered, commit time), the Performance panel (long tasks), debounce the search, move filtering out of render (`useMemo` or `useDeferredValue`), virtualise the rows, paginate or filter on the server. Back end: split the time into network, event loop lag, CPU, database, downstream calls, memory; check slow queries and missing indexes, N+1 queries, response size (1,000 records: paginate, select fewer fields, compress), a cache (Redis) for hot reads, pool size, connection limits, a load balancer and horizontal scaling, rate limits and timeouts, and APM or tracing to prove where the time goes. 20,000 hits a minute is about 333 a second, which a single instance with a slow query or no cache can not hold.
- **#85 and #51 product screen and API:** API on Express: `GET /products?q=` (search), `POST /products`, `PUT/PATCH /products/:id`, `DELETE /products/:id`; read the JSON file once into memory, write it back on change (an atomic write: write a temp file then rename, and serialise writes so two requests do not corrupt it); validate input (Zod), return correct status codes (201, 404, 400); React: a debounced search box, a table, an edit form (controlled), delete with confirmation, loading and error states, and the list updated after each action (refetch or update the cache).

**Study checklist:**

- [ ] The bottleneck method in five steps, once for the front end and once for the API
- [ ] The e-cart page: what is a Server Component and what is a Client Component, and why
- [ ] The price-change answer: on-demand revalidation vs polling, and "the server prices the order"
- [ ] A Redis story from your own work (what you cached, the key, the TTL, how you invalidated it)
- [ ] The product CRUD (UI and API) built once in 45 minutes

## Report 29: "Cracked another technical interview round": React deep dive, JavaScript tooling, performance and architecture (LinkedIn list post)

- **Source:** LinkedIn post, pasted 2026-11-10. A topic list in four groups (about 20 topics); no company named.
- **What it shows:** a React-heavy round that mixes internals (batching, stale closures, Fiber, `useDeferredValue`) with practical performance and routing questions.
- **Status:** `added` (React row 86; the rest mapped; JavaScript #22 and #54 and Node #48 gain this report)

### React deep dive

| # | Topic as written | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Component design principles and reusability patterns | related: **#42**, **#68**, **#80**, `custom-hooks`; the principles themselves (composition, props design, single responsibility, compound components) are not written out | added as **#86** |
| 2 | Batching in `useState` (consecutive `setCount(count + 1)`) | **#4**, **#61**, **#62**, `react-usestate-batching-functional-updates` | covered |
| 3 | Stale closures in `setTimeout` and async state updates | **#53**, `react-stale-closures-in-hooks` | covered |
| 4 | Root causes of infinite re-renders with `useEffect`, and how to prevent them | **#6**, **#5**, `useeffect-dependency-array-pitfalls` | covered |
| 5 | Passing refs between parent and child with `useRef` | **#10**, **#77** (`forwardRef`) | covered |
| 6 | `useMemo` vs `useCallback` vs `React.memo` trade-offs | **#11** | covered |
| 7 | React Fiber architecture and its purpose | **#3**, `react-fiber-architecture` | covered |
| 8 | Concurrent features: optimising heavy renders with `useDeferredValue` | **#26** (the answer must include `useDeferredValue` and `useTransition`) | covered by #26 (gains R29) |

### JavaScript fundamentals and tooling

| # | Topic as written | Where in PrepHub | Status |
|---|---|---|---|
| 9 | `call()` vs `apply()`, argument handling, output-based scenarios | JavaScript **#22**, **#88**, `this-keyword`; JSExamples `CallApplyBind` | covered |
| 10 | Tilde (`~`) vs caret (`^`) in `package.json` | Node **#48** (semver and lockfiles), `js-tooling` | covered (#48 gains R29) |

### Performance and optimisation

| # | Topic as written | Where in PrepHub | Status |
|---|---|---|---|
| 11 | Handling many concurrent API calls efficiently | React **#23**; JavaScript **#54** (parallel awaits, concurrency limits), **#84** (async pool) | covered |
| 12 | Client-side filtering across 1,000+ rows | React **#39**, **#37**, **#22**, **#46** (also the Report 28 table scenario) | covered |
| 13 | Debouncing, memoisation, list virtualisation, pagination, fewer renders | React **#20**, **#19**, **#22**, **#24** | covered |

### Architecture and routing

| # | Topic as written | Where in PrepHub | Status |
|---|---|---|---|
| 14 | Role-based access control (RBAC) | React **#29**, `react-protected-routes-rbac` | covered |
| 15 | A graceful 404 / Page Not Found in React Router | React **#28** (a `path="*"` route; the answer must include it) | covered (#28 gains R29) |
| 16 | Global state with Redux Toolkit | React **#18** | covered |
| 17 | Reconciliation and why unique keys matter | React **#1**, **#2** | covered |

**What the new row should contain** (not on the site yet):

- **#86 component design and reusability:** one job per component (single responsibility), small and composable; composition over inheritance (`children`, slots as props); controlled props with sensible defaults; keep state at the lowest useful level; extract logic into custom hooks and keep components for markup; compound components (`Tabs`, `Tab`) and render props where they fit; a HOC for wrappers; consistent prop names and TypeScript types; accessibility built in; avoid prop drilling and "boolean prop explosion" (`isPrimary`, `isLarge`...); document with Storybook.

**Study checklist:**

- [ ] `setCount(count + 1)` three times vs the functional form, and what batching does in React 18
- [ ] A stale closure in `setTimeout`: why it happens and two fixes (functional update, ref)
- [ ] The three causes of an infinite effect loop (no dependency array, a state set in the effect that is also a dependency, a new object or function each render)
- [ ] `useDeferredValue` in one sentence and a 1,000-row filter example
- [ ] `~1.2.3` vs `^1.2.3`: the version ranges each allows
- [ ] The 404 route and the RBAC route guard, as a small router setup

## Report 30: Razorpay, Frontend (three rounds: machine coding, hiring manager, UI engineering and web fundamentals) (LinkedIn post)

- **Source:** LinkedIn post, pasted 2026-11-10. The start of Round 1 (the coding task itself) was cut off in the paste; only its discussion topics are listed. Rounds 2 and 3 are complete.
- **What it shows:** the round 1 goal is "maintainable and scalable", not just working: reusable APIs, accessibility, large data. Round 3 is browser fundamentals plus a custom hook to write.
- **Status:** `added` (React row 87, JavaScript row 104; the rest mapped; JavaScript #70, #71, #73, #95 and several React rows gain this report)

### Round 1: Machine coding (discussion topics)

| # | Topic as written | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Component structure and reusable APIs | React **#86**, **#42**, **#68** | covered |
| 2 | Search filtering and state management | React **#46** (debounced search), **#70** (state shape), **#17** | covered |
| 3 | Accessibility and keyboard navigation | React **#44**, `accessibility-wcag-compliance-react-frontend`; the keyboard part of **#46** | covered |
| 4 | Handling large datasets efficiently | React **#22**, **#37**, **#39** | covered |
| 5 | When to use pagination or list virtualisation | React **#24**, **#22** | covered |

### Round 2: Hiring manager

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 6 | Walk through your current and previous projects | `walk-me-through-your-project`, React **#42** | covered (needs your own story) |
| 7 | Your individual contributions and technical decisions | `walk-me-through-your-project`; a STAR story with the problem, the trade-off and the result | partly covered |
| 8 | Why are you interested in Razorpay? | no entry (a "why this company" answer; see `INTERVIEW-PLAN.md`) | partly covered |
| 9 | What are you looking for in your next role? | no entry (career goals; see `INTERVIEW-PLAN.md`) | partly covered |

### Round 3: UI engineering and web fundamentals

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 10 | Service Workers and their use cases | JavaScript **#73** (no site entry yet) | covered by the list (gains R30) |
| 11 | CORS and cross-origin requests | JavaScript **#71**, `rest-cors-and-csrf`, `fetch-api` | covered |
| 12 | Critical Rendering Path | JavaScript **#70** | covered (gains R30) |
| 13 | REST APIs and HTTP caching | `rest-apis` entries; the HTTP caching part (`Cache-Control`, `ETag`, `304`, CDN) has no row | added as JavaScript **#104** |
| 14 | Script loading and execution, `async` and `defer` | JavaScript **#95** | covered (gains R30; now asked twice) |
| 15 | Explain a challenging project and your approach | `walk-me-through-your-project` | covered (needs your own story) |
| 16 | Design a custom hook that tracks whether a component is mounted | React **#12** is the nearest (`useDebounce`); this hook is not written | added as React **#87** |
| 17 | React Hooks, their use cases and their rules | React **#14**, **#9** | covered |
| 18 | Defend your architectural choices with practical examples | React **#42**, `walk-me-through-your-project` | covered |

**What the new rows should contain** (not on the site yet):

- **React #87 `useIsMounted`:** a `useRef(false)` set to `true` in an effect and back to `false` in the cleanup, returned as a function `() => ref.current` so it does not re-render; a `useCallback` for a stable function; why it is useful (skip `setState` after an async call finishes on an unmounted component); the trap: **Strict Mode** runs the effect, the cleanup and the effect again in development, so set the flag to `true` on every effect run; and the better answer, which is usually to cancel the work (`AbortController`, ignore flag) and not to track "mounted" at all (React 18 removed the "state update on an unmounted component" warning).
- **JavaScript #104 HTTP caching:** `Cache-Control` (`max-age`, `no-cache` vs `no-store`, `public` vs `private`, `immutable`), validators (`ETag` with `If-None-Match`, `Last-Modified` with `If-Modified-Since`) and `304 Not Modified`, `stale-while-revalidate`, content hashes in file names for long caching, CDN and browser caches, and which headers for an API response vs a static asset.

**Study checklist:**

- [ ] A service worker in one paragraph: register, install, activate, fetch, and caching strategies (cache first, network first, stale while revalidate)
- [ ] The critical rendering path and where `async` and `defer` fit
- [ ] `useIsMounted` written from memory, with the Strict Mode trap
- [ ] The headers of one cached static file and one API response
- [ ] Answers for "why this company" and "what do you want in your next role"

---

## Report 31: JavaScript output question: `await` on a function that does not return a Promise (LinkedIn)

- **Source:** LinkedIn post, pasted 2026-11-10. One predict-the-output question with the answer in the post.
- **Status:** `added` (JavaScript row 105, answered and run)

```js
function delay() {
  setTimeout(() => {
    console.log("2");
  }, 1000);
}

async function test() {
  console.log("1");
  await delay();
  console.log("3");
}

test();
```

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What is the output? | JavaScript **#6** (ordering), `event-loop-output-order-timeout-promise-microtask-async`; this exact trap is new | covered by the topic; added as JavaScript **#105** |

**Answer (run in Node):** `1`, `3`, `2`.

- `delay()` starts the timer and returns `undefined`. `await undefined` is the same as `await Promise.resolve(undefined)`: it still gives up control for one **microtask**, but the continuation runs as soon as the current synchronous code and the microtasks are done.
- The timer callback is a **macrotask** and runs about a second later. So `3` prints before `2`.
- Fix: return a Promise that resolves inside the timer: `return new Promise((resolve) => setTimeout(() => { console.log("2"); resolve(); }, 1000))`. Now the output is `1`, `2`, `3`.
- The trap: `await` waits only for a Promise (or a thenable). It does not wait for callbacks, timers or "async-looking" code. Also `async` on `delay` would not help: it would return a promise that resolves at once.

**Study checklist:**

- [ ] `await` on a non-Promise value is still one microtask turn
- [ ] Wrap a callback API in a Promise (`sleep(ms)`), and resolve in the callback

## Report 32: A 42-question JavaScript, Node.js, React, security, SQL and architecture interview (LinkedIn list post)

- **Source:** LinkedIn post, pasted 2026-11-10. Forty-two questions in seven groups; no company named. The questions are short definitions, so expect "why" and "how" follow-ups.
- **What it shows:** a full-stack round with a strong back-end side: Node internals, security basics, SQL theory and microservices.
- **Status:** `added` (Node rows 52 to 58, JavaScript rows 106 and 107; the rest mapped; many existing rows gain this report)

### JavaScript

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What is hoisting? | JavaScript **#9**, `var-let-const` | covered |
| 2 | What is a constructor in JavaScript? | JavaScript **#23** (prototypes and `new`), **#78** | covered (#23 gains R32) |
| 3 | What is a recursive function? | no entry | added as JavaScript **#106** |
| 4 | `setTimeout` vs `setInterval` | related: **#38** (a timer with `setInterval`), **#13**; the comparison itself is not written | added as JavaScript **#107** |
| 5 | The Node.js event loop | Node **#1**, `nodejs-event-loop-phases` | covered (gains R32) |
| 6 | Microtasks and macrotasks | JavaScript **#4** | covered (gains R32) |
| 7 | What is `EventEmitter`? | Node **#29** | covered (gains R32) |
| 8 | How does the callback queue work? | JavaScript **#4**, Node **#1** | covered |
| 9 | What are Promises? | JavaScript **#26**, **#15**, `promises-vs-async-await` | covered (#26 gains R32) |
| 10 | Errors in synchronous and asynchronous code | JavaScript **#53**, `js-error-handling` | covered (gains R32) |

### Node.js

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 11 | What are worker threads? | Node **#9** | covered (gains R32) |
| 12 | Middleware in Express | Node **#4** | covered (gains R32) |
| 13 | The `process` object | no entry | added as Node **#53** |
| 14 | Improving Node.js application security | Node **#12** | covered (gains R32) |
| 15 | Optimising Node.js code and server performance | Node **#49**, **#16**, **#9**, **#43** | covered |
| 16 | A difficult situation you faced in a Node.js application | behavioural: a STAR story (see `INTERVIEW-PLAN.md`) | partly covered |
| 17 | REST frameworks other than Express | no entry | added as Node **#54** |

### React.js

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 18 | The React component lifecycle | React **#8**, `react-lifecycle-to-hooks-uselayouteffect` | covered (gains R32) |
| 19 | Class vs functional components | React **#34** | covered (gains R32) |
| 20 | What is the Virtual DOM? | React **#1** | covered (gains R32) |
| 21 | What is a React Fragment? | React **#76** | covered (gains R32) |
| 22 | Higher-order functions and higher-order components | JavaScript **#57**, React **#80**, `HigherOrderComponent.tsx` | covered (gains R32) |
| 23 | `useEffect` vs `useLayoutEffect` | React **#8** | covered |
| 24 | State-management libraries you have used | React **#17** | covered |
| 25 | What is Redux Toolkit and why use it? | React **#18** | covered (gains R32) |
| 26 | `useNavigate` vs `<Navigate />` | React **#28** (the answer must include this pair) | covered (gains R32) |
| 27 | Designing RBAC in React | React **#29** | covered (gains R32) |

### Security, SQL, architecture and coding

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 28 to 32 | Authentication vs authorisation; encryption vs hashing; symmetric vs asymmetric encryption; salting; common hashing algorithms | related: `jwt-authentication-end-to-end`, `auth-xss-and-token-theft`; no entry for the encryption and hashing basics | added as Node **#52** |
| 33, 34 | Normalisation; 1NF, 2NF and 3NF | no entry in the lists (PostgreSQL topics are in `INTERVIEW-PLAN.md` 5.5) | added as Node **#55** |
| 35, 37 | Optimising an SQL query; subquery vs JOIN | no entry | added as Node **#56** |
| 36 | Transaction management | related: Node **#43** (transactions in Prisma); ACID and isolation levels are not written | added as Node **#57** |
| 38 | Monolith vs microservices | Node **#19** | covered (gains R32) |
| 39, 40 | How you manage microservices; Docker and Kubernetes tools you have used | Node **#47** (Docker and Kubernetes); the microservices management part is missing | added as Node **#58** |
| 41 | Predict the output of Node.js event loop code | JavaScript **#6**, Node **#1** | covered (#6 gains R32) |
| 42 | Predict the output of `for` loops with `var` and `let` | JavaScript **#33** | covered (gains R32) |

**What the new rows should contain when they are written** (not on the site yet):

- **JS #106 recursion:** a base case and a recursive case; each call adds a frame to the call stack, so no base case or too deep gives `RangeError: Maximum call stack size exceeded`; recursion vs a loop; memoisation for overlapping calls (Fibonacci); tail calls (not reliably optimised in JavaScript); typical tasks: factorial, flatten, deep clone, tree walk.
- **JS #107 `setTimeout` vs `setInterval`:** once vs repeatedly; both return an id for `clearTimeout` and `clearInterval`; `setInterval` can drift and bunch up when the callback is slow, so a recursive `setTimeout` is safer; the minimum delay and "at least this long"; clean up in React effects.
- **Node #52 security basics:** authentication (who are you) vs authorisation (what may you do); hashing is one-way (passwords: bcrypt or argon2, slow on purpose), encryption is two-way with a key; symmetric (one key, AES, fast) vs asymmetric (public and private key, RSA or ECC, used for key exchange and signatures); a salt is a random value per password that stops rainbow tables and makes equal passwords hash differently; algorithms: SHA-256 (fast, not for passwords), bcrypt, scrypt, argon2, PBKDF2.
- **Node #53 `process`:** `process.argv`, `process.env`, `process.exit(code)`, `process.on('SIGTERM')`, `process.nextTick`, `process.memoryUsage()`, `process.cwd()`, `process.stdout`, `uncaughtException` and `unhandledRejection`.
- **Node #54 other REST frameworks:** Fastify (fast, schemas, plugins), NestJS (structured, decorators, TypeScript), Koa (small, async middleware), Hapi (configuration-driven); what they add over Express and when you would pick each.
- **Node #55 normalisation:** 1NF (atomic values, no repeating groups), 2NF (no partial dependency on part of a composite key), 3NF (no transitive dependency: non-key columns depend only on the key); why (less duplication, fewer update anomalies); when to denormalise (read-heavy reporting).
- **Node #56 SQL optimisation:** read the plan with `EXPLAIN` and `EXPLAIN ANALYZE`; add the right index (and know when an index is not used); select only the columns you need; avoid N+1 queries; paginate; filter early; avoid functions on indexed columns in `WHERE`; subquery vs JOIN: a JOIN is usually clearer and the planner handles both, a correlated subquery can run once per row, `EXISTS` for "has any".
- **Node #57 transactions:** ACID (atomicity, consistency, isolation, durability); `BEGIN`, `COMMIT`, `ROLLBACK`; isolation levels (read committed, repeatable read, serialisable) and the problems each prevents (dirty read, non-repeatable read, phantom read); locking (`SELECT ... FOR UPDATE`); keeping transactions short.
- **Node #58 managing microservices:** how services talk (REST, messages, events), an API gateway, service discovery, config and secrets, centralised logging, tracing and metrics, retries and circuit breakers, versioned contracts, independent deployment; the Docker and Kubernetes part is your own experience: images, `docker compose`, pods, deployments, services, probes.

**Study checklist:**

- [ ] The five security terms (authentication, hashing, encryption, symmetric, asymmetric, salt) in one sentence each
- [ ] 1NF, 2NF and 3NF with one small table example
- [ ] An `EXPLAIN` of a slow query and the index that fixed it
- [ ] ACID and the isolation levels, with the problem each one solves
- [ ] A STAR story for "a difficult situation in a Node.js application"
- [ ] The `process` object: five properties and methods you actually use

---

## Report 33: "The round went deep": React, Next.js, performance and quality follow-ups (LinkedIn)

- **Source:** LinkedIn post, pasted 2026-11-10. Eleven questions in four groups; no company named. The post notes that the follow-ups asked "why" and "how", not definitions.
- **Status:** `mapped` (everything is already in the lists; the matching rows gain this report)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What are Higher-Order Components? A real-world example | React **#80**, `HigherOrderComponent.tsx` | covered (gains R33) |
| 2 | `useRef` in detail: can you only modify it, or read it too? | React **#10** | covered (gains R33) |
| 3 | `useContext` vs Redux Toolkit, and when to use which | React **#17** | covered (gains R33) |
| 4 | How do you fetch an API with loading and error states? | React **#48**, **#23**, **#56** | covered (gains R33) |
| 5 | CSR vs SSR vs SSG vs ISR, with use cases | Next.js `rsc-ssr-ssg-isr-csr-ppr-explained`, `ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how` | covered |
| 6 | What is hydration, and why does a mismatch happen? | Next.js `hydration-what-it-is-and-why-it-matters` | covered |
| 7 | What do you do to improve performance? | React **#20** | covered (gains R33) |
| 8 | How do you improve LCP, CLS and INP? | React **#40**, **#38** | covered (gains R33) |
| 9 | How would you debug a slow page (Lighthouse, React Profiler, Network tab)? | React **#39**, **#19** | covered (gains R33) |
| 10 | Which Jest APIs do you use (mocking, spies, async testing)? | React **#31** | covered (gains R33) |
| 11 | What do you do for accessibility? | React **#44** | covered (gains R33) |

**Study checklist:**

- [ ] `useRef`: reading and writing `.current`, and why changing it does not re-render
- [ ] Jest: `jest.fn()`, `jest.spyOn()`, `jest.mock()`, fake timers, `async`/`await` and `findBy`
- [ ] LCP, CLS and INP: the cause of a bad score and one fix for each

---

## Report 34: "Ready to lead frontend teams?": 20 advanced architecture and leadership questions (LinkedIn list post, pasted twice)

- **Source:** LinkedIn post, pasted twice on 2026-11-10 (the two pastes are identical, so it is logged once). Twenty questions in five groups.
- **What it shows:** a senior and lead level list: architecture, platform concerns (CI/CD, flags, monitoring) and team leadership.
- **Status:** `added` (React rows 88 to 90; the rest mapped)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Architect a micro-frontend system with independent deployments | React **#58**, `react-micro-frontends-module-federation` | covered (gains R34) |
| 2 | Trade-offs between Redux, Zustand and Context | React **#17** | covered (gains R34) |
| 3 | A design system that scales across multiple teams | React **#68** | covered (gains R34) |
| 4 | Handling shared dependencies in a monorepo | no entry | added as React **#88** |
| 5 | Server-side rendering with hydration for complex applications | Next.js `server-rendering-client-rendering-and-hydration`, `hydration-what-it-is-and-why-it-matters` | covered |
| 6 | React 18 concurrent features and their effect on architecture | React **#26** | covered (gains R34) |
| 7 | Bundle splitting for the best performance across routes | React **#21**, **#38** | covered (gains R34) |
| 8 | Efficient data-fetching patterns | React **#23**, **#41** | covered (gains R34) |
| 9 | A CI/CD pipeline for frontend applications with multiple environments | `ci-cd-pipeline-for-a-full-stack-app` (Docker and configs); Node **#47** | covered |
| 10 | Feature flags in large frontend applications | JavaScript **#92**, React **#89** | covered by #92 (gains R34) |
| 11 | Monitoring and error tracking for production frontend apps | JavaScript **#92** | covered |
| 12 | A/B testing in React applications | no entry | added as React **#89** |
| 13 | Progressive web app features | JavaScript **#73** (service workers and caching), React **#90** | added as React **#90** |
| 14 | Responsive applications that work across devices | React **#63**, **#45** | covered (gains R34) |
| 15 | Offline functionality and data synchronisation | React **#90** | added as React **#90** |
| 16 | Real-time features (WebSockets, Server-Sent Events) | React **#65**, Node **#18** | covered (gains R34) |
| 17 | Establishing code review processes and quality standards | leadership; see `INTERVIEW-PLAN.md` | partly covered |
| 18 | Managing technical debt in large codebases | leadership; see `INTERVIEW-PLAN.md` | partly covered |
| 19 | Mentoring junior developers and conducting technical interviews | leadership; see `INTERVIEW-PLAN.md` (mentoring appears in Reports 11 and 13) | partly covered |
| 20 | Migrating legacy frontend applications to modern stacks | React **#66** | covered (gains R34) |

**What the new rows should contain when they are written** (not on the site yet):

- **React #88 monorepo dependencies:** workspaces (Yarn, pnpm, npm), one lockfile, hoisting vs strict isolation (pnpm), keeping a single version of React and TypeScript across packages (`peerDependencies`, resolutions), internal packages versus published ones, build orchestration and caching (Turborepo, Nx), affected-only builds, ownership with `CODEOWNERS`. In this project the apps deliberately do not share packages (see `CLAUDE.md`): say why.
- **React #89 A/B testing and feature flags:** assign a user to a variant once (a stable id hashed to a bucket) and keep it sticky; a flag provider or context; render the variant without a layout flash (decide on the server or before first paint); track exposure and conversion events; clean up old flags; test both variants.
- **React #90 PWA, offline and sync:** a web app manifest and installability; a service worker with cache strategies (cache first, network first, stale while revalidate); IndexedDB for local data; queueing writes while offline and replaying them (background sync); conflict handling (last write wins, versions or merge); show offline status to the user.

**Study checklist:**

- [ ] The micro-frontend answer with the trade-offs (independent deploys vs shared runtime and duplicated code)
- [ ] A frontend CI/CD pipeline from commit to production, with one environment per stage
- [ ] Your answers for code review, technical debt and mentoring (three short STAR stories)
- [ ] The offline flow: a queued write, the replay and one conflict

## Report 35: "15 practical scenarios worth preparing for" (LinkedIn list post)

- **Source:** LinkedIn post, pasted 2026-11-10. Fifteen scenarios in three groups (performance and React, architecture and security, production engineering); no company named.
- **What it shows:** scenario questions that ask for a method: measure first, find the cause, fix it, then prove the fix (the same pattern as Reports 22 and 28).
- **Status:** `added` (React rows 92 and 93, JavaScript row 111; the rest mapped)

| # | Scenario as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | A React app renders 100,000+ records without freezing the UI | React **#22**, **#37**; JavaScript **#56** (long tasks, Web Workers) | covered |
| 2 | The page loads slowly for users in different countries | React **#38**, **#40** (CDN, caching, image sizes, SSR) | covered |
| 3 | A production SPA keeps using more memory: investigate a leak | JavaScript **#5**, **#74** (heap snapshots), Node **#2** | covered |
| 4 | A third-party library breaks after an upgrade: cause and dependency management | no entry | added as React **#92** |
| 5 | React DevTools shows unnecessary renders: find the bottleneck and verify the fix | React **#19** | covered |
| 6 | Gradually modernise a legacy frontend without disrupting users | React **#66** | covered |
| 7 | Protect sensitive data and reduce security risks in a browser app | JavaScript **#31** (XSS, CSRF, `innerHTML`), `auth-xss-and-token-theft`, `auth-csrf-in-depth` | covered |
| 8 | The UI behaves differently across browsers: reproduce, debug, resolve | React **#45** | covered |
| 9 | A critical feature fails during a traffic spike: immediate steps | Node **#49** (back end); the incident method and the front-end side are missing | added as React **#93** |
| 10 | Structure state in a complex React app: predictable, no wasted renders | React **#17**, **#70**, **#18** | covered |
| 11 | Frontend error tracking, logging and performance monitoring | JavaScript **#92** | covered |
| 12 | Process a huge dataset without blocking the main thread | JavaScript **#56** (Web Workers, chunking, `requestIdleCallback`), React **#55** | covered |
| 13 | A/B testing with controlled rollouts and reliable measurement | React **#89** | covered |
| 14 | A CSS animation stutters on mobile: profile and improve | only a mention in JavaScript **#70** (reflow and repaint) | added as JavaScript **#111** |
| 15 | Real-time updates with WebSockets or another approach | React **#65**, Node **#18** | covered |

**What the new rows should contain when they are written** (not on the site yet):

- **React #92 a library breaks after an upgrade:** reproduce, then bisect (the lockfile diff, `git bisect`, pin the old version and compare); read the changelog and migration guide; check peer dependency and transitive version changes (`yarn why`); isolate with a minimal repro; fix with a patch or a codemod, or pin and plan the upgrade; dependency hygiene: lockfile committed, exact versions, small upgrade PRs, an automated update tool with CI, and tests around the library boundary (a thin wrapper).
- **React #93 production incident and debugging method:** first stop the damage (roll back, turn off the feature flag, a kill switch), then investigate from the evidence (error tracker, source maps, logs, metrics, the release that went out), reproduce with the user's browser, version and data, form a hypothesis, test it, fix, add a test and a monitor, and write a short post-mortem. For a traffic spike: rate limits, caching, queueing, graceful degradation, scale out.
- **JavaScript #111 a stuttering CSS animation:** record with the Performance panel (frames per second, long frames, layout and paint markers); animate only `transform` and `opacity` (compositor, no layout); avoid layout thrashing (read then write in batches); `will-change` sparingly; fewer or smaller layers; `requestAnimationFrame` for script-driven animation; test on a real low-end phone with throttling.

**Study checklist:**

- [ ] The method in four words for every scenario: measure, find the cause, fix, verify
- [ ] The rollback and kill-switch answer for "a feature fails in a traffic spike"
- [ ] The three properties that animate cheaply (`transform`, `opacity`, and `filter` on the compositor in most browsers)

---

## Report 36: Altimetrik, Frontend Developer, Round 1 (30 minutes, 24 LPA expected) (LinkedIn post)

- **Source:** LinkedIn post, pasted 2026-11-10. First technical round: JavaScript, React and Next.js. The interviewer wanted functions written and concepts shown with examples, not only definitions.
- **Status:** `added` (React row 91, JavaScript row 108; the rest mapped)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Write a `curry` function with an example | JavaScript **#80**, **#57**, `currying-and-function-composition`; JSExamples `Currying` | covered (#80 gains R36) |
| 2 | Generator functions: how do they work? | JavaScript **#25** | covered (gains R36) |
| 3 | Event capturing, bubbling and delegation | JavaScript **#8** | covered (gains R36; now asked five times) |
| 4 | JavaScript design patterns | JavaScript **#60** (module, factory), **#61** (observer), **#62** (strategy and DI) | covered (#60 gains R36) |
| 5 | The event loop and execution order | JavaScript **#4** | covered (gains R36) |
| 6 | `WeakMap` vs `WeakSet` | JavaScript **#28**, `map-set-weakmap-weakset-vs-objects-and-arrays` | covered (gains R36) |
| 7 | Prototypal vs classical inheritance | JavaScript **#23**, **#51** | covered (#23 gains R36) |
| 8 | Output: `console.log("Hello, World!")`, `"A"`, `setTimeout` "B", `queueMicrotask` "D", `Promise.then` "C" | JavaScript **#6**; the exact `queueMicrotask` question is new | added as JavaScript **#108** |
| 9 | `useImperativeHandle`: when and why | React **#77** (`forwardRef`); the hook itself is not written | added as React **#91** |
| 10 | `useTransition` and non-urgent updates | React **#26** (the answer must include it) | covered (#26 gains R36) |
| 11 | `useDebugValue`: its purpose | no entry | added as React **#91** |
| 12 | React Hooks and their use cases | React **#14**, **#9** | covered (#14 gains R36) |
| 13 | Dynamic routing in Next.js, and how dynamic route parameters work | Next.js routing entries (`[id]`, `params`, `generateStaticParams`); not a row in the lists | covered by the site (Next.js) |

**Answer (run in Node):** `Hello, World!`, `A`, `D`, `C`, `B`.

- Synchronous code runs first, so `Hello, World!` and `A`.
- `queueMicrotask(D)` and `Promise.resolve().then(C)` both schedule a **microtask**, in that order, so `D` runs before `C`.
- The follow-up: `queueMicrotask` has **no priority** over a promise callback. It ran first only because it was queued first. Swap the two lines and `C` prints before `D`.
- `setTimeout(B, 0)` is a macrotask and runs after all microtasks, so `B` is last.

**What React #91 should contain:** `useImperativeHandle(ref, () => ({ focus, reset }), [])` exposes a small, chosen API of a child to its parent (with `forwardRef`, or `ref` as a prop in React 19) instead of the whole DOM node, used for `focus()`, `scrollTo()`, `play()`; `useTransition` marks a state update as non-urgent (`startTransition`, `isPending`) so typing stays responsive; `useDebugValue(value, format)` adds a label in React DevTools for a custom hook (only useful inside shared hooks).

**Study checklist:**

- [ ] `curry` written from memory, with `fn.length`
- [ ] The microtask order puzzle, with the `queueMicrotask` and `Promise` lines swapped
- [ ] One example each: `useImperativeHandle`, `useTransition`, `useDebugValue`
- [ ] A Next.js dynamic route `app/products/[id]/page.tsx` that reads `params`

---

## Report 37: Frontend interview in three rounds (coding, technical, chat application design) (LinkedIn post)

- **Source:** LinkedIn post, pasted 2026-11-10. No company named. Several questions were links to solved questions that are not in the paste (the polyfill and `mapAsync` ones).
- **Status:** `added` (JavaScript rows 109 and 110; the rest mapped)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Implement a Promise from scratch (18 test cases) | JavaScript **#79** (mini Promise), **#15** | covered (#79 gains R37) |
| 2 | Build a React timer | React **#49**, `TimerControls.tsx` | covered (gains R37; asked three times) |
| 3 | Web security: XSS, CSP and CORS | JavaScript **#31**, **#71** | covered (both gain R37) |
| 4 | Implement a specific polyfill (named in a link, not in the paste) | JavaScript **#43** (`bind`, `call`, `apply`), **#79**, React **#59** | unknown which one; the polyfill group is covered |
| 5 | `MutationObserver` and its use cases | JavaScript **#72** | covered (gains R37) |
| 6 | Number of Islands (DFS and BFS) | no entry | added as JavaScript **#109** |
| 7 | Implement `mapAsync` (named in a link) | related: JavaScript **#84** (async pool); `mapAsync` itself is not written | added as JavaScript **#110** |
| 8 | Rendering 1,000+ items efficiently | React **#22** | covered (gains R37) |
| 9 | Design a chat application: protocols, real-time communication, state, components, accessibility, performance | React **#65**, Node **#18** | covered (both gain R37) |

**What the new rows should contain when they are written** (not on the site yet):

- **JS #109 Number of Islands:** a grid of `1` (land) and `0` (water); count the connected groups of land (4 directions). Loop over every cell; when you find an unvisited `1`, count one island and flood-fill it (DFS with recursion or an explicit stack, or BFS with a queue), marking cells visited (or setting them to `0`); O(rows × columns) time; the recursion-depth trap on a big grid; the follow-up: diagonal connections, island size, the largest island.
- **JS #110 `mapAsync`:** `mapAsync(items, asyncFn, limit?)` returns a promise of the results **in the input order**; all at once is `Promise.all(items.map(fn))`; with a concurrency limit keep a pool of workers that pull the next index; decide what a failure does (reject at once, or collect like `allSettled`); pass the index to the callback.

**Study checklist:**

- [ ] Number of Islands with DFS, then with BFS, with the complexity
- [ ] `mapAsync` with `Promise.all`, then with a concurrency limit
- [ ] The chat design in order (see Report 20): protocol, state, components, accessibility (`aria-live` for new messages), performance (virtualised message list)

---

## Report 38: "A blank white page for some users": a production debugging scenario (LinkedIn story)

- **Source:** LinkedIn post, pasted 2026-11-10. The author had no method and started guessing; the interviewer stopped them. The point: senior frontend work is largely debugging.
- **Status:** `added` (React row 93; JavaScript #69 and React #25 gain this report)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | How do you debug issues that only happen in production? | JavaScript **#69** (source maps and production-only bugs) | covered (gains R38) |
| 2 | Which tools do you use when there are no error messages? | JavaScript **#92** (error tracking), **#69** | covered |
| 3 | How do you reproduce bugs that happen randomly? | React **#93** (the method) | added as React **#93** |
| 4 | Your systematic approach to finding root causes | React **#93** | added as React **#93** |
| 5 | A blank white page for some users, with no error logs | React **#25** (an error boundary stops a white screen), React **#93** | covered by #25 and #93 |

**The method to say aloud** (a short version of React #93): (1) stop the damage: roll back, flag off; (2) gather evidence: who is affected (browser, device, country, release, route), the error tracker and the network tab, the release diff; (3) reproduce with the same browser and data, or add logging and a source-map enabled error report; (4) form one hypothesis and test it, not five at once; (5) fix, add a test, add a monitor, and write a short post-mortem. For a blank page: a render error with no error boundary, a failed chunk load after a deploy (old HTML, new hashes), a blocked script (CSP, an extension), or an unsupported browser feature.

**Study checklist:**

- [ ] The five-step method, in your own words, once for a white page and once for a random bug
- [ ] The three usual causes of "white page for some users": a render error, a stale chunk after a deploy, a browser or extension problem

---

## Report 39: Memory leaks in JavaScript and React (LinkedIn study post, not an interview)

- **Source:** LinkedIn post, pasted 2026-11-10. A study post with causes and prevention.
- **Status:** `mapped` (all of it is already in the lists; JavaScript #5 and React #5 gain this report)

| # | Topic in the post | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What a memory leak is; causes: uncleared timers, listeners, closures, globals, stale references | JavaScript **#5**, `garbage-collection-and-memory-leaks-in-javascript` | covered (gains R39) |
| 2 | In React: no cleanup of subscriptions, async work outliving the component, listeners, effects with timers | React **#5**, `useeffect-cleanup` | covered (gains R39) |
| 3 | Prevention and Chrome DevTools memory monitoring | JavaScript **#74** (heap snapshots), Node **#2** | covered |

**Study checklist:**

- [ ] Five leak causes, with the one-line fix for each
- [ ] A heap snapshot comparison: take one, repeat the action, take another, look at "Objects allocated between snapshots"

---

## Report 40: Lixil, Frontend / Next.js role (the owner's own interview, recorded 2026-11-13)

- **Source:** the owner's own interview (recorded 2026-11-13); the owner listed the questions, 9 in total. This is the complete list.
- **Status:** `mapped` (all 9 answered in chat; none are on the site yet)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | `next/image` instead of a plain `<img>` tag: what are the advantages and disadvantages? | `docs/NEXTJS-INTERVIEW-LIST.md` item 20 (`next/image`, fonts and Core Web Vitals); answered in the mock interview chat | **gap** on the site (answer written in chat only) |
| 2 | Can I import a Server Component inside a Client Component? | Next.js tricky questions (client vs server boundary); answered in chat | **gap** on the site (answer written in chat only) |
| 3 | Implement authentication in a Next.js app: what is the end-to-end process? | Built hands-on in `apps/NextExamples/products-management` (`src/lib/auth.ts`, `src/proxy.ts`, `src/app/auth-actions.ts`); `docs/AUTH-FLOW.md` for the PrepHub API version | covered by the example; answer written in chat only |
| 4 | What is the use of the `auth.js` (`auth.ts`) file? (Auth.js / NextAuth config) | Not built in PrepHub (the example uses its own `src/lib/auth.ts`); answered in chat | **gap** on the site (answer written in chat only) |
| 5 | A Client Component pulls in a 300 KB library: how do you optimize it, and what are the options? | `docs/NEXTJS-INTERVIEW-LIST.md` (performance, bundle size); answered in chat | **gap** on the site (answer written in chat only) |
| 6 | How is the React Server Component (RSC) payload different from HTML? | Next.js tricky questions (SSR vs RSC); answered in chat | **gap** on the site (answer written in chat only) |
| 7 | What is a provider SDK? | Answered in chat (auth, payment and cloud SDKs; server vs client keys) | **gap** on the site (answer written in chat only) |
| 8 | How do you add a strict Content Security Policy with a nonce to the App Router? | Answered in chat (`proxy.ts`, nonce, `strict-dynamic`) | **gap** on the site (answer written in chat only) |
| 9 | Partial Prerendering (PPR): how does it decide what is static and what is dynamic? | Built hands-on in `apps/NextExamples/products-management` (footer streaming, `use cache`, build table with ◐); answered in chat | covered by the example; answer written in chat only |

**Answer outline for question 1:**

- **Advantages:** automatic resizing with `srcset` and `sizes`, modern formats (WebP/AVIF), lazy loading by default, no layout shift (width and height reserve the space), `preload` (older: `priority`) for the LCP image, blur placeholder, optimized images cached on the server. Result: better LCP and CLS, fewer bytes.
- **Disadvantages:** needs an optimization server (CPU, memory, cost on serverless hosts, slow first request per size), remote hosts must be allowed in `images.remotePatterns`, width and height (or `fill` with a sized parent) are required, a wrong `sizes` still downloads big images, SVG and animated GIF gain nothing, static export needs a custom loader or `unoptimized`.
- **Plain `<img>` is fine for:** SVG logos and icons, tiny images, images already served by an image CDN, static export, unknown-size user content.
- **Slips to avoid:** forgetting `sizes`, using preload on every image, forgetting that it is lazy by default (so the hero image needs preload), missing `alt`.

**Answer outline for question 2:** No. `"use client"` is a boundary: whatever a Client Component imports is bundled for the browser and becomes a Client Component (no `async`, no DB, no secrets; `import "server-only"` makes the build fail). A Client Component *can* render a Server Component that a Server Component parent passes in as `children` or a prop (the "donut" pattern): the server renders it and sends the result, not the code. Slips: saying "never", saying the import stays a Server Component, passing non-serializable props.

**Answer outline for question 3:** (1) choose the approach: server-side session in a DB (revocable) or a JWT, with the token in an httpOnly, Secure, SameSite cookie, never localStorage; (2) store users with a slow salted hash (scrypt, argon2 or bcrypt); (3) login Server Action: validate input, look up the user, compare in constant time (dummy hash for unknown e-mails), generic error, rate limit or lockout, create a new session token per login, set the cookie, redirect to a safe `?next=`; (4) logout deletes the session row and the cookie; (5) read the user on the server in a cached `getCurrentUser()`; (6) protect in layers: `proxy.ts` as a fast first gate (cookie exists), the page or layout `requireUser()`, and again in every Server Action and Route Handler, because actions are public POST endpoints; (7) CSRF (SameSite plus Origin check, built into Server Actions), XSS (httpOnly, escaping, CSP), open redirects (`safeNext`), secrets in env; (8) roles and permissions checked on the server, never only in the UI; (9) later: refresh or sliding expiry, password reset, e-mail verification, OAuth or an auth library (Auth.js, Clerk), MFA. Slips: trusting the proxy alone, checking auth only in the UI, storing the JWT in localStorage, a different error for "unknown e-mail" and "wrong password".

**Answer outline for question 4:** In an app that uses Auth.js (NextAuth v5), `auth.ts` is the **one central config file**: `export const { handlers, auth, signIn, signOut } = NextAuth({ providers, session, callbacks, pages, adapter })`. `handlers` is re-exported from `app/api/auth/[...nextauth]/route.ts` (the built-in sign-in, callback, session and sign-out endpoints); `auth()` reads the session in Server Components, Route Handlers, Server Actions and the proxy; `signIn`/`signOut` are used in Server Actions or forms. `providers` (Google, GitHub, Credentials), `session: { strategy: "jwt" | "database" }`, `callbacks` (`jwt`, `session`, `authorized`: add role or id to the token and session, decide access), `pages` (custom login page) and an `adapter` (Prisma or Drizzle, to store users and sessions) all live there. Keep the config that needs Node-only code (adapter, bcrypt) in `auth.ts` and an edge-safe part in `auth.config.ts` if the proxy runs on the edge. Slips: calling it "the login page", forgetting that `auth()` is how you read the user on the server, forgetting that a Credentials provider needs you to verify the password yourself and does not support database sessions by default.

**Answer outline for question 5:** Measure first (`@next/bundle-analyzer` or `next experimental-analyze`, Lighthouse, the Network tab) to prove the library is the cost. Then, in order of impact: (1) **move it to the server**: if it only formats or renders (markdown, syntax highlight, dates, sanitizing), do it in a Server Component so it ships 0 KB; (2) **lazy load**: `next/dynamic` (with `ssr: false` for browser-only things like charts and editors) or `React.lazy` + `Suspense`, or load it on interaction (dynamic `import()` inside the click handler); (3) **replace it** with a smaller one (moment to date-fns or dayjs, lodash to native or `lodash-es`); (4) **import only what you use** (named imports, `optimizePackageImports` in `next.config`, avoid barrel files); (5) **tree-shaking** (ES module builds, `sideEffects: false`); (6) split by route so only the page that needs it loads it; (7) preload on hover or when idle so it feels instant; (8) serve compressed (Brotli) with long cache headers and check duplicates (two versions of one package). Then re-measure and watch INP and LCP. Slips: lazy loading something needed for the first paint (it makes LCP worse), `ssr: false` on SEO content, forgetting a loading fallback, not measuring before and after.

**Answer outline for question 6:** HTML is the **finished page for the browser to paint**: it shows content fast on the first load, but it is just markup, with no component structure, so React must **hydrate** it. The RSC payload is a **compact serialized description of the React tree** (rendered Server Component output, placeholders and references to Client Component bundles with their serialized props, and slots for Suspense that stream in later). React uses it to **update the existing page without a reload**: it merges the new tree and keeps client state (inputs, scroll, open modals). First load sends both: the HTML (for fast display) and the payload inside the page (so React can build its tree and hydrate Client Components). A `<Link>` navigation or `router.refresh()` fetches only the payload (`?_rsc=` request), not HTML. HTML cannot carry client component references or be merged into a live tree; the payload is not for display. Server Components are never hydrated; only Client Components are. Slips: saying the payload is JSON of data, or "SSR and RSC are the same", or that the payload replaces HTML on first load.

**Answer outline for question 7:** A provider SDK is the library a service provider (Auth0, Clerk, Firebase, Stripe, AWS, an AI provider) ships so you call its service with typed functions instead of raw HTTP: it handles tokens, retries, errors and versions, and often has a React part (provider component and hooks) and a server part. In Next.js use the server SDK with the **secret key** in Server Components, Route Handlers and Server Actions (`server-only`), and the browser SDK with the **public key** only where needed. Trade-offs: faster and safer to build, but bundle size, lock-in and updates. SDK is not the same as API, and not the same as a React Context Provider. Slips: a secret key in a Client Component or a `NEXT_PUBLIC_` variable.

**Answer outline for question 8:** A strict CSP uses a **per-request nonce** and `strict-dynamic` instead of allow-listing domains. In `proxy.ts` (Next 16; `middleware.ts` before) create `nonce = Buffer.from(crypto.randomUUID()).toString("base64")`, build the header: `default-src 'self'; script-src 'self' 'nonce-<nonce>' 'strict-dynamic'; style-src 'self' 'nonce-<nonce>'; img-src 'self' blob: data:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`, set it on the **request** headers (so Next reads the nonce and adds it to its own framework and page scripts) and on the **response**. Also pass `x-nonce` and read it with `(await headers()).get("x-nonce")` for your own `<Script nonce={nonce}>` or inline tags. Use a matcher that skips `_next/static`, `_next/image`, the favicon and prefetch requests. In development add `'unsafe-eval'` to `script-src` (React needs it for debugging). Important cost: a nonce changes on every request, so **pages must be rendered dynamically per request** (static generation and ISR cannot carry a nonce; use `await connection()` or other request-time APIs, inside Suspense with Cache Components), which gives up CDN caching of HTML. Alternatives: a hash-based or `'self'` policy for fully static sites, or experimental Subresource Integrity. Roll out with `Content-Security-Policy-Report-Only` and a `report-to` endpoint first. Slips: `'unsafe-inline'` or `'unsafe-eval'` in production, forgetting that nonces break static caching, setting the header only on the response, third-party scripts without the nonce, and calling CSP a replacement for escaping output.

**Answer outline for question 9:** PPR is now **Cache Components** in Next 16 (`cacheComponents: true`; the old `experimental.ppr` flag is gone). Nothing is declared by hand: at **build time** Next prerenders the route with React's prerender API and **tries to finish every component**. A component that completes using only code and cached data (`use cache`, constants, `generateStaticParams` values) becomes part of the **static shell** (HTML plus payload on the CDN). When rendering reaches something that needs **request-time or uncached data** (`cookies()`, `headers()`, `searchParams`, `connection()`, an uncached `fetch` or DB call, `Math.random()` or `new Date()`), that part **postpones** (it suspends) and the nearest **`<Suspense>` boundary's fallback** goes into the shell instead; the hole is rendered at request time and streamed in. So: static = finished at build or cached; dynamic = postponed behind a Suspense boundary. If dynamic access has no Suspense boundary above it, the **build fails** ("accessed outside of Suspense"), so you must either wrap it or cache it. The build table shows ◐ (Partial Prerender) for such routes. Tools to move a part: `use cache` + `cacheLife` + `cacheTag` (make it static or cached), `<Suspense>` (isolate it), `connection()` (force dynamic). Slips: thinking you mark pages static or dynamic, forgetting that Suspense placement decides the shell size, a `cookies()` read high in the layout making everything below dynamic, and mixing it up with ISR (whole page revalidated on a timer).

**Study checklist:**

- [ ] Seven advantages and the main disadvantages of `next/image`, in your own words
- [ ] What `sizes`, `fill`, `preload` and `remotePatterns` do, and why remote hosts must be allowed
- [ ] When you would still use a plain `<img>`
- [ ] The Server Component import rule and the `children` pattern, with a small example
- [ ] The nine-step authentication flow, and why every Server Action must check the user again
- [ ] What `handlers`, `auth`, `signIn`, `signOut`, `providers` and `callbacks` do in an Auth.js `auth.ts`
- [ ] The eight options for a heavy client library, in order, and how to prove the gain with a bundle analyzer
- [ ] HTML vs RSC payload: purpose, content, when each is sent, and why navigation fetches only the payload
- [ ] What a provider SDK is, and which key goes on the server and which in the browser
- [ ] The CSP nonce flow in `proxy.ts`, why `strict-dynamic` is used, and why a nonce forces dynamic rendering
- [ ] How Cache Components (PPR) decides static vs dynamic: finish at build, postpone on request data, Suspense fallback in the shell

## Report 41: Company name forgotten (the owner's own interview, recorded 2026-11-15), backend and database questions

- **Source:** the owner's own interview, told in chat on 2026-11-15; the owner listed six questions and could not remember the company, so it is logged as an unnamed interview. This is the complete list.
- **Status:** `mapped` (questions only; no answers written in this report)

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | Optimistic locking | `optimistic-locking` (site); Node **#3** (race conditions: the version check next to the atomic UPDATE, `SELECT FOR UPDATE` and Redis locks); `repo.example-order.ts` in the API has all strategies | covered |
| 2 | What is the N+1 problem? | `n-plus-one-query-problem` (Databases); Node **#56** (SQL optimisation, N+1) | covered |
| 3 | Normalisation | No site entry; Node **#55** (1NF, 2NF, 3NF, when to denormalise); the PostgreSQL plans cover table design | **gap** on the site (study list only) |
| 4 | Scenario: a large file must be downloaded, but the server times out after 15 seconds. How do you achieve it? | Partly: `long-running-and-bulk-operations` (202 and polling), `streams`, `aws-s3-presigned-and-security`, `rest-timeouts-and-retries`; Node **#28** (large files, `readFile`) | **gap**, added as Node **#59** |
| 5 | How does a JWT work? | `jwt-authentication`, `jwt-authentication-end-to-end`, `session-vs-jwt`; the working example `apps/NodeExamples/jwt-auth` (access JWT, rotating refresh token, CSRF); Node **#11** | covered |
| 6 | How do you secure a cookie? | `auth-cookies-in-depth` (cookies and their security flags), `jwt-cookie-authentication`; Node **#44** | covered |

**Study checklist:**

- [ ] Optimistic locking: a `version` column, `UPDATE ... WHERE id = ? AND version = ?`, zero rows updated means a conflict (retry or tell the user), and when it beats a pessimistic lock
- [ ] The N+1 problem: how to spot it, and the fixes (a JOIN, eager loading, batching with `IN`, a DataLoader)
- [ ] 1NF, 2NF and 3NF in one example each, and when to denormalise on purpose
- [ ] Large download past a 15-second timeout: stream it (the timeout is about idle time, not total time), or a presigned URL straight from object storage, or a background job with `202` and a download link, plus range requests to resume; raising the timeout is the last resort
- [ ] The three parts of a JWT, what the signature proves, why the payload is readable, and why you still need the session check and a refresh token
- [ ] Cookie flags: `HttpOnly`, `Secure`, `SameSite`, `__Host-` prefix, `Path`, a short `Max-Age`, never sensitive data in the value


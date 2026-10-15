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
- Bigger product companies (report 2) add **machine coding without a framework**, **implementing library functions
  yourself** (polyfills), a classic DSA question, and a **behavioural round** that needs your own stories.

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

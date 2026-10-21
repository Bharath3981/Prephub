# React interview questions: master list and tracker

One list of every React question collected so far: the PrepHub React questions, the React machine-coding tasks, and every React
question from the LinkedIn reports (`docs/LINKEDIN-INTERVIEW-REPORTS.md`, reports 1 to 10), with duplicates merged. The order is the
order they are studied in. Model answers live on the site (React, Interview Questions, and Coding Round); this file is the
**queue and the tracker**.

## How this list is used

1. **"Next React question":** take the lowest-numbered question whose status is `todo` (or `partly`). Explain it in depth, in the same shape as the
   `useState` and `useEffect` discussions: the idea in plain words, how it works inside, **many tricky questions with answers**, a one-minute
   interview answer, and a checklist of traps. Then set the status to `done` here and add a short note to the discussion log.
2. **A specific question:** if you name a question or a number, take that one instead.
3. **New questions from LinkedIn or elsewhere:** paste them. They are matched against this list (duplicates are not added again). Questions that
   are not covered get a new row at the end of the matching topic and, when it is a real gap, a new entry on the site in the house format
   (two-sentence interview answer first, then the detailed explanation). The post is logged as the next report in `LINKEDIN-INTERVIEW-REPORTS.md`
   and this file is updated.
4. Status values: `todo` (not studied), `partly` (some of it was covered inside another discussion), `done` (explained in depth with tricky questions).

## Next up

**#6: What are the common useEffect dependency pitfalls?** (`useeffect-dependency-array-pitfalls`)

Progress: **7 done**, 2 partly, 100 todo, out of 109 questions (56 were added on 2026-10-20 in the coverage review; they have no site entry yet).

## Asked most often

| Times asked (reports) | Question | Reports |
|---|---|---|
| 5 | #19 How do you identify and fix unnecessary re-renders in React? | R1, R4, R5, R7, R10 |
| 4 | #1 What is the virtual DOM and how does reconciliation work? | R4, R5, R7, R10 |
| 4 | #5 Explain useEffect: the dependency array, cleanup and common mistakes | R4, R5, R6, R10 |
| 4 | #17 Context API vs Redux vs Zustand vs React Query: how do you choose? | R1, R4, R7, R10 |
| 3 | #18 What is Redux Toolkit, and how do you manage global state in a large application? | R4, R7, R10 |
| 3 | #20 How do you optimise the performance of a React application? | R1, R4, R7 |
| 2 | #3 What is React Fiber? How does it make rendering interruptible? | R7, R10 |
| 2 | #6 What are the common useEffect dependency pitfalls? | R5, R6 |
| 2 | #10 What is useRef, and when do you use it? | R4, R6 |
| 2 | #11 useMemo vs useCallback vs React.memo: when should you NOT use them? | R2, R4 |
| 2 | #12 What is a custom hook? Write useDebounce | R1, R4 |
| 2 | #23 How do you handle API calls in React and avoid race conditions? | R4, R9 |
| 2 | #25 What are error boundaries? | R4, R10 |
| 2 | #48 React live coding: fetch from an API with a custom hook, handle errors, list the titles, then return only the first item | R1, R4 |

Report legend: R1 Synechron, React; R2 Flipkart, frontend; R3 Deloitte, Angular; R4 React question list (post); R5 Backend, React, Node list; R6 Friend, frontend (React and JS); R7 Walmart, full stack; R8 Zepto, frontend SDE-2; R9 20 advanced JavaScript questions; R10 Walmart, frontend.

## The list

### A. Rendering internals

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 1 | What is the virtual DOM and how does reconciliation work? | R4, R5, R7, R10 | done | `virtual-dom-reconciliation` (React) |
| 2 | Why do list items need a key, and why is the index a bad key? | R4 | done | `keys-in-lists` (React) |
| 3 | What is React Fiber? How does it make rendering interruptible? | R7, R10 | done | `react-fiber-architecture` (React) |
| 54 | What is the difference between a React element, a component and a component instance? | you (chat) | todo | `react-element-vs-component-vs-instance` (not on the site yet) |
| 55 | What does Strict Mode do, and why do components render twice in development? | you (chat) | todo | `react-strict-mode-double-render` (not on the site yet) |
| 56 | How does React decide to keep or throw away state, and how do you reset a component's state (the key trick)? | you (chat) | todo | `react-state-preservation-and-reset-with-key` (not on the site yet) |
| 57 | What are portals, and when do you use them (modals, tooltips, event bubbling)? | you (chat) | todo | `react-portals-modals-tooltips` (not on the site yet) |

### B. Core hooks

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 4 | Is setState synchronous? Why use the functional update form? | R4 | done | `react-usestate-batching-functional-updates` (React) |
| 5 | Explain useEffect: the dependency array, cleanup and common mistakes | R4, R5, R6, R10 | done | `useeffect-cleanup` (React) |
| 6 | What are the common useEffect dependency pitfalls? | R5, R6 | partly | `useeffect-dependency-array-pitfalls` (React) |
| 7 | What is the difference between useEffect and event handlers? | R4 | partly | `useeffect-vs-event-handlers-in-react` (React) |
| 8 | Map class lifecycle methods to hooks. useEffect vs useLayoutEffect? | R4 | todo | `react-lifecycle-to-hooks-uselayouteffect` (React) |
| 9 | What are the Rules of Hooks, and why do they exist? | R4 | todo | `react-rules-of-hooks` (React) |
| 10 | What is useRef, and when do you use it? | R4, R6 | todo | `react-useref` (React) |
| 11 | useMemo vs useCallback vs React.memo: when should you NOT use them? | R2, R4 | todo | `memo-usememo-usecallback` (React) |
| 12 | What is a custom hook? Write useDebounce | R1, R4 | todo | `custom-hooks` (React) |
| 13 | When would you choose useReducer over useState? Show a cart reducer. | R2 | todo | `react-usereducer-cart` (React) |
| 14 | Which React hooks do you use in real projects, and when do you use each? | R1 | todo | `react-hooks-used-in-real-projects-and-when` (React) |
| 58 | What is a stale closure in React hooks, and how do you fix it? | you (chat) | todo | `react-stale-closures-in-hooks` (not on the site yet) |
| 59 | What are forwardRef and useImperativeHandle, and what changed in React 19? | you (chat) | todo | `react-forwardref-useimperativehandle` (not on the site yet) |
| 60 | What are useTransition and useDeferredValue? How are they different from debounce? | you (chat) | todo | `react-usetransition-usedeferredvalue` (not on the site yet) |
| 61 | What is useSyncExternalStore, and when do you need it? | you (chat) | todo | `react-usesyncexternalstore` (not on the site yet) |
| 62 | What are useId, useDebugValue and useInsertionEffect for? | you (chat) | todo | `react-useid-usedebugvalue-useinsertioneffect` (not on the site yet) |
| 63 | When should you NOT use useEffect (derived state, events, resetting state)? | you (chat) | todo | `react-you-might-not-need-an-effect` (not on the site yet) |

### C. Data flow and state management

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 15 | Controlled vs uncontrolled components: how do you handle forms in React? | R4 | todo | `controlled-vs-uncontrolled` (React) |
| 16 | What is prop drilling, and how can you avoid it? | R4 | todo | `prop-drilling-and-how-to-avoid-it` (React) |
| 17 | Context API vs Redux vs Zustand vs React Query: how do you choose? | R1, R4, R7, R10 | todo | `context-vs-redux-zustand-react-query` (React) |
| 18 | What is Redux Toolkit, and how do you manage global state in a large application? | R4, R7, R10 | todo | `redux-toolkit-and-managing-global-state-in-large-apps` (React) |
| 64 | Why must state be updated immutably, and how do Immer and structural sharing help? | you (chat) | todo | `react-immutable-state-updates-and-immer` (not on the site yet) |
| 65 | What is derived state, and why is copying props into state an anti-pattern? | you (chat) | todo | `react-derived-state-anti-pattern` (not on the site yet) |
| 66 | Why do all context consumers re-render when the value changes, and how do you avoid it? | you (chat) | todo | `react-context-re-render-problem` (not on the site yet) |
| 67 | What is one-way data flow, and how does a child component talk to its parent? | you (chat) | todo | `react-one-way-data-flow-child-to-parent` (not on the site yet) |
| 68 | How do you build and validate forms (React Hook Form, Zod, Formik)? | you (chat) | todo | `react-forms-validation-react-hook-form-zod` (not on the site yet) |

### D. Performance

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 19 | How do you identify and fix unnecessary re-renders in React? | R1, R4, R5, R7, R10 | todo | `react-find-and-fix-unnecessary-re-renders` (React) |
| 20 | How do you optimise the performance of a React application? | R1, R4, R7 | todo | `react-performance-optimisation` (React) |
| 21 | What is lazy loading, and how does React.lazy work? | R4 | todo | `react-lazy-loading-and-code-splitting` (React) |
| 22 | How would you optimise rendering a large list in React? | R5 | todo | `react-render-a-large-list-virtualisation` (React) |
| 69 | What are PureComponent and shouldComponentUpdate, and how do they compare with React.memo? | you (chat) | todo | `react-purecomponent-shouldcomponentupdate-vs-memo` (not on the site yet) |
| 70 | What is the React Compiler, and does it replace useMemo and useCallback? | you (chat) | todo | `react-compiler-and-automatic-memoisation` (not on the site yet) |

### E. Data fetching and async

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 23 | How do you handle API calls in React and avoid race conditions? | R4, R9 | todo | `api-calls-and-race-conditions-in-react` (React) |
| 24 | How do you implement pagination in React? | R4 | todo | `pagination-in-react-page-based-and-cursor` (React) |
| 71 | How does a server-state library like TanStack Query work (query keys, staleTime, gcTime, invalidation, de-duplication)? | you (chat) | todo | `tanstack-query-how-it-works-query-keys-stale-time-invalidation` (not on the site yet) |
| 72 | How do you implement optimistic updates with rollback? | you (chat) | todo | `react-optimistic-updates-and-rollback` (not on the site yet) |
| 73 | How do you do real-time data in React (polling, Server-Sent Events, WebSocket)? | you (chat) | todo | `react-real-time-data-polling-sse-websocket` (not on the site yet) |

### F. Errors, Suspense and new React

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 25 | What are error boundaries? | R4, R10 | done | `error-boundaries` (React) |
| 26 | What are Suspense and concurrent rendering? | R4 | todo | `suspense-and-concurrent-rendering-in-react` (React) |
| 27 | What is new in React 18, and what changed in React 19? | R1 | todo | `react-18-19-new-features` (React) |
| 53 | Why must an error boundary be a class component, and why is there no hook for it? | you (chat) | done | `error-boundaries` (React); live example in ReactExamples: `/examples/error-boundaries` |
| 74 | What are React Server Components, and how do they differ from SSR? What do 'use client' and 'use server' mean? | you (chat) | todo | `react-server-components-vs-ssr-use-client-use-server` (not on the site yet) |
| 75 | What are React 19 Actions and the form hooks (useActionState, useFormStatus, useOptimistic) and the use hook? | you (chat) | todo | `react-19-actions-form-hooks-and-use` (not on the site yet) |
| 76 | What is hydration, and what causes a hydration mismatch in React? | you (chat) | todo | `react-hydration-and-hydration-mismatch` (not on the site yet) |

### G. Routing, auth and testing

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 28 | What is React Router, and how do you use it? | R4 | todo | `react-router-basics-routes-links-params` (React) |
| 29 | How do you implement protected routes with role-based access in React? | R4 | todo | `react-protected-routes-rbac` (React) |
| 30 | How do you handle an expired access token in React (axios interceptor)? | R4 | todo | `react-axios-interceptor-token-refresh` (React) |
| 31 | How do you test React components with Jest and React Testing Library? What types of test cases have you written? | R1 | todo | `react-testing-jest-rtl-types-of-tests` (React) |
| 77 | How do you test custom hooks, async code and timers (renderHook, MSW, fake timers)? | you (chat) | todo | `react-testing-hooks-async-msw-fake-timers` (not on the site yet) |
| 78 | What are data routers: loaders, actions, nested routes with Outlet and lazy routes? | you (chat) | todo | `react-router-data-router-loaders-actions-outlet` (not on the site yet) |
| 79 | How do you prevent XSS in React (dangerouslySetInnerHTML, URLs, sanitising)? | you (chat) | todo | `react-xss-prevention-dangerouslysetinnerhtml` (not on the site yet) |
| 80 | How do you add internationalisation (i18n) and right-to-left support to a React app? | you (chat) | todo | `react-internationalisation-i18n-rtl` (not on the site yet) |
| 81 | How do you monitor errors and performance in production (Sentry, web-vitals, source maps)? | you (chat) | todo | `react-production-monitoring-sentry-web-vitals-source-maps` (not on the site yet) |

### H. Foundations (quick wins)

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 32 | What is React.js, and what are its key features? | R4 | todo | `react-what-is-react-and-its-key-features` (React) |
| 33 | What is JSX, and how does it work? | R4 | todo | `jsx-what-it-is-and-how-it-compiles` (React) |
| 34 | Functional components vs class components, and why were hooks introduced? | R4 | todo | `functional-vs-class-components-and-why-hooks-were-introduced` (React) |
| 35 | What is the difference between props and state? What is lifting state up? | R4 | todo | `state-vs-props` (React) |
| 36 | What are Synthetic Events in React? | R4 | todo | `react-synthetic-events` (React) |
| 82 | What are Fragments, and why are they needed? | you (chat) | todo | `react-fragments` (not on the site yet) |
| 83 | How does conditional rendering work, and what are its pitfalls (0 && x, null vs false)? | you (chat) | todo | `react-conditional-rendering-pitfalls` (not on the site yet) |
| 84 | How do you style React components (CSS modules, CSS-in-JS, Tailwind), and what are the trade-offs? | you (chat) | todo | `react-styling-css-modules-css-in-js-tailwind` (not on the site yet) |
| 85 | Composition vs inheritance: how do you reuse UI in React (children, slots)? | you (chat) | todo | `react-composition-vs-inheritance-children-slots` (not on the site yet) |
| 86 | React vs Angular vs Vue vs Next.js: what does React not give you, and when do you choose which? | you (chat) | todo | `react-vs-angular-vue-nextjs-when-to-choose` (not on the site yet) |

### I. Design and senior questions

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 37 | How would you design a highly performant web app that renders large data tables with real-time updates? | R10 | todo | `design-performant-real-time-data-table-react` (React) |
| 38 | How would you reduce the initial page load time of a React application by 40%? | R10 | todo | `reduce-react-initial-page-load-time-by-40-percent` (React) |
| 39 | A complex dashboard lags when users apply filters. How do you profile and optimise it? | R10 | todo | `dashboard-lagging-when-filters-change-profile-and-optimise` (React) |
| 40 | What are TTFB, FCP, LCP, TTI, INP and CLS, and how do you explain them to non-technical stakeholders? | R10 | todo | `explain-web-performance-metrics-to-non-technical-stakeholders` (React) |
| 41 | How would you design client-side caching, API retries and error boundaries so the app fails gracefully? | R10 | todo | `client-side-caching-api-retries-and-error-boundaries-design` (React) |
| 42 | How would you structure and optimise a large-scale React codebase for scalability and readability? | R10 | todo | `structure-and-scale-a-large-react-codebase` (React) |
| 43 | How would you implement dynamic theming (light and dark mode) in a large web application without performance issues? | R10 | todo | `dynamic-theming-light-dark-mode-react` (React) |
| 44 | How would you ensure accessibility (a11y) and WCAG compliance in your frontend application? | R10 | todo | `accessibility-wcag-compliance-react-frontend` (React) |
| 45 | How do you ensure consistent rendering and layout across different browsers and devices? | R10 | todo | `cross-browser-and-device-consistency-frontend` (React) |
| 87 | What are micro-frontends, and how would you build one with React (module federation)? | you (chat) | todo | `react-micro-frontends-module-federation` (not on the site yet) |
| 88 | How would you migrate a large legacy or class-based React app to hooks and React 18 or 19 safely? | you (chat) | todo | `migrate-legacy-react-app-to-hooks-and-react-18-19` (not on the site yet) |
| 89 | How do you build a reusable component library or design system (Storybook, tokens, versioning)? | you (chat) | todo | `react-component-library-and-design-system` (not on the site yet) |

### K. Component patterns and code reuse

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 90 | What is a higher-order component (HOC)? Write withAuth and withLoading, and what are the pitfalls (static methods, refs, displayName, creating one inside render)? | you (chat) | todo | `react-higher-order-components` (not on the site yet) |
| 91 | What is the render props pattern, and when do you use it? | you (chat) | todo | `react-render-props-pattern` (not on the site yet) |
| 92 | HOC vs render props vs custom hooks: how do you share logic between components? | you (chat) | todo | `hoc-vs-render-props-vs-custom-hooks` (not on the site yet) |
| 93 | What are compound components (Tabs, Accordion, Select with context)? | you (chat) | todo | `react-compound-components` (not on the site yet) |
| 94 | What is the container and presentational pattern, and is it still relevant with hooks? | you (chat) | todo | `react-container-presentational-pattern` (not on the site yet) |
| 95 | What are React.Children, cloneElement and children-as-a-function, and why are they discouraged? | you (chat) | todo | `react-children-cloneelement-and-function-as-children` (not on the site yet) |
| 96 | How do you design a reusable component API (headless components, controlled and uncontrolled props, slots)? | you (chat) | todo | `react-reusable-component-api-headless-components` (not on the site yet) |

### J. Machine coding (build it live)

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 46 | React machine coding: a search box with debounce and API call (autocomplete) | R8 | todo | `react-machine-coding-autocomplete-debounce` (Coding Round) |
| 47 | React machine coding: infinite scroll | R4 | todo | `react-machine-coding-infinite-scroll` (Coding Round) |
| 48 | React live coding: fetch from an API with a custom hook, handle errors, list the titles, then return only the first item | R1, R4 | todo | `react-machine-coding-usefetch-custom-hook` (Coding Round) |
| 49 | React machine coding: a counter with Start, Pause, Resume and Stop buttons that ticks every second | R6 | todo | `react-machine-coding-timer-start-stop-pause-resume` (Coding Round) |
| 50 | React machine coding: build a Toast notification system (variants, auto-dismiss, queue, positions, dismiss by ref, no app-wide re-renders) | R8 | todo | `react-machine-coding-toast-notification-system` (Coding Round) |
| 51 | React machine coding: a 6-box OTP input with paste and keyboard handling | R8 | todo | `react-machine-coding-otp-input-paste-keyboard` (Coding Round) |
| 52 | React machine coding: a star rating component with half-star support | R8 | todo | `react-machine-coding-star-rating-half-star` (Coding Round) |
| 97 | React machine coding: a todo list (add, edit, delete, filter, persist to localStorage) | you (chat) | todo | `react-machine-coding-todo-list` (not on the site yet) |
| 98 | React machine coding: an accordion and tabs | you (chat) | todo | `react-machine-coding-accordion-and-tabs` (not on the site yet) |
| 99 | React machine coding: a modal with a portal, focus trap and Escape to close | you (chat) | todo | `react-machine-coding-modal-portal-focus-trap` (not on the site yet) |
| 100 | React machine coding: a data table with sorting, filtering and pagination | you (chat) | todo | `react-machine-coding-data-table-sort-filter-paginate` (not on the site yet) |
| 101 | React machine coding: a recursive file explorer or nested comments | you (chat) | todo | `react-machine-coding-file-explorer-nested-comments` (not on the site yet) |
| 102 | React machine coding: an image carousel | you (chat) | todo | `react-machine-coding-image-carousel` (not on the site yet) |
| 103 | React machine coding: tic-tac-toe with move history and undo | you (chat) | todo | `react-machine-coding-tic-tac-toe-with-history` (not on the site yet) |
| 104 | React machine coding: a multi-step form wizard with validation | you (chat) | todo | `react-machine-coding-multi-step-form-wizard` (not on the site yet) |
| 105 | React machine coding: a multi-select dropdown with chips | you (chat) | todo | `react-machine-coding-multi-select-chips` (not on the site yet) |
| 106 | React machine coding: a drag-and-drop reorderable list (Kanban) | you (chat) | todo | `react-machine-coding-drag-and-drop-list` (not on the site yet) |
| 107 | React machine coding: a like button with an optimistic update and rollback | you (chat) | todo | `react-machine-coding-optimistic-like-button` (not on the site yet) |
| 108 | React machine coding: progress bars that fill one after another (queue) | you (chat) | todo | `react-machine-coding-progress-bars-queue` (not on the site yet) |
| 109 | Write useLocalStorage, usePrevious, useOnClickOutside, useInterval and useThrottle | you (chat) | todo | `react-machine-coding-utility-hooks-set` (not on the site yet) |

## Asked but not on the site yet (gaps)

| Question | Asked in | Note |
|---|---|---|
| Implement polyfills for `useMemo` and `useCallback` | R2 | `memo-usememo-usecallback` explains when to use them, not how they are built (a cache of size one keyed by the dependency array, compared with `Object.is`). Add when this question is reached (after #11). |

## Questions from other topics that React interviews pair with these

| Question | Where |
|---|---|
| Hydration: what it is and when it breaks (R2) | `hydration-what-it-is-and-why-it-matters` (Next.js) |
| Client-side vs server-side rendering (R4, R7) | `server-rendering-client-rendering-and-hydration`, `ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how` (Next.js) |
| Authentication with JWT in a React app (R4) | `jwt-authentication-end-to-end`, `react-axios-interceptor-token-refresh` |
| Finding and fixing a memory leak in a React app (R10) | `garbage-collection-and-memory-leaks-in-javascript`, `useeffect-cleanup` |
| Closures, the event loop, `this`, async/await, debounce and throttle | JavaScript, Interview Questions; `docs/JS-SENIOR-INTERVIEW-LIST.md` (R9 has 20 advanced JavaScript questions) |
| Behavioural rounds for frontend roles (deadline, disagreement, production incident, why this company, what would you change) | Project and Scenario Questions (R8, R10) |

## How the popular questions were asked

The wording changes between interviews. These are the questions asked in two or more reports, with each report's own words.

**#19 How do you identify and fix unnecessary re-renders in React?**
- R1: How do you identify and fix unnecessary re-renders?
- R4: What causes unnecessary re-renders?
- R4: How do you optimise a slow React app? / identify and fix performance issues
- R5: What causes unnecessary re-renders?
- R7: How would you optimize a React application that is rendering slowly?
- R10: A dashboard lags when users apply filters: profile and optimise

**#1 What is the virtual DOM and how does reconciliation work?**
- R4: What is the Virtual DOM?
- R4: What is reconciliation?
- R5: Explain reconciliation and the virtual DOM
- R7: React reconciliation and the Virtual DOM
- R10: How React's reconciliation (Fiber) works internally and why it helps performance

**#5 Explain useEffect: the dependency array, cleanup and common mistakes**
- R4: useState and useEffect with examples
- R5: Common useEffect dependency pitfalls
- R6: Explain the useEffect hook
- R6: What is the cleanup function inside useEffect?
- R10: A memory leak in a React app: debug and fix

**#17 Context API vs Redux vs Zustand vs React Query: how do you choose?**
- R1: Redux vs Context API: when each?
- R4: What is Context API, and when to use it?
- R4: Context API vs Redux
- R7: Manage state across components (Redux vs Context API)
- R10: Managing global state with multiple teams

**#18 What is Redux Toolkit, and how do you manage global state in a large application?**
- R4: What is Redux Toolkit?
- R4: How do you manage global state in a large application?
- R7: Manage state across components (Redux vs Context API)
- R10: Managing global state with multiple teams

**#20 How do you optimise the performance of a React application?**
- R1: How do you identify and fix unnecessary re-renders?
- R4: How do you optimise a slow React app? / identify and fix performance issues
- R7: How would you optimize a React application that is rendering slowly?

**#3 What is React Fiber? How does it make rendering interruptible?**
- R7: React reconciliation and the Virtual DOM
- R10: How React's reconciliation (Fiber) works internally and why it helps performance

**#6 What are the common useEffect dependency pitfalls?**
- R5: Common useEffect dependency pitfalls
- R6: Explain the useEffect hook

**#10 What is useRef, and when do you use it?**
- R4: What is useRef and when to use it
- R6: What is the useRef hook?
- R6: Use cases of useRef other than accessing DOM elements

**#11 useMemo vs useCallback vs React.memo: when should you NOT use them?**
- R2: Implement polyfills for `useMemo` and `useCallback`
- R4: When to use useMemo and useCallback
- R4: What is React.memo, and when to use it

**#12 What is a custom hook? Write useDebounce**
- R1: Have you created custom hooks? Explain one.
- R4: How do you create and use custom hooks?

**#23 How do you handle API calls in React and avoid race conditions?**
- R4: How do you handle API calls and avoid race conditions?
- R9: Race conditions in asynchronous code

**#25 What are error boundaries?**
- R4: What are Error Boundaries?
- R10: Client-side caching, API retries and error boundaries

**#48 React live coding: fetch from an API with a custom hook, handle errors, list the titles, then return only the first item**
- R1: Have you created custom hooks? Explain one.
- R1: **Live coding:** fetch from an API, custom data-fetching hook, handle errors, show all titles, then return only the first item
- R4: How do you create and use custom hooks?
- R4: How do you fetch API data in React? / loading and error states

## Discussion log (what has been covered in depth)

| Date | Question | Tricky points covered |
|---|---|---|
| 2026-10-16 | #1 Virtual DOM and reconciliation | Render vs commit; the rules (same type keeps, different type rebuilds, keys match items); what triggers a new tree; first load has no diff; seeing it in DevTools (Profiler, Elements flash, MutationObserver); the four-phase picture |
| 2026-10-16 | #2 Keys in lists | Index key vs id key when the first item is removed (the last instance is deleted, state stays at the position); how Fiber matches old and new children by key; key resets state |
| 2026-10-16 | #3 React Fiber | Fiber vs reconciliation; child, sibling and return pointers; current and work-in-progress trees; render phase (interruptible) vs commit phase; lanes; a fiber read in the browser |
| 2026-10-17 | #4 useState | Snapshots; updater queue (a combined run gives 12); one render for many updates; stale closure in a timeout; replace vs merge; lazy initializer; same-value bail-out; setting state during render; Strict Mode double calls; derived state |
| 2026-10-17 | #5 useEffect and cleanup | Order of cleanup and setup; Strict Mode mount, unmount, mount; stale interval; object dependencies; async callbacks and races; cleanup runs only when the effect re-runs or on unmount (not on every render); route changes unmount the page |
| 2026-10-19 | #25 and #53 Error boundaries and why a class (done) | Why there is no hook (React looks for the methods, the fallback is chosen during render); what a boundary does not catch and how to throw async errors into one; per-widget vs one boundary; `resetKeys` reset only when the boundary was already in the error state (otherwise the error is reported twice); live example `/examples/error-boundaries` |
| 2026-10-20 | Coverage review (no question explained) | Checked the list against the site: the core hooks and performance topics were covered, but the classic pattern and concept questions were missing. Added 56 rows (#54 to #109): higher-order components, render props, compound components, portals, Strict Mode, stale closures, forwardRef, useTransition, Server Components, React 19 actions and 13 more machine-coding tasks. They are `todo`; each gets a site entry when it is reached |

## Adding new questions (checklist)

- [ ] Match each pasted question against the table above and the site (same idea, different words counts as covered).
- [ ] New rows go at the end of the matching topic; renumber only if a topic order matters.
- [ ] Gaps become site entries in the house format (code run before it is published) and a row in `LINKEDIN-INTERVIEW-REPORTS.md`.
- [ ] Update "Asked in", the counts and "Next up" here.

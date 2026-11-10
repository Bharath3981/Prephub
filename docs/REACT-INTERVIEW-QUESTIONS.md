# React interview questions: master list and tracker

One list of every React question collected so far: the PrepHub React questions, the React machine-coding tasks, and every React
question from the LinkedIn reports (`docs/LINKEDIN-INTERVIEW-REPORTS.md`, reports 1 to 39), with duplicates merged. The order is the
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

Progress: **7 done**, 2 partly, 84 todo, out of 93 questions.

## Asked most often

| Times asked (reports) | Question | Reports |
|---|---|---|
| 11 | #17 Context API vs Redux vs Zustand vs React Query: how do you choose? | R1, R4, R7, R10, R18, R21, R25, R32, R33, R34, R35 |
| 11 | #19 How do you identify and fix unnecessary re-renders in React? | R1, R4, R5, R7, R10, R18, R21, R25, R28, R33, R35 |
| 9 | #1 What is the virtual DOM and how does reconciliation work? | R4, R5, R7, R10, R20, R21, R25, R29, R32 |
| 8 | #23 How do you handle API calls in React and avoid race conditions? | R4, R9, R13, R18, R25, R29, R33, R34 |
| 7 | #5 Explain useEffect: the dependency array, cleanup and common mistakes | R4, R5, R6, R10, R14, R25, R39 |
| 7 | #20 How do you optimise the performance of a React application? | R1, R4, R7, R13, R20, R29, R33 |
| 7 | #22 How would you optimise rendering a large list in React? | R5, R18, R28, R29, R30, R35, R37 |
| 6 | #10 What is useRef, and when do you use it? | R4, R6, R14, R25, R29, R33 |
| 5 | #6 What are the common useEffect dependency pitfalls? | R5, R6, R14, R25, R29 |
| 5 | #18 What is Redux Toolkit, and how do you manage global state in a large application? | R4, R7, R10, R29, R32 |
| 5 | #39 A complex dashboard lags when users apply filters. How do you profile and optimise it? | R10, R18, R28, R29, R33 |
| 4 | #3 What is React Fiber? How does it make rendering interruptible? | R7, R10, R28, R29 |
| 4 | #4 Is setState synchronous? Why use the functional update form? | R4, R12, R25, R29 |
| 4 | #8 Map class lifecycle methods to hooks. useEffect vs useLayoutEffect? | R4, R20, R25, R32 |
| 4 | #11 useMemo vs useCallback vs React.memo: when should you NOT use them? | R2, R4, R25, R29 |
| 4 | #25 What are error boundaries? | R4, R10, R25, R38 |
| 4 | #26 What are Suspense and concurrent rendering? | R4, R29, R34, R36 |
| 4 | #37 How would you design a highly performant web app that renders large data tables with real-time updates? | R10, R18, R28, R35 |
| 4 | #38 How would you reduce the initial page load time of a React application by 40%? | R10, R18, R34, R35 |
| 4 | #42 How would you structure and optimise a large-scale React codebase for scalability and readability? | R10, R18, R20, R30 |
| 4 | #45 How do you ensure consistent rendering and layout across different browsers and devices? | R10, R20, R34, R35 |
| 4 | #48 React live coding: fetch from an API with a custom hook, handle errors, list the titles, then return only the first item | R1, R4, R20, R33 |
| 4 | #65 Design a real-time chat interface using React and WebSockets | R20, R34, R35, R37 |
| 3 | #2 Why do list items need a key, and why is the index a bad key? | R4, R25, R29 |
| 3 | #9 What are the Rules of Hooks, and why do they exist? | R4, R25, R30 |
| 3 | #14 Which React hooks do you use in real projects, and when do you use each? | R1, R30, R36 |
| 3 | #21 What is lazy loading, and how does React.lazy work? | R4, R25, R34 |
| 3 | #28 What is React Router, and how do you use it? | R4, R29, R32 |
| 3 | #29 How do you implement protected routes with role-based access in React? | R4, R29, R32 |
| 3 | #31 How do you test React components with Jest and React Testing Library? What types of test cases have you written? | R1, R25, R33 |
| 3 | #34 Functional components vs class components, and why were hooks introduced? | R4, R25, R32 |
| 3 | #35 What is the difference between props and state? What is lifting state up? | R4, R20, R25 |
| 3 | #40 What are TTFB, FCP, LCP, TTI, INP and CLS, and how do you explain them to non-technical stakeholders? | R10, R20, R33 |
| 3 | #44 How would you ensure accessibility (a11y) and WCAG compliance in your frontend application? | R10, R30, R33 |
| 3 | #46 React machine coding: a search box with debounce and API call (autocomplete) | R8, R21, R30 |
| 3 | #49 React machine coding: a counter with Start, Pause, Resume and Stop buttons that ticks every second | R6, R14, R37 |
| 3 | #66 How would you gradually migrate a legacy JavaScript codebase to TypeScript? | R20, R34, R35 |
| 3 | #80 What are higher-order components? Presentational vs container components? | R25, R32, R33 |
| 2 | #12 What is a custom hook? Write useDebounce | R1, R4 |
| 2 | #13 When would you choose useReducer over useState? Show a cart reducer. | R2, R25 |
| 2 | #15 Controlled vs uncontrolled components: how do you handle forms in React? | R4, R25 |
| 2 | #24 How do you implement pagination in React? | R4, R30 |
| 2 | #32 What is React.js, and what are its key features? | R4, R25 |
| 2 | #33 What is JSX, and how does it work? | R4, R25 |
| 2 | #41 How would you design client-side caching, API retries and error boundaries so the app fails gracefully? | R10, R18 |
| 2 | #47 React machine coding: infinite scroll | R4, R18 |
| 2 | #53 What is a stale closure in React hooks, and how do you fix it? | R18, R29 |
| 2 | #54 How do you optimise complex, dynamic forms (many fields, conditional fields, validation)? | R18, R21 |
| 2 | #57 What are Server Components vs Client Components, and how do you choose? | R18, R28 |
| 2 | #58 How would you design a micro-frontend architecture with React? | R18, R34 |
| 2 | #61 A click handler calls `setCount(count + 1)` three times and then `console.log(count)`: what is displayed and what is logged? Then fix it so one click adds 3 | R12, R29 |
| 2 | #62 One click runs `setCount(count + 5); setCount(c => c + 2); setCount(c => c * 2);`: what is displayed (starting from 0)? | R12, R29 |
| 2 | #63 Create a responsive layout using Flexbox or CSS Grid | R20, R34 |
| 2 | #68 Design a reusable component library shared across multiple projects | R20, R34 |
| 2 | #70 One state object or several `useState`? How do dependent fields (country, then state) update? | R21, R35 |
| 2 | #71 How do Context updates affect components? What re-renders when the value changes, and how do you stop it? | R21, R25 |
| 2 | #74 Scenario: after navigating, the previous page's state appears on the next page. Why, and how do you fix it? | R22, R25 |
| 2 | #76 What are a React node, a React element and a React component? What are Fragments for? | R25, R32 |
| 2 | #77 What are `forwardRef`, Portals and `useId` used for? | R25, R36 |
| 2 | #86 What are the component design principles and reusability patterns (composition, props design, compound components)? | R29, R30 |
| 2 | #89 How do you implement A/B testing and feature flags in a React application? | R34, R35 |
| 2 | #93 Scenario: a production bug with no error logs (a blank page for some users) or a feature failing in a traffic spike: your systematic debugging and incident method | R35, R38 |

Report legend: R1 Synechron, React; R2 Flipkart, frontend; R3 Deloitte, Angular; R4 React question list (post); R5 Backend, React, Node list; R6 Friend, frontend (React and JS); R7 Walmart, full stack; R8 Zepto, frontend SDE-2; R9 20 advanced JavaScript questions; R10 Walmart, frontend; R11 Myntra, frontend SDE-2; R12 React toughest interview series, challenge 2 (state one step behind); R13 Oracle, full stack; R14 Wissen Technology, React and JavaScript (R15 and R16 are LinkedIn study posts, not interviews); R17 CTS Tech, system design scenarios; R18 24 frontend challenges (list post); R19 JavaScript output question 124; R20 LinkedIn preparation guide (React, architecture and behavioural rounds); R21 four-round frontend interview (technical, vanilla JavaScript and React machine coding, cultural fit); R22 scenario questions, React and Node (interviewer post); R23 JavaScript question 131; R24 product cart study post; R25 list of 40 React questions; R26 Harness, frontend engineer (seven rounds); R27 a repeat of R13; R28 your own interview (Fiber and scenarios); R29 LinkedIn topic list (React deep dive, performance, routing); R30 Razorpay, frontend (three rounds); R31 JavaScript await-on-non-promise output; R32 42-question full-stack interview; R33 "the round went deep"; R34 frontend lead questions (pasted twice); R35 15 practical scenarios; R36 Altimetrik, frontend; R37 three-round frontend interview; R38 production debugging story; R39 memory-leak study post.

## The list

### A. Rendering internals

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 1 | What is the virtual DOM and how does reconciliation work? | R4, R5, R7, R10, R20, R21, R25, R29, R32 | done | `virtual-dom-reconciliation` (React) |
| 2 | Why do list items need a key, and why is the index a bad key? | R4, R25, R29 | done | `keys-in-lists` (React) |
| 3 | What is React Fiber? How does it make rendering interruptible? | R7, R10, R28, R29 | done | `react-fiber-architecture` (React) |

### B. Core hooks

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 4 | Is setState synchronous? Why use the functional update form? | R4, R12, R25, R29 | done | `react-usestate-batching-functional-updates` (React) |
| 5 | Explain useEffect: the dependency array, cleanup and common mistakes | R4, R5, R6, R10, R14, R25, R39 | done | `useeffect-cleanup` (React) |
| 6 | What are the common useEffect dependency pitfalls? | R5, R6, R14, R25, R29 | partly | `useeffect-dependency-array-pitfalls` (React) |
| 7 | What is the difference between useEffect and event handlers? | R4 | partly | `useeffect-vs-event-handlers-in-react` (React) |
| 8 | Map class lifecycle methods to hooks. useEffect vs useLayoutEffect? | R4, R20, R25, R32 | todo | `react-lifecycle-to-hooks-uselayouteffect` (React) |
| 9 | What are the Rules of Hooks, and why do they exist? | R4, R25, R30 | todo | `react-rules-of-hooks` (React) |
| 10 | What is useRef, and when do you use it? | R4, R6, R14, R25, R29, R33 | done | `react-useref` (React) |
| 11 | useMemo vs useCallback vs React.memo: when should you NOT use them? | R2, R4, R25, R29 | todo | `memo-usememo-usecallback` (React) |
| 12 | What is a custom hook? Write useDebounce | R1, R4 | todo | `custom-hooks` (React) |
| 87 | Write a custom hook that tracks whether a component is mounted (`useIsMounted`) | R30 | todo | `react-useismounted-custom-hook` (React) (not on the site yet); related `custom-hooks` |
| 13 | When would you choose useReducer over useState? Show a cart reducer. | R2, R25 | todo | `react-usereducer-cart` (React) |
| 14 | Which React hooks do you use in real projects, and when do you use each? | R1, R30, R36 | todo | `react-hooks-used-in-real-projects-and-when` (React) |
| 53 | What is a stale closure in React hooks, and how do you fix it? | R18, R29 | todo | `react-stale-closures-in-hooks` (React) (not on the site yet) |

### C. Data flow and state management

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 15 | Controlled vs uncontrolled components: how do you handle forms in React? | R4, R25 | todo | `controlled-vs-uncontrolled` (React) |
| 16 | What is prop drilling, and how can you avoid it? | R4 | todo | `prop-drilling-and-how-to-avoid-it` (React) |
| 79 | What is the Flux pattern, and what are the advantages of one-way data flow? | R25 | todo | `flux-pattern-and-one-way-data-flow` (React) (not on the site yet) |
| 80 | What are higher-order components? Presentational vs container components? | R25, R32, R33 | todo | `higher-order-components-and-presentational-vs-container` (React) (not on the site yet); the example `apps/ReactExamples` `HigherOrderComponent.tsx` |
| 82 | Why does React recommend against mutating state? | R25 | todo | `state-updates-and-immutability` (React) |
| 17 | Context API vs Redux vs Zustand vs React Query: how do you choose? | R1, R4, R7, R10, R18, R21, R25, R32, R33, R34, R35 | todo | `context-vs-redux-zustand-react-query` (React) |
| 18 | What is Redux Toolkit, and how do you manage global state in a large application? | R4, R7, R10, R29, R32 | todo | `redux-toolkit-and-managing-global-state-in-large-apps` (React) |
| 54 | How do you optimise complex, dynamic forms (many fields, conditional fields, validation)? | R18, R21 | todo | `optimise-complex-dynamic-forms-in-react` (React) (not on the site yet) |
| 70 | One state object or several `useState`? How do dependent fields (country, then state) update? | R21, R35 | todo | `react-state-shape-one-object-vs-many-usestate` (React) (not on the site yet) |
| 71 | How do Context updates affect components? What re-renders when the value changes, and how do you stop it? | R21, R25 | todo | `react-context-re-renders-and-how-to-avoid-them` (React) (not on the site yet) |

### D. Performance

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 19 | How do you identify and fix unnecessary re-renders in React? | R1, R4, R5, R7, R10, R18, R21, R25, R28, R33, R35 | todo | `react-find-and-fix-unnecessary-re-renders` (React) |
| 20 | How do you optimise the performance of a React application? | R1, R4, R7, R13, R20, R29, R33 | todo | `react-performance-optimisation` (React) |
| 21 | What is lazy loading, and how does React.lazy work? | R4, R25, R34 | todo | `react-lazy-loading-and-code-splitting` (React) |
| 22 | How would you optimise rendering a large list in React? | R5, R18, R28, R29, R30, R35, R37 | todo | `react-render-a-large-list-virtualisation` (React) |
| 55 | When do Web Workers make sense in a React app? | R18 | todo | `web-workers-when-they-make-sense-in-react` (React) (not on the site yet) |

### E. Data fetching and async

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 23 | How do you handle API calls in React and avoid race conditions? | R4, R9, R13, R18, R25, R29, R33, R34 | todo | `api-calls-and-race-conditions-in-react` (React) |
| 24 | How do you implement pagination in React? | R4, R30 | todo | `pagination-in-react-page-based-and-cursor` (React) |
| 56 | How do you standardise loading, error and empty states across an app? | R18 | todo | `standardise-loading-error-and-empty-states-in-react` (React) (not on the site yet) |

### F. Errors, Suspense and new React

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 25 | What are error boundaries? | R4, R10, R25, R38 | done | `error-boundaries` (React) |
| 26 | What are Suspense and concurrent rendering? | R4, R29, R34, R36 | todo | `suspense-and-concurrent-rendering-in-react` (React) |
| 27 | What is new in React 18, and what changed in React 19? | R1 | todo | `react-18-19-new-features` (React) |
| 57 | What are Server Components vs Client Components, and how do you choose? | R18, R28 | todo | `react-server-components` (React) |

### G. Routing, auth and testing

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 28 | What is React Router, and how do you use it? | R4, R29, R32 | todo | `react-router-basics-routes-links-params` (React) |
| 29 | How do you implement protected routes with role-based access in React? | R4, R29, R32 | todo | `react-protected-routes-rbac` (React) |
| 30 | How do you handle an expired access token in React (axios interceptor)? | R4 | todo | `react-axios-interceptor-token-refresh` (React) |
| 31 | How do you test React components with Jest and React Testing Library? What types of test cases have you written? | R1, R25, R33 | todo | `react-testing-jest-rtl-types-of-tests` (React) |

### H. Foundations (quick wins)

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 32 | What is React.js, and what are its key features? | R4, R25 | todo | `react-what-is-react-and-its-key-features` (React) |
| 33 | What is JSX, and how does it work? | R4, R25 | todo | `jsx-what-it-is-and-how-it-compiles` (React) |
| 76 | What are a React node, a React element and a React component? What are Fragments for? | R25, R32 | todo | `react-node-element-component-and-fragments` (React) (not on the site yet) |
| 34 | Functional components vs class components, and why were hooks introduced? | R4, R25, R32 | todo | `functional-vs-class-components-and-why-hooks-were-introduced` (React) |
| 78 | What is React Strict Mode, and how do you debug a React app effectively? | R25 | todo | `react-strict-mode-and-debugging-react-apps` (React) (not on the site yet) |
| 35 | What is the difference between props and state? What is lifting state up? | R4, R20, R25 | todo | `state-vs-props` (React) |
| 74 | Scenario: after navigating, the previous page's state appears on the next page. Why, and how do you fix it? | R22, R25 | todo | `react-state-leaks-between-pages-scenario` (React) (not on the site yet) |
| 36 | What are Synthetic Events in React? | R4 | todo | `react-synthetic-events` (React) |
| 77 | What are `forwardRef`, Portals and `useId` used for? | R25, R36 | todo | `forwardref-portals-and-useid` (React) (not on the site yet) |
| 91 | What do `useImperativeHandle`, `useTransition` and `useDebugValue` do, and when would you use them? | R36 | todo | `useimperativehandle-usetransition-and-usedebugvalue` (React) (not on the site yet); related `react-18-19-new-features` |
| 63 | Create a responsive layout using Flexbox or CSS Grid | R20, R34 | todo | `responsive-layout-flexbox-and-css-grid` (React) (not on the site yet) |
| 64 | Web Components vs React components: what distinguishes them? | R20 | todo | `web-components-vs-react-components` (React) (not on the site yet) |

### I. Design and senior questions

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 37 | How would you design a highly performant web app that renders large data tables with real-time updates? | R10, R18, R28, R35 | todo | `design-performant-real-time-data-table-react` (React) |
| 38 | How would you reduce the initial page load time of a React application by 40%? | R10, R18, R34, R35 | todo | `reduce-react-initial-page-load-time-by-40-percent` (React) |
| 39 | A complex dashboard lags when users apply filters. How do you profile and optimise it? | R10, R18, R28, R29, R33 | todo | `dashboard-lagging-when-filters-change-profile-and-optimise` (React) |
| 72 | Scenario: the API takes 5 seconds and the component re-renders several times. How do you find and fix the problem? | R22 | todo | `react-slow-api-and-repeated-renders-scenario` (React) (not on the site yet) |
| 40 | What are TTFB, FCP, LCP, TTI, INP and CLS, and how do you explain them to non-technical stakeholders? | R10, R20, R33 | todo | `explain-web-performance-metrics-to-non-technical-stakeholders` (React) |
| 41 | How would you design client-side caching, API retries and error boundaries so the app fails gracefully? | R10, R18 | todo | `client-side-caching-api-retries-and-error-boundaries-design` (React) |
| 42 | How would you structure and optimise a large-scale React codebase for scalability and readability? | R10, R18, R20, R30 | todo | `structure-and-scale-a-large-react-codebase` (React) |
| 43 | How would you implement dynamic theming (light and dark mode) in a large web application without performance issues? | R10 | todo | `dynamic-theming-light-dark-mode-react` (React) |
| 44 | How would you ensure accessibility (a11y) and WCAG compliance in your frontend application? | R10, R30, R33 | todo | `accessibility-wcag-compliance-react-frontend` (React) |
| 81 | How do you localise (i18n) a React application? | R25 | todo | `localise-a-react-application-i18n` (React) (not on the site yet) |
| 45 | How do you ensure consistent rendering and layout across different browsers and devices? | R10, R20, R34, R35 | todo | `cross-browser-and-device-consistency-frontend` (React) |
| 58 | How would you design a micro-frontend architecture with React? | R18, R34 | todo | `react-micro-frontends-module-federation` (React) (not on the site yet) |
| 88 | How do you handle shared dependencies in a monorepo (workspaces, versions, hoisting, build caching)? | R34 | todo | `monorepo-shared-dependencies-for-frontend-apps` (React) (not on the site yet) |
| 89 | How do you implement A/B testing and feature flags in a React application? | R34, R35 | todo | `ab-testing-and-feature-flags-in-react` (React) (not on the site yet); related JavaScript #92 |
| 90 | PWA, offline support and data synchronisation in a frontend app | R34 | todo | `pwa-offline-support-and-data-sync-in-a-frontend-app` (React) (not on the site yet); related JavaScript #73 |
| 92 | Scenario: a third-party library breaks after an upgrade. How do you find the cause and manage dependencies? | R35 | todo | `third-party-library-breaks-after-an-upgrade-scenario` (React) (not on the site yet) |
| 93 | Scenario: a production bug with no error logs (a blank page for some users) or a feature failing in a traffic spike: your systematic debugging and incident method | R35, R38 | todo | `debug-production-issues-systematically-frontend` (React) (not on the site yet); related **#25**, JavaScript **#69** and **#92** |
| 65 | Design a real-time chat interface using React and WebSockets | R20, R34, R35, R37 | todo | `design-real-time-chat-interface-react-websockets` (React) (not on the site yet); the server side and the protocols are on the site in Node.js and REST APIs: `design-real-time-chat-application-websockets-socket-io`, `websockets-vs-polling-vs-sse`, `rest-realtime-options` |
| 66 | How would you gradually migrate a legacy JavaScript codebase to TypeScript? | R20, R34, R35 | todo | `migrate-a-javascript-codebase-to-typescript-gradually` (React) (not on the site yet); only `typescript-strict-mode-tsconfig` is related |
| 67 | How do you manage API version changes and inconsistent response formats on the frontend? | R20 | todo | `frontend-api-versioning-and-inconsistent-response-formats` (React) (not on the site yet); the server side is `api-versioning` and `rest-versioning` in REST APIs |
| 68 | Design a reusable component library shared across multiple projects | R20, R34 | todo | `design-a-shared-react-component-library` (React) (not on the site yet) |
| 86 | What are the component design principles and reusability patterns (composition, props design, compound components)? | R29, R30 | todo | `react-component-design-principles-and-reusability` (React) (not on the site yet); related `custom-hooks`, `design-a-shared-react-component-library` |
| 73 | Scenario: a user adds a product at ₹200 and the admin changes the price to ₹300 before checkout. What happens? | R22 | todo | `price-changes-between-cart-and-checkout-scenario` (React) (not on the site yet) |
| 84 | Scenario: the price of an item on a server-rendered order page changes. How does the page show the new price without rebuilding the whole site? | R28 | todo | `price-update-without-rebuilding-the-page-nextjs-scenario` (Next.js) (not on the site yet); related `isr-incremental-static-regeneration-nextjs-16` |

### J. Machine coding (build it live)

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 46 | React machine coding: a search box with debounce and API call (autocomplete) | R8, R21, R30 | todo | `react-machine-coding-autocomplete-debounce` (Coding Round) |
| 47 | React machine coding: infinite scroll | R4, R18 | todo | `react-machine-coding-infinite-scroll` (Coding Round) |
| 48 | React live coding: fetch from an API with a custom hook, handle errors, list the titles, then return only the first item | R1, R4, R20, R33 | todo | `react-machine-coding-usefetch-custom-hook` (Coding Round) |
| 49 | React machine coding: a counter with Start, Pause, Resume and Stop buttons that ticks every second | R6, R14, R37 | todo | `react-machine-coding-timer-start-stop-pause-resume` (Coding Round) |
| 50 | React machine coding: build a Toast notification system (variants, auto-dismiss, queue, positions, dismiss by ref, no app-wide re-renders) | R8 | todo | `react-machine-coding-toast-notification-system` (Coding Round) |
| 51 | React machine coding: a 6-box OTP input with paste and keyboard handling | R8 | todo | `react-machine-coding-otp-input-paste-keyboard` (Coding Round) |
| 52 | React machine coding: a star rating component with half-star support | R8 | todo | `react-machine-coding-star-rating-half-star` (Coding Round) |
| 59 | Implement polyfills for `useMemo` and `useCallback` (a cache of size one keyed by the dependency array) | R2 | todo | `react-usememo-usecallback-polyfills` (React) (not on the site yet) |
| 60 | React machine coding: a controlled textarea with a live character counter, a maximum length and basic validation | R15 | todo | `react-controlled-textarea-character-counter` (React) (not on the site yet) |
| 69 | React machine coding: a multi-field PAN / Aadhaar form with validation and error states | R21 | todo | `react-machine-coding-pan-aadhaar-form-validation` (Coding Round) (not on the site yet) |
| 75 | React machine coding: a product cart with add, remove, quantity and a coupon (derived totals, validation) | R24 | todo | `react-machine-coding-product-cart-coupon` (Coding Round) (not on the site yet) |
| 83 | React machine coding: a GitHub Pull Request page (search, list, status indicators, comments) | R26 | todo | `react-machine-coding-github-pull-request-page` (Coding Round) (not on the site yet) |
| 85 | Full-stack machine coding: a React product screen (search, edit, delete, add) with an Express API on a static JSON file | R28 | todo | `react-machine-coding-product-crud-with-express-api` (Coding Round) (not on the site yet) |

### K. React code puzzles (predict what is shown)

| # | Question | Asked in | Status | PrepHub entry |
|---|---|---|---|---|
| 61 | A click handler calls `setCount(count + 1)` three times and then `console.log(count)`: what is displayed and what is logged? Then fix it so one click adds 3 | R12, R29 | todo | `react-usestate-batching-functional-updates` (React); ReactExamples `/examples/use-state` |
| 62 | One click runs `setCount(count + 5); setCount(c => c + 2); setCount(c => c * 2);`: what is displayed (starting from 0)? | R12, R29 | todo | `react-usestate-batching-functional-updates` (React); worked in Report 12 |

## Asked but not on the site yet (gaps)

| Question | Asked in | Note |
|---|---|---|
| Implement polyfills for `useMemo` and `useCallback` | R2 | `memo-usememo-usecallback` explains when to use them, not how they are built (a cache of size one keyed by the dependency array, compared with `Object.is`). It is now row #59 in section J. |
| Create a responsive layout using Flexbox or CSS Grid (#63) | R20 | only a mention inside `cross-browser-and-device-consistency-frontend`; a build-it-live answer is missing |
| Web Components vs React components (#64) | R20 | custom elements, shadow DOM and slots versus React components: no entry yet |
| Design a real-time chat interface with React and WebSockets (#65) | R20 | the server and the protocols are on the site (Node.js, REST APIs); the React client side (a socket hook, reconnecting, optimistic messages, ordering and scrolling) is missing |
| Gradually migrate a legacy JavaScript codebase to TypeScript (#66) | R20 | `typescript-strict-mode-tsconfig` covers the compiler settings, not the migration plan |
| API version changes and inconsistent response formats on the frontend (#67) | R20 | the server side is on the site; an adapter or mapper layer, runtime validation (zod) and tolerant parsing are missing |
| Design a reusable component library shared across projects (#68) | R20 | no entry on design systems, packaging, versioning and documentation |
| Multi-field PAN / Aadhaar form with validation and error states (#69) | R21 | `controlled-vs-uncontrolled` and the textarea counter cover the basics; a masked multi-field form with touched state and accessible errors is not written out |
| One state object vs several `useState`, and dependent fields (#70) | R21 | no entry on state shape, deriving values instead of syncing with effects, or reducers for forms |
| How Context updates affect components (#71) | R21 | `context-vs-redux-zustand-react-query` is about choosing; what re-renders on a value change, inline `value` objects and split contexts are not covered |
| The API takes 5 seconds and the component re-renders (#72) | R22 | the pieces exist (#19, #23, #39) but no scenario answer: measure first, one request, loading state, cache, abort |
| Price changed between add-to-cart and checkout (#73) | R22 | `react-usereducer-cart` covers cart state only; the server-decides-the-price rule is missing |
| Previous page's state appears on the next page (#74) | R22 | `layout-vs-template-nextjs` is the Next.js side; why React keeps state at the same tree position and the `key` fix are missing |
| Product cart with coupon, machine coding (#75) | R24 | `react-usereducer-cart` is the reducer only; the coupon rules and derived totals are missing |
| React node vs element vs component, and Fragments (#76) | R25 | only mentions inside `jsx-basics` and `react-fiber-architecture` |
| `forwardRef`, Portals and `useId` (#77) | R25 | mentioned in `react-18-19-new-features`, not explained; Portals are used inside the toast example only |
| Strict Mode and debugging React apps (#78) | R25 | no entry |
| Flux and one-way data flow (#79) | R25 | `what-is-react` mentions it in passing |
| HOCs, presentational vs container components (#80) | R25 | a mention in `functional-vs-class-components-and-why-hooks-were-introduced`; the runnable `HigherOrderComponent.tsx` is in ReactExamples |
| Localising a React app (#81) | R25 | no entry |
| GitHub Pull Request page, machine coding (#83) | R26 | no entry |
| Price changes on a server-rendered page without a full rebuild (#84) | R28 | the ISR and caching entries explain the tools; the scenario answer (on-demand revalidation, polling, the server prices the order) is missing |
| Product CRUD with an Express API on a JSON file (#85) | R28 | no entry; the API half is Node #51 |
| Component design principles and reusability patterns (#86) | R29 | related answers exist (#42, #68, #80, custom hooks) but not the principles themselves: composition, props design, compound components |
| `useIsMounted`: a custom hook that tracks whether a component is mounted (#87) | R30 | `custom-hooks` covers `useDebounce`; the mounted-flag hook, its Strict Mode trap and the "cancel instead" answer are not written |
| Shared dependencies in a monorepo (#88) | R34 | no entry; this project keeps its apps separate on purpose (see `CLAUDE.md`), so say why |
| A/B testing and feature flags in React (#89) | R34 | no entry; JavaScript #92 covers flags in the browser only in the list, not on the site |
| PWA, offline support and data synchronisation (#90) | R34 | no entry (service workers are JavaScript #73) |
| `useImperativeHandle`, `useTransition`, `useDebugValue` (#91) | R36 | `react-18-19-new-features` mentions them; none is explained |
| A third-party library breaks after an upgrade (#92) | R35 | no entry |
| Production debugging method and incident response (#93) | R35, R38 | no entry; the pieces are error boundaries (#25) and source maps (JavaScript #69) |

## Questions from other topics that React interviews pair with these

| Question | Where |
|---|---|
| Next.js dynamic routing: `[id]` segments and `params` (R36) | Next.js routing entries |
| Hydration: what it is and when it breaks (R2, R25, R33, R34) | `hydration-what-it-is-and-why-it-matters` (Next.js) |
| Client-side vs server-side rendering, SSG, ISR (R4, R7, R25, R33, R34) | `server-rendering-client-rendering-and-hydration`, `ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how` (Next.js) |
| Authentication with JWT in a React app (R4) | `jwt-authentication-end-to-end`, `react-axios-interceptor-token-refresh` |
| Finding and fixing a memory leak in a React app, including growth after every route change (R10, R18) | `garbage-collection-and-memory-leaks-in-javascript`, `useeffect-cleanup` |
| Closures and memory leaks, the event loop (microtasks vs macrotasks), event delegation, `async` vs `defer`, why CSS blocks rendering, `this`, async/await, debounce with cancel and throttle (R21 asks several) | JavaScript, Interview Questions; `docs/JS-INTERVIEW-QUESTIONS.md` (R9 has 20 advanced JavaScript questions) |
| Behavioural rounds for frontend roles (deadline, disagreement, production incident, why this company, what would you change) | Project and Scenario Questions (R8, R10) |
| XSS and CSRF: how do you protect a React app (R18) | `auth-xss-and-token-theft`, `auth-csrf-in-depth`, `markdown-and-xss` |
| SSR vs CSR vs SSG vs ISR: how do you choose (R18, R21) | `rsc-ssr-ssg-isr-csr-ppr-explained` (Next.js) |

## How the popular questions were asked

The wording changes between interviews. These are the questions asked in two or more reports, with each report's own words.

**#19 How do you identify and fix unnecessary re-renders in React?**
- R1: How do you identify and fix unnecessary re-renders?
- R4: What causes unnecessary re-renders?
- R4: How do you optimise a slow React app? / identify and fix performance issues
- R5: What causes unnecessary re-renders?
- R7: How would you optimize a React application that is rendering slowly?
- R10: A dashboard lags when users apply filters: profile and optimise
- R21: React reconciliation and re-renders; which form fields cause unnecessary re-renders

**#1 What is the virtual DOM and how does reconciliation work?**
- R4: What is the Virtual DOM?
- R4: What is reconciliation?
- R5: Explain reconciliation and the virtual DOM
- R7: React reconciliation and the Virtual DOM
- R10: How React's reconciliation (Fiber) works internally and why it helps performance
- R20: Explain the Virtual DOM and React's rendering process
- R21: React reconciliation and re-renders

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
- R21: How Context updates affect components (the re-render side, new row #71)

**#18 What is Redux Toolkit, and how do you manage global state in a large application?**
- R4: What is Redux Toolkit?
- R4: How do you manage global state in a large application?
- R7: Manage state across components (Redux vs Context API)
- R10: Managing global state with multiple teams

**#20 How do you optimise the performance of a React application?**
- R1: How do you identify and fix unnecessary re-renders?
- R4: How do you optimise a slow React app? / identify and fix performance issues
- R7: How would you optimize a React application that is rendering slowly?
- R20: How do you identify and fix React performance bottlenecks?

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
- R20: Build a React component that fetches API data and displays it in a table

## Discussion log (what has been covered in depth)

| Date | Question | Tricky points covered |
|---|---|---|
| 2026-10-16 | #1 Virtual DOM and reconciliation | Render vs commit; the rules (same type keeps, different type rebuilds, keys match items); what triggers a new tree; first load has no diff; seeing it in DevTools (Profiler, Elements flash, MutationObserver); the four-phase picture |
| 2026-10-16 | #2 Keys in lists | Index key vs id key when the first item is removed (the last instance is deleted, state stays at the position); how Fiber matches old and new children by key; key resets state |
| 2026-10-16 | #3 React Fiber | Fiber vs reconciliation; child, sibling and return pointers; current and work-in-progress trees; render phase (interruptible) vs commit phase; lanes; a fiber read in the browser |
| 2026-10-17 | #4 useState | Snapshots; updater queue (a combined run gives 12); one render for many updates; stale closure in a timeout; replace vs merge; lazy initializer; same-value bail-out; setting state during render; Strict Mode double calls; derived state |
| 2026-10-17 | #5 useEffect and cleanup | Order of cleanup and setup; Strict Mode mount, unmount, mount; stale interval; object dependencies; async callbacks and races; cleanup runs only when the effect re-runs or on unmount (not on every render); route changes unmount the page |
| 2026-10-19 | #25 Error boundaries, including why a class and why there is no hook (done) | Why there is no hook (React looks for the methods, the fallback is chosen during render); what a boundary does not catch and how to throw async errors into one; per-widget vs one boundary; `resetKeys` reset only when the boundary was already in the error state (otherwise the error is reported twice); live example `/examples/error-boundaries` |
| 2026-10-22 | #10 useRef (done, explained back in the owner's own words) | Same box on every render; changing it does not re-render; two uses (DOM node, remembered value); timer id; infinite scroll: keep the guard flag and the sentinel in refs but the page number in state if it is shown or triggers the fetch; `ref.current = value` (not `.current.value`, which is an input's text); null before mount; do not read or write in render except lazy init; ReactExamples `/examples/use-ref` |

## Adding new questions (checklist)

- [ ] Match each pasted question against the table above and the site (same idea, different words counts as covered).
- [ ] New rows go at the end of the matching topic; renumber only if a topic order matters.
- [ ] Gaps become site entries in the house format (code run before it is published) and a row in `LINKEDIN-INTERVIEW-REPORTS.md`.
- [ ] Update "Asked in", the counts and "Next up" here.

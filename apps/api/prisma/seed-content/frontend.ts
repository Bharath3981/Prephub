import { q, questions, type CategoryDef } from "./types.js";

/** More JavaScript, React and Next.js questions. They are merged into the categories that already exist. */
export const frontend: CategoryDef[] = [
  {
    slug: "javascript",
    name: "JavaScript",
    description: "",
    sections: [
      questions("Questions you are likely to be asked, with answers you can say out loud.", [
        q("this-keyword", "How does the this keyword work?", "It is decided by how a function is called, not where it is written.", "MEDIUM", ["Scope", "Functions"],
`§this§ is set **at call time**:

- §obj.method()§ → §this§ is §obj§.
- A plain call §fn()§ → §undefined§ in strict mode (global object otherwise).
- §new Fn()§ → the new object.
- §fn.call(x)§ / §apply§ / §bind§ → whatever you pass.
- **Arrow functions** have no own §this§; they use the one from where they were defined, which is why they suit callbacks.

Classic bug: passing §obj.method§ as a callback loses §this§. Fix with §bind§ or an arrow function.`,
          ["What do call, apply and bind do?", "Why does an arrow function not work as an object method that needs this?"]),
        q("hoisting-and-tdz", "What is hoisting, and what is the temporal dead zone?", "Declarations are known before the code runs; let and const cannot be used until their line.", "MEDIUM", ["Scope"],
`Before running, JavaScript registers declarations in the scope.

- §var§ is hoisted and set to §undefined§.
- Function declarations are hoisted **with their body**.
- §let§ / §const§ are hoisted but uninitialised: touching them before the declaration throws a §ReferenceError§. That gap is the **temporal dead zone**.

Prefer §const§ by default, §let§ when you reassign, and avoid §var§.`),
        q("equality-operators", "== vs ===", "Loose equality converts types first; strict equality does not.", "EASY", ["Basics"],
`§===§ compares value **and** type. §==§ first converts types, giving surprises like §0 == ""§ and §null == undefined§ (both true).

Use §===§ everywhere. The one common exception: §x == null§ checks for both §null§ and §undefined§ in one go.`),
        q("prototypes", "Explain prototypal inheritance", "Objects delegate missing properties to another object, their prototype.", "HARD", ["Objects"],
`Every object has a hidden link to another object, its **prototype**. When you read a property that is not on the object, JavaScript follows the link, then the next one, until it finds it or reaches §null§: the **prototype chain**.

§class§ is syntax on top of this: methods live on §Class.prototype§ and instances link to it. That is why methods are shared, not copied per instance.

§Object.create(proto)§ makes an object with a chosen prototype; §Object.getPrototypeOf(obj)§ reads it.`,
          ["Difference between __proto__ and prototype?", "How does instanceof work?"]),
        q("promise-combinators", "Promise.all vs allSettled vs race vs any", "Four ways to wait for several promises.", "MEDIUM", ["Async", "Promises"],
`- **all**: resolves with every result; **rejects at the first failure**.
- **allSettled**: waits for all and reports each outcome; never rejects.
- **race**: settles as soon as the first one settles (success or failure).
- **any**: resolves with the first **success**; rejects only if all fail.

Use §all§ for things that must all work, §allSettled§ for "try everything and report", §race§ for timeouts.`),
        q("microtask-output-order", "What is the output order of setTimeout, a promise and sync code?", "Sync first, then microtasks, then timers.", "HARD", ["Event Loop", "Async"],
`§§§js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
§§§

Output: **1, 4, 3, 2**. The call stack runs the synchronous lines (1, 4). Then the **microtask queue** (promise callbacks) is emptied (3). Only then does the loop take a **macrotask** such as the timer (2).`,
          [], ["explain-the-event-loop"]),
        q("debounce-vs-throttle", "Debounce vs throttle", "Wait for a pause, or allow at most one call per interval.", "EASY", ["Performance", "Closures"],
`**Debounce** delays the call until the user has stopped for N ms (search-as-you-type). **Throttle** lets a call through at most once per N ms (scroll or resize handlers).

Both are small closures around a timer.`, [], ["debounce-a-search-box"]),
      ]),
    ],
  },
  {
    slug: "react",
    name: "React",
    description: "",
    sections: [
      questions("React questions with practical answers.", [
        q("state-vs-props", "State vs props", "Props come from the parent; state belongs to the component.", "EASY", ["Basics"],
`**Props** are inputs passed down by the parent: read-only for the child. **State** is data the component owns and can change with its setter, which triggers a re-render.

Data flows **down** as props; changes flow **up** by calling functions the parent passed down.`),
        q("controlled-vs-uncontrolled", "Controlled vs uncontrolled components", "Does React or the DOM hold the input's value?", "MEDIUM", ["Forms"],
`**Controlled**: the value lives in React state and the input shows §value§ and reports §onChange§. Easy validation and instant reactions, but a re-render per keystroke.

**Uncontrolled**: the DOM keeps the value, read through a ref or on submit. Less code and fewer renders. Libraries like react-hook-form use uncontrolled inputs for speed.`),
        q("virtual-dom-reconciliation", "What is the virtual DOM and how does reconciliation work?", "React compares two trees and applies the smallest set of DOM changes.", "HARD", ["Rendering"],
`Rendering produces a lightweight tree of elements. On an update React builds a new tree and **diffs** it with the previous one:

- different element type → replace the subtree,
- same type → update changed props,
- lists use **keys** to match items between renders.

Only the differences touch the real DOM. It is not "faster than the DOM"; it makes updates predictable and cheap enough.`,
          ["Why do keys matter?", "What is Fiber?"], ["keys-in-lists"]),
        q("context-performance", "When does Context cause performance problems?", "Every consumer re-renders when the value changes.", "MEDIUM", ["Hooks", "Performance"],
`When a Provider's value changes, **all** components that use that context re-render, even if they only need a small part of it. Passing a new object literal as the value on each render triggers this constantly.

Fixes: memoise the value, split into several contexts (state vs dispatch), keep rapidly changing state out of context, or use a state library with selectors.`),
        q("custom-hooks", "What is a custom hook and when do you write one?", "A function starting with use that reuses stateful logic.", "EASY", ["Hooks"],
`A custom hook is a function named §useSomething§ that calls other hooks. It shares **logic**, not UI or state: each call gets its own state.

Write one when two components repeat the same effect or state pattern, for example §useDebouncedValue§, §useLocalStorage§ or §useOnlineStatus§.`),
        q("error-boundaries", "What is an error boundary?", "A class component that catches render errors below it.", "MEDIUM", ["Errors"],
`An error boundary catches errors thrown **while rendering** its children and shows a fallback instead of crashing the whole app. It does **not** catch errors in event handlers, async code or the server.

In Next.js the App Router gives you §error.tsx§ files, which are error boundaries per route segment.`),
      ]),
    ],
  },
  {
    slug: "next-js",
    name: "Next.js",
    description: "",
    sections: [
      questions("Next.js questions with practical answers.", [
        q("app-router-vs-pages-router", "App Router vs Pages Router", "Server Components by default versus client-only pages with data functions.", "MEDIUM", ["Rendering", "Routing"],
`The **App Router** (§app/§) uses React Server Components by default, nested layouts, streaming, route handlers and Server Actions. Data is fetched in components with §fetch§.

The **Pages Router** (§pages/§) uses client components with §getServerSideProps§ / §getStaticProps§ for data.

New projects should use the App Router; the Pages Router is still supported.`),
        q("nextjs-caching-layers", "What caching layers does Next.js have?", "Request memoization, the data cache, the full-route cache and the router cache.", "HARD", ["Caching", "Rendering"],
`1. **Request memoization**: identical §fetch§ calls in one render run once.
2. **Data cache**: fetch results kept on the server across requests (§revalidate§, tags).
3. **Full route cache**: the rendered HTML and RSC payload of static routes.
4. **Router cache**: pages kept in the browser for fast back/forward navigation.

Purge with §revalidateTag§ / §revalidatePath§ after data changes.`, [], ["ssr-ssg-isr"]),
        q("server-actions", "What are Server Actions and how do you secure them?", "Functions that run on the server, callable from the client.", "MEDIUM", ["Security"],
`A Server Action is an async function marked §"use server"§ that the browser can invoke (from a form or an event). Behind the scenes it is a **public POST endpoint**.

So always **authenticate and authorise inside the action**, and validate its input; never assume only your UI calls it.`),
        q("nextjs-middleware", "What can Next.js middleware do, and what should it not do?", "Code that runs before a request is handled.", "MEDIUM", ["Routing", "Security"],
`Middleware runs before routes, close to the edge: redirects, rewrites, headers, simple cookie checks, A/B routing.

It should stay **small and fast**: no heavy libraries or database calls. A cookie-exists check is fine as a convenience; real authorisation must still happen where the data is served.`),
        q("nextjs-image-font-optimisation", "How does Next.js optimise images and fonts?", "next/image and next/font remove common performance mistakes.", "EASY", ["Performance"],
`§next/image§ serves resized, modern-format (WebP/AVIF) images, lazy-loads them and reserves space to avoid layout shift. §next/font§ self-hosts fonts at build time, so there is no extra request to a font CDN and no flash of unstyled text.`),
      ]),
    ],
  },
];

/**
 * The list of runnable examples. It is the single source for the hub page, the side navigation and the list pages.
 * Each demo is a real route under app/(public)/examples/<technology>/<slug>; this file only describes it.
 *
 * `files` are paths under src/ whose real source is shown on the demo page (read when the site is built, so the code
 * shown is the code that runs). `lesson` is a path on this site.
 */
export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface DemoStep {
  action: string;
  expect: string;
}
export interface ExampleDemo {
  slug: string;
  title: string;
  summary: string;
  concept: string;
  level: Level;
  lesson?: string;
  steps: DemoStep[];
  files: string[];
  notes?: string[];
}
export interface Technology {
  slug: string;
  name: string;
  description: string;
  status: "live" | "soon";
  demos: ExampleDemo[];
}

const LVT = "app/(public)/examples/nextjs/layout-vs-template";
const HM = "app/(public)/examples/nextjs/hydration-mismatch";
const SC = "app/(public)/examples/nextjs/server-client-children";
const AC = "app/(public)/examples/react/autocomplete";
const IS = "app/(public)/examples/react/infinite-scroll";
const US = "app/(public)/examples/react/use-state";
const RV = "app/(public)/examples/nextjs/revalidation";
const PR = "app/(public)/examples/nextjs/parallel-routes";
const NT = "app/(public)/examples/nextjs/nested-templates";

export const TECHNOLOGIES: Technology[] = [
  {
    slug: "nextjs",
    name: "Next.js",
    description: "Routing, rendering and navigation, shown with live pages you can click.",
    status: "live",
    demos: [
      {
        slug: "layout-vs-template",
        title: "Layout vs template",
        summary: "The same counter and two tabs, once in a layout and once in a template: see which one keeps its state.",
        concept: "Special files",
        level: "Beginner",
        lesson: "/next-js/concepts/special-files-app-router",
        steps: [
          { action: "Choose Version 1 (layout). On Tab A click the counter 3 times, then open Tab B.", expect: "The count is still 3 and the instance number and created time do not change: the layout is the same copy." },
          { action: "Choose Version 2 (template). On Tab A click the counter 3 times, then open Tab B for the first time.", expect: "The count is 0 with a new instance number and a new created time: the template made a fresh copy." },
          { action: "Still in Version 2, click twice on Tab B, then go back to Tab A.", expect: "Tab A shows 3 again with its ORIGINAL instance number and time. With Cache Components on (as on this site) Next.js keeps up to 3 visited pages hidden and restores them, so a template resets only the first time you visit a tab." },
        ],
        files: [`${LVT}/layout.tsx`, `${LVT}/with-layout/layout.tsx`, `${LVT}/with-template/template.tsx`, `${LVT}/tabs.tsx`, `${LVT}/probe.tsx`],
        notes: [
          "Measured in a production build. In development the behaviour can differ a little.",
          "With Cache Components switched off (the classic behaviour) going back to Tab A would reset the template counter to 0 again.",
        ],
      },
      {
        slug: "parallel-routes",
        title: "Parallel routes",
        summary: "One layout shows three areas at once: the main page and two @slots. See which file each area uses, and what a refresh changes.",
        concept: "Parallel routes",
        level: "Intermediate",
        lesson: "/next-js/interview-questions/route-groups-private-folders-parallel-intercepting-routes",
        steps: [
          { action: "Open the demo and watch the three areas load.", expect: "Main and @team appear at once, @analytics shows its own loading text for about 2.5 s and then appears: each slot loads on its own." },
          { action: "Click \"Settings (Link, soft)\".", expect: "Main and @team switch to their settings/page.tsx. @analytics keeps showing @analytics/page.tsx because Next.js remembers what each slot showed. The URL ends with /settings only: slots are not part of the URL." },
          { action: "Click \"Overview\", then \"Settings (plain <a>, hard load)\".", expect: "A full page load, like a refresh. Now @analytics shows @analytics/default.tsx: it has no page for /settings and Next.js can no longer recover its old state. The rendered-by label turns yellow for default files." },
          { action: "Refresh the browser on /settings.", expect: "The same as step 3: a matching slot renders its page.tsx, an unmatched slot renders default.tsx, and never both. Without default.tsx that slot would give a 404." },
        ],
        files: [`${PR}/layout.tsx`, `${PR}/page.tsx`, `${PR}/settings/page.tsx`, `${PR}/@team/page.tsx`, `${PR}/@team/settings/page.tsx`, `${PR}/@team/default.tsx`, `${PR}/@analytics/page.tsx`, `${PR}/@analytics/default.tsx`, `${PR}/panel.tsx`, `${PR}/nav.tsx`],
        notes: ["Measured in a production build. The two delays are artificial (0.5 s and 2.5 s) so the independent loading is visible."],
      },
      {
        slug: "hydration-mismatch",
        title: "Hydration mismatch",
        summary: "Three panels render the same idea: one breaks hydration, one fixes it with an effect, one only hides the warning.",
        concept: "Hydration",
        level: "Intermediate",
        lesson: "/next-js/interview-questions/hydration-what-it-is-and-why-it-matters",
        steps: [
          { action: "Open your browser's developer console, then reload this page.", expect: "One error is logged per load, for panel A: in a production build it is \"Minified React error #418\" (a text content mismatch) with a link to react.dev/errors/418. In development the same error is readable and shows the difference between server and client." },
          { action: "Look at panel A on screen after the page settles.", expect: "It shows \"browser\": the server HTML said \"server\", the first client render said \"browser\", so React discarded the server HTML for that part and rendered it again on the client." },
          { action: "Compare with panel B.", expect: "It also ends as \"browser\", but it starts as \"server\" (the same as the server HTML) and changes after mount. No error, because the first client render matched." },
          { action: "Look at panel C.", expect: "No error, but the text stays \"server\" even though the code says \"browser\": suppressHydrationWarning hides the warning, React does not patch the text. It does not fix the cause." },
          { action: "Use View page source (not the Elements panel).", expect: "All three panels say \"server\" in the original HTML. Comparing the source with the Elements panel shows what changed during hydration." },
        ],
        files: [`${HM}/page.tsx`, `${HM}/panels.tsx`],
        notes: ["The mismatch is created on purpose with a window check, and each panel sits in its own Suspense boundary: React re-renders only up to the nearest boundary, so a shared boundary would let A's recovery overwrite C. Real causes are listed in the hydration question."],
      },
      {
        slug: "server-client-children",
        title: "Server Components as children of a Client Component",
        summary: "A Client Component cannot import a Server Component, but it can show one passed as children: see which one re-runs when the state changes.",
        concept: "Server and Client Components",
        level: "Intermediate",
        lesson: "/next-js/interview-questions/client-component-import-server-component-children-pattern",
        steps: [
          { action: "In panel A, click \"Open server card\", then Close and Open again, about 5 clicks in total. Watch the token.", expect: "The modal opens and closes, and the token stays the same every time you open it: the Server Component ran once, on the server. The Modal's state changed, but the child is the same server-produced output." },
          { action: "In panel B, click \"Open imported card\" and Close several times.", expect: "The \"browser renders so far\" number grows by one every time you open it (1, 2, 3, ...): this component was imported by a Client Component, so it is client code and runs again in the browser each time it appears." },
          { action: "Reload the page, open panel A again.", expect: "A new token: the Server Component runs again on the new request, never in the browser." },
          { action: "Read the source below.", expect: "modal.tsx never imports server-card.tsx: only page.tsx imports both and puts one inside the other. imported-modal.tsx does import its content, which is what makes the content client code." },
        ],
        files: [`${SC}/page.tsx`, `${SC}/modal.tsx`, `${SC}/server-card.tsx`, `${SC}/imported-modal.tsx`, `${SC}/client-card.tsx`],
        notes: ["The token uses connection() so it is created per request; it is only there to prove that the Server Component did not run again."],
      },
      {
        slug: "revalidation",
        title: "Revalidation: revalidateTag, updateTag and revalidatePath",
        summary: "A shop price is cached and shown on two pages. Change it in the \"database\" and refresh the cache five different ways to see exactly what each one does.",
        concept: "Cache revalidation",
        level: "Intermediate",
        lesson: "/next-js/interview-questions/cache-components-revalidatetag-updatetag-cachetag",
        steps: [
          { action: "Open the shop page and then the dashboard page (the link under the title). Compare the two cards.", expect: "Both show the same price, the same version and the same \"cached at\" time: one cache entry, labelled with the tag \"menu\", is shared by both pages. The dashed card is the live database." },
          { action: "Press button 1 (change the price, tell the cache nothing), then reload. Wait about 20 seconds and reload again.", expect: "The live number changes but the cached price does NOT, on either page. After about 20 seconds (the cacheLife window) the next reload shows the new price: that is time-based revalidation." },
          { action: "Press button 2 (updateTag).", expect: "The page shows the new price and a new \"cached at\" time straight away, and the dashboard does too. updateTag expires the tag, so the next read waits for fresh data." },
          { action: "Press button 3 (revalidateTag with \"max\"), look at the card, then reload once.", expect: "Right after the click the card still shows the OLD price while the live number is new; the next reload shows the new price. That is stale-while-revalidate: old once, then fresh." },
          { action: "Press button 4 (revalidateTag with expire 0).", expect: "Fresh straight away, like updateTag, but this form is allowed in a Route Handler or webhook, where updateTag is not available." },
          { action: "Go to the DASHBOARD page, press Reset, reload it, then press button 5 (revalidatePath of the SHOP page) there.", expect: "The dashboard keeps showing the old price (live is new): revalidatePath(shop) only expires the cache for readers of the shop path. Open the shop page: it is fresh. Reload the dashboard: now it is fresh too. Tags (buttons 2 to 4) refreshed every page that uses the data at once." },
        ],
        files: [`${RV}/shop/page.tsx`, `${RV}/controls.tsx`, `${RV}/actions.ts`, `${RV}/data.ts`, `${RV}/store.ts`, `${RV}/panels.tsx`, `${RV}/dashboard/page.tsx`],
        notes: ["The \"database\" is a variable in the server's memory (one server, resets on restart). Measured in a production build; behaviour in development can differ."],
      },
      {
        slug: "nested-templates",
        title: "Nested templates",
        summary: "One layout and two templates, one inside the other: which template resets when only a deeper page changes?",
        concept: "Special files",
        level: "Advanced",
        lesson: "/next-js/concepts/special-files-app-router",
        steps: [
          { action: "Click the LAYOUT counter 3 times and the TEMPLATE 1 counter 2 times.", expect: "Each shows its count." },
          { action: "Open page one, then page two.", expect: "LAYOUT keeps its count and its mount time. TEMPLATE 1 starts again at 0, with a new mount time, each time." },
          { action: "Open nested/a. Click TEMPLATE 1 twice and TEMPLATE 2 three times.", expect: "TEMPLATE 2 appears for the first time. The counts are 2 and 3." },
          { action: "Go to nested/b.", expect: "TEMPLATE 2 resets to 0, but TEMPLATE 1 keeps its count (2) and its mount time: only the page below level 2 changed." },
          { action: "Go back to nested/a.", expect: "With Cache Components on (as on this site), TEMPLATE 2 gets its old count (3) back from the page Next.js kept hidden; its mount time changes because effects run again." },
        ],
        files: [`${NT}/layout.tsx`, `${NT}/template.tsx`, `${NT}/nested/template.tsx`, `${NT}/probe.tsx`],
        notes: ["Measured in a production build. In development the behaviour can differ a little."],
      },
    ],
  },
  {
    slug: "javascript",
    name: "JavaScript",
    description: "Short programs you can read here and run in the playground with one click.",
    status: "live",
    demos: [
      {
        slug: "closures",
        title: "Closures",
        summary: "Ten small programs: private state, factories, once and memoize, the loop pitfall and its closure fix, stale closures, memory and debounce.",
        concept: "Closures and lexical scope",
        level: "Beginner",
        lesson: "/javascript/interview-questions/what-is-a-closure",
        steps: [
          { action: "Read the code of an example and predict what it prints.", expect: "Compare your guess with the \"Prints\" box under the code." },
          { action: "Press \"Open in playground\" on that example.", expect: "The playground opens in a new tab with the same program loaded in the editor." },
          { action: "Press Run (or Ctrl/Cmd+Enter), then edit the code and run it again.", expect: "The console shows the output. Try changing var to let in example 5, or removing clearTimeout in example 10." },
        ],
        files: [],
        notes: ["The playground is a separate app (apps/playground). Start it with `yarn playground:dev`; this site redirects /playground to it."],
      },
      {
        slug: "scope",
        title: "Scope chain and execution context",
        summary: "Five short programs: how a name is looked up, shadowing, lexical scope, what exists before the code runs, and the call stack.",
        concept: "Execution context, lexical environment, scope chain",
        level: "Beginner",
        lesson: "/javascript/interview-questions/execution-context-lexical-environment-scope-chain",
        steps: [
          { action: "Read the code of an example and predict what it prints.", expect: "Compare your guess with the \"Prints\" box under the code." },
          { action: "Press \"Open in playground\" and run it. In example 3 predict first: \"outer\" or \"inner\"?", expect: "\"outer\": the scope chain is decided by where the function is written, not where it is called." },
          { action: "In example 5 press Debug and step into each call with DevTools open on Sources.", expect: "The Call stack panel grows with each call and shrinks as each one returns." },
        ],
        files: [],
      },
      {
        slug: "prototypes",
        title: "Prototypes and the prototype chain",
        summary: "Eight real-world programs: default settings, an API client, what new does, a custom error hierarchy, repositories with class, a dictionary bug, shared state, and a mixin.",
        concept: "Prototypes, the prototype chain and inheritance",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/prototypes-and-the-prototype-chain",
        steps: [
          { action: "Read the code of an example and predict what it prints.", expect: "Compare your guess with the \"Prints\" box under the code." },
          { action: "Open example 1 in the playground, then add console.log(userSettings.__proto__ === defaultSettings) and run it.", expect: "true: __proto__ is the old, readable way to see the same link as Object.getPrototypeOf." },
          { action: "In example 7 move the items array from the prototype into the Cart constructor.", expect: "Ravi no longer sees Asha's item: data belongs in the constructor, methods on the prototype." },
        ],
        files: [],
      },
      {
        slug: "inheritance",
        title: "Prototype inheritance",
        summary: "Five real-world programs: constructor inheritance, class inheritance, delegation with Object.create, composition, and the classic mistakes.",
        concept: "Prototypal inheritance, overriding, super, composition",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/prototypal-inheritance-in-javascript",
        steps: [
          { action: "Read the code of an example and predict what it prints.", expect: "Compare your guess with the \"Prints\" box under the code." },
          { action: "In example 1 delete the fee method from CardPayment.prototype and run it.", expect: "The card total becomes 100: the lookup now finds Payment's fee. Overriding is just finding the method earlier in the chain." },
          { action: "In example 5 change OrderService.prototype to Object.create(BaseService.prototype) and add BaseService.call(this) to its constructor.", expect: "orders2 history is empty: each instance has its own array." },
        ],
        files: [],
      },
      {
        slug: "descriptors",
        title: "Property descriptors, freeze and seal",
        summary: "Six real-world programs: hidden property settings, hiding a field from JSON, validated getters and setters, freeze vs seal, deepFreeze, and immutable state.",
        concept: "Property descriptors, Object.defineProperty, freeze, seal",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/property-descriptors-freeze-seal-defineproperty",
        steps: [
          { action: "Read the code of an example and predict what it prints.", expect: "Compare your guess with the \"Prints\" box under the code." },
          { action: "In example 1 remove the \"use strict\" line and run it again.", expect: "The two blocked changes no longer throw: they fail silently and the value stays 101. Strict mode is what turns them into errors." },
          { action: "In example 4 change Object.freeze to Object.seal for the last report line.", expect: "Changing a value becomes allowed again: seal blocks adding and deleting, freeze also blocks changing." },
        ],
        files: [],
      },
      {
        slug: "event-loop",
        title: "The event loop",
        summary: "Five real-world programs: execution order, a long task that blocks everything, fixing it with chunks, how await splits a function, and the async forEach bug.",
        concept: "Event loop, microtasks, macrotasks and async code",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/explain-the-event-loop",
        steps: [
          { action: "In example 1 write down the order of the five lines, then run it.", expect: "1, 2 (synchronous), then 3 and 4 (promises), then 5 (the timer): sync code, then all microtasks, then one macrotask." },
          { action: "In example 2 change 300 to 3000, run it, and try to type in the editor meanwhile.", expect: "Nothing else on the page can run while the loop spins (the worker keeps the editor responsive; in a web page the tab would freeze)." },
          { action: "In example 3 change the chunk size to 1000.", expect: "One chunk: the user click now waits until the whole job is done, which is the blocking behaviour again." },
        ],
        files: [],
      },
      {
        slug: "collections",
        title: "Map, Set, WeakMap and WeakSet",
        summary: "Seven small programs with everyday data (a price list, seats, votes, visitors): what a Map can do, what an object does better, and when to use Set, WeakMap and WeakSet.",
        concept: "Map, Set, WeakMap, WeakSet vs objects and arrays",
        level: "Beginner",
        lesson: "/javascript/interview-questions/map-set-weakmap-weakset-vs-objects-and-arrays",
        steps: [
          { action: "Read example 2 and guess how many entries the object and the Map will have.", expect: "The Map has 2 and the object has 1: an object turns every key into text, so two different people become the same key." },
          { action: "Run example 5 and compare each line with its Map version.", expect: "The object is shorter for reading, JSON, copying and destructuring; a Map becomes {} in JSON. Use an object for a fixed record and a Map for a changing collection." },
          { action: "In example 6 add another \"Asha\" to the visits list and run it.", expect: "The Set size does not change: a Set keeps each value only once." },
        ],
        files: [],
      },
      {
        slug: "array-methods",
        title: "map, filter and reduce",
        summary: "Six small programs with a shopping cart, exam marks and a list of users: change every item, keep some items, combine into one value, count users by age, chain them, and avoid the common mistakes.",
        concept: "Array.prototype.map, filter and reduce",
        level: "Beginner",
        lesson: "/javascript/interview-questions/map-filter-reduce",
        steps: [
          { action: "Read example 1 and write the new array before you run it.", expect: "map returns a new array of the same length; the original prices are unchanged." },
          { action: "In example 2 change 40 to 70 in hasPassed and run it.", expect: "Fewer marks pass: filter keeps only the items for which the function returns true." },
          { action: "In example 3 change the starting value 0 to 1000.", expect: "The total is 1000 higher: the starting value is where the accumulator begins." },
        ],
        files: [],
      },
      {
        slug: "higher-order-functions",
        title: "Higher-order functions",
        summary: "Seven small programs: a function that takes a function, a function that returns a function, the built-ins you already use, wrapping a function, building your own map, debounce as a real example, and the common mistakes.",
        concept: "Higher-order functions, callbacks and function factories",
        level: "Beginner",
        lesson: "/javascript/interview-questions/higher-order-functions",
        steps: [
          { action: "Read example 1 and predict what repeat(3, showStar) prints.", expect: "*, **, ***: repeat calls whatever function it is given." },
          { action: "In example 2 add const quadruple = createMultiplier(4) and call quadruple(10).", expect: "40: each returned function remembers its own factor." },
          { action: "In example 7 remove the // before setTimeout(sayHi(), 100) and run it.", expect: "\"hi\" prints immediately, not after 100 ms: sayHi() was called, and its result (undefined) was passed to setTimeout." },
        ],
        files: [],
      },
      {
        slug: "real-world-wrappers",
        title: "Real-world function wrappers",
        summary: "Seven wrappers you will meet in real projects: logging, timing, retry, cache, error handling, permission check, and validation with a call limit. Each is a higher-order function.",
        concept: "Higher-order functions that add behaviour",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/higher-order-functions",
        steps: [
          { action: "Read example 1 (logging) and note which function has the logging code.", expect: "Only the wrapper: calculateTotal itself has none. The wrapper adds the behaviour around it." },
          { action: "In example 3 change withRetry(fetchProfile, 3) to withRetry(fetchProfile, 2).", expect: "It now gives up after two attempts and throws, because the service needs three." },
          { action: "In example 6 add entry.publish to the editor's permissions.", expect: "The editor is no longer blocked: the wrapper checks the permission list before running the real function." },
        ],
        files: [],
      },
      {
        slug: "debouncing",
        title: "Debouncing",
        summary: "Five small programs: a search box that searches once, a button that saves once, auto-save with cancel, using only the latest value, and the common mistake.",
        concept: "Debounce, closures and timers",
        level: "Beginner",
        lesson: "/javascript/interview-questions/debounce-vs-throttle",
        steps: [
          { action: "Run example 1 and compare the two counters.", expect: "5 keystrokes, 5 searches without debounce and 1 search with debounce: the function runs only after 300 ms of quiet." },
          { action: "In example 1 change the debounce delay from 300 to 30.", expect: "The keys arrive every 50 ms, so the pause is longer than the delay each time: all 5 searches run. The delay must be longer than the gap between keystrokes." },
          { action: "In example 5 compare the two counters.", expect: "The wrong way runs 3 searches: a new debounced function has its own timer, so nothing cancels anything. Create it once and reuse it." },
        ],
        files: [],
      },
      {
        slug: "throttling",
        title: "Throttling",
        summary: "Four small programs: scroll events limited to a few updates, throttle vs debounce on the same events, a refresh button limited to one request per second, and the common mistakes.",
        concept: "Throttle, closures and timing",
        level: "Beginner",
        lesson: "/javascript/interview-questions/debounce-vs-throttle",
        steps: [
          { action: "Run example 1 and compare the two counters.", expect: "11 scroll events but only 3 updates: the function runs at most once every 100 ms." },
          { action: "In example 1 change the interval from 100 to 50.", expect: "More updates run: a shorter interval lets more events through. The interval is the maximum rate." },
          { action: "Run example 2 and compare the two lists.", expect: "Throttle ran during the movement (events 0, 120, 240); debounce ran once, after it stopped (event 300)." },
        ],
        files: [],
      },
      {
        slug: "currying-and-composition",
        title: "Currying and composition",
        summary: "Seven small programs: currying one argument at a time, ready-made functions, a curry helper, pipe and compose, a full order-total pipeline, sum(1)(2)(3)...(n) with any number of calls, and the common mistakes.",
        concept: "Currying, partial application, pipe and compose",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/currying-and-function-composition",
        steps: [
          { action: "Read example 1 and predict what typeof forMyApi prints.", expect: "function: it is waiting for the next argument. Currying keeps returning functions until the last argument arrives." },
          { action: "In example 4 change the order in pipe(trim, toLowerCase, replaceSpaces) so toLowerCase comes first.", expect: "The same slug for this input, because the steps are independent. Try putting replaceSpaces first and see what changes." },
          { action: "In example 5 change withDiscount(10) to withDiscount(50).", expect: "Rs 160.00: one small change in one step, because each step is a separate function." },
        ],
        files: [],
      },
      {
        slug: "call-apply-bind",
        title: "call, apply and bind",
        summary: "Nine small programs: call, apply, bind, borrowing array methods, bind with arguments (partial application), real use cases for each of the three, and the common mistakes.",
        concept: "Function.prototype.call, apply and bind",
        level: "Beginner",
        lesson: "/javascript/interview-questions/this-keyword",
        steps: [
          { action: "In example 1 call introduce with ravi as the first argument and a different greeting.", expect: "The text uses Ravi's name and city: call sets this for that one call." },
          { action: "In example 3 remove .bind(counter) from the setTimeout line and run it.", expect: "A TypeError appears: without bind the method is called alone and this is undefined." },
          { action: "In example 5 add const quadruple = multiply.bind(null, 4) and call quadruple(10).", expect: "40: bind fixed the first argument, so the new function only needs the second." },
        ],
        files: [],
      },
      {
        slug: "promises",
        title: "Promises",
        summary: "Seven small programs: a promise for a later value, chaining, errors, when callbacks run, all, allSettled, race and any, turning a callback into a promise, and the common mistakes.",
        concept: "Promises: states, then, catch, finally, chaining and combinators",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/what-is-a-promise-in-javascript",
        steps: [
          { action: "Run example 1 and note the order of the numbers.", expect: "1, 2, then 3 and 4: the code does not wait for the promise; the callbacks run later." },
          { action: "In example 3 change step(\"load orders\", true) to false.", expect: "No error: every step runs, the catch is skipped, and finally still runs." },
          { action: "In example 5 change the 60 ms in loadOrders to 600.", expect: "all still waits for the slowest: the parallel time is about the longest job, not the sum." },
        ],
        files: [],
      },
      {
        slug: "promise-all",
        title: "Promise.all",
        summary: "Six small programs: running tasks together, what you can pass in, fail fast, keeping going when one fails, a concurrency limit, and writing Promise.all yourself.",
        concept: "Promise.all: parallel work, ordering, failure and a polyfill",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/promise-all-how-it-works",
        steps: [
          { action: "Run example 1 and compare the sequential and parallel results.", expect: "The same list in the same order, but parallel takes about the slowest job (60 ms), not the sum (120 ms)." },
          { action: "In example 3 change failAfter(20, ...) to failAfter(200, ...).", expect: "Now profile (100 ms) finishes first and the failure arrives last: all still rejects, just later. The failure always wins, whenever it happens." },
          { action: "In example 6 add a rejected promise as the first item.", expect: "It rejects at once with that error: the first rejection settles the result." },
        ],
        files: [],
      },
      {
        slug: "promise-allsettled-race-any",
        title: "allSettled, race and any",
        summary: "Seven small programs: a report of every result, a dashboard that still shows what worked, the first to finish, a timeout, the first success, all four side by side, and the edge cases.",
        concept: "Promise.allSettled, Promise.race and Promise.any",
        level: "Intermediate",
        lesson: "/javascript/interview-questions/promise-allsettled-race-any",
        steps: [
          { action: "Run example 6 and compare the four lines.", expect: "all rejects, allSettled reports each result, race and any both return the fast success: the same promises, four different answers." },
          { action: "In example 6, in the second set, compare race and any.", expect: "race rejects because the fastest to settle was a failure; any still succeeds with the slow success. Use any when failures should be ignored." },
          { action: "In example 4 change the timeout from 50 to 500.", expect: "The slow call now finishes in time and its value is returned: the timeout only wins when it is shorter." },
        ],
        files: [],
      },
    ],
  },
  {
    slug: "react",
    name: "React",
    description: "Machine-coding tasks and hooks, built and running in the page.",
    status: "live",
    demos: [
      {
        slug: "autocomplete",
        title: "Autocomplete with debounce",
        summary: "A search box that waits for a pause in typing and ignores stale responses. Switch the protections off to see the bugs.",
        concept: "Debounce, effects and race conditions",
        level: "Intermediate",
        lesson: "/coding-round/interview-questions/react-machine-coding-autocomplete-debounce",
        steps: [
          { action: "Type \"uni\" quickly with debounce and cancellation ON.", expect: "3 keystrokes, 1 request, 0 cancelled: the box waited 300 ms after the last key, then searched once." },
          { action: "Untick \"Debounce\" and type \"unit\" quickly again (clear the box first).", expect: "One request per keystroke. With \"Cancel stale requests\" ON, the earlier ones are cancelled (the Cancelled count rises) and the results match what you typed." },
          { action: "Untick both options and type \"uni\" quickly.", expect: "The slower request for \"u\" answers last and overwrites the newer result: the list shows results for the wrong text and a red \"stale\" badge appears. This is the race condition." },
          { action: "Use the arrow keys, Enter and Escape; type \"error\".", expect: "Arrow keys move the highlight, Enter picks it, Escape closes the list; \"error\" shows an error row with a Retry button." },
        ],
        files: [`${AC}/autocomplete.tsx`, `${AC}/api.ts`, `${AC}/page.tsx`],
        notes: ["The fake API answers faster for longer queries on purpose, so requests finish out of order when they are not cancelled. Counters show what happened."],
      },
      {
        slug: "infinite-scroll",
        title: "Infinite scroll",
        summary: "A list that loads the next page when the end comes into view, with duplicate-request protection, error and retry.",
        concept: "IntersectionObserver, pagination and loading states",
        level: "Intermediate",
        lesson: "/coding-round/interview-questions/react-machine-coding-infinite-scroll",
        steps: [
          { action: "Open the page and watch the counters.", expect: "20 items and 1 request after the first load (the sentinel at the end was already visible, so the first page loaded by itself)." },
          { action: "Scroll the list to the bottom, repeatedly.", expect: "Each time the end enters view (100 px early) another 20 items load: 40, 60, 80, then the last 7 for 87 in total, and \"You have reached the end.\"" },
          { action: "Tick \"Make the third page fail once\" and scroll down.", expect: "The third page fails: an error row with Retry appears and no more automatic requests are made. Retry loads it." },
          { action: "Scroll up and down quickly around the end of a page.", expect: "The request counter does not jump by more than one per page: a loading guard stops duplicate requests." },
        ],
        files: [`${IS}/infinite-list.tsx`, `${IS}/api.ts`, `${IS}/page.tsx`],
        notes: ["For thousands of rows, combine infinite loading with list virtualisation so the DOM does not grow without limit."],
      },
      {
        slug: "use-state",
        title: "useState",
        summary: "Four small panels: updater functions, copying objects, lazy initial state and the same-value bail-out.",
        concept: "State updates and batching",
        level: "Beginner",
        steps: [
          { action: "In panel 1 click \"+3 with value\", then Reset and click \"+3 with updater\".", expect: "The value version adds only 1 (every call reads the same count from that render); the updater version adds 3 because each call gets the latest queued value." },
          { action: "In panel 2 click \"Mutate age\", then \"Copy age +1\".", expect: "Mutating changes nothing on screen (same reference, no re-render). The copy re-renders and shows the earlier hidden change too. \"Replace without spread\" loses name: state is replaced, not merged." },
          { action: "In panel 3 click \"Re-render\" a few times.", expect: "The eager call count grows every render; the lazy initializer stays at 1 (2 in dev Strict Mode)." },
          { action: "In panel 4 click \"Set to 5\" several times.", expect: "The render count rises once, then stops: setting an Object.is-equal value bails out." },
        ],
        files: [`${US}/use-state-demo.tsx`, `${US}/page.tsx`],
      },
    ],
  },
  { slug: "node", name: "Node.js", description: "The event loop, streams and servers, shown live.", status: "soon", demos: [] },
];

export const findTechnology = (slug: string): Technology | undefined => TECHNOLOGIES.find((t) => t.slug === slug);
export const findDemo = (tech: string, demo: string): ExampleDemo | undefined => findTechnology(tech)?.demos.find((d) => d.slug === demo);

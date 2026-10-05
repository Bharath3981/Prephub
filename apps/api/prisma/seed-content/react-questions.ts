import { gq, type CategoryDef } from "./types.js";

const G1 = "1. Fundamentals";
const G2 = "2. Components and rendering";
const G3 = "3. Hooks";
const G4 = "4. State and data";
const G5 = "5. Performance";
const G6 = "6. Advanced React";
const G7 = "7. Quality, testing and TypeScript";
const G8 = "8. Scenarios and coding";

/** React interview questions (React 19), from basic to advanced. */
export const reactQuestions: CategoryDef[] = [
  {
    slug: "react",
    name: "React",
    description: "",
    sections: [
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "React interview questions from the basics to scenarios, with answers you can say out loud.",
        entries: [
          // ------------------------------------------------------------------ 1. Fundamentals
          gq(G1, "react-what-is-react", "What is React, and why is it popular?", "A library for building UIs from components, declaratively.", "EASY", ["Basics"],
`**React** is a JavaScript **library for building user interfaces** out of reusable **components**. You describe **what the UI should look like for the current data** (declarative), and React updates the DOM efficiently when the data changes.

Why it is popular:
- **Component model**: small reusable pieces, easy to reason about and test.
- **Declarative** code instead of manual DOM updates.
- **One-way data flow** makes changes predictable.
- A huge **ecosystem** (Next.js, TanStack Query, React Router, UI kits) and strong community, plus React Native for mobile.

It is a **view library**, not a full framework: routing, data fetching and bundling come from other tools (or a framework like Next.js).`,
            ["React vs Angular vs Vue?", "Library vs framework?"]),
          gq(G1, "virtual-dom-reconciliation", "What is the virtual DOM and how does reconciliation work?", "React compares two trees and applies the smallest set of DOM changes.", "HARD", ["Rendering"],
`Rendering produces a lightweight **tree of JavaScript objects** (React elements). On an update React builds a **new tree** and **diffs** it against the previous one (**reconciliation**), then updates only what changed in the real DOM.

The diff rules are heuristic and fast:
- **Different element types** (§<div>§ to §<span>§, or a different component) → tear down the old subtree and build a new one (state is lost).
- **Same type** → keep the instance, update changed props/attributes.
- **Lists** use **keys** to match items between renders (so reorders move nodes instead of rebuilding them).

The virtual DOM is not "faster than the DOM": it makes updates **predictable and batchable**, so you can write declarative code without paying for full re-creation. Modern React uses the **Fiber** architecture to make this work **interruptible** (concurrent rendering).`,
            ["Why do keys matter?", "What is Fiber?"], ["keys-in-lists"]),
          gq(G1, "react-jsx-what-it-is", "What is JSX, and is it required?", "Syntax sugar for creating React elements.", "EASY", ["Basics", "JSX"],
`**JSX** is a syntax extension that lets you write markup inside JavaScript. A build tool (Babel, SWC, TypeScript) compiles it into plain function calls (§jsx("div", { className: "box" })§ in the modern runtime). It is **not required**, just far more readable than nested §createElement§ calls.

Rules: one root (or a fragment), §className§/§htmlFor§, **camelCase** attributes, every tag **closed**, **components start with a capital letter**, and JavaScript expressions go in **§{ }§**. JSX **escapes** embedded values by default, which protects against XSS (unless you use §dangerouslySetInnerHTML§).`),
          gq(G1, "react-function-vs-class-components", "Function components vs class components", "Hooks made function components the standard.", "EASY", ["Components"],
`**Class components** use §this.state§, §setState§ and lifecycle methods (§componentDidMount§, §componentDidUpdate§, §componentWillUnmount§). **Function components** are plain functions that use **hooks** for state and effects.

Why functions won: less boilerplate, no confusing §this§, logic reuse through **custom hooks** (classes needed HOCs/render props), better tooling and optimisation (the compiler), and they fit concurrent features.

Classes are **not deprecated** and still work, and one thing still requires a class: **error boundaries** (§componentDidCatch§/§getDerivedStateFromError§), unless you use a library like §react-error-boundary§. Lifecycle mapping: mount → §useEffect(..., [])§, update → effect with dependencies, unmount → effect **cleanup**.`),
          gq(G1, "state-vs-props", "State vs props", "Props come from the parent; state belongs to the component.", "EASY", ["Basics", "State"],
`**Props** are the inputs a component receives from its parent: **read-only** for the child. **State** is data the component **owns** and can change with its setter, which triggers a re-render.

Data flows **down** as props; changes flow **up** by calling functions the parent passed down. A component must **never modify its props**.

Rule: **keep state as low as possible**, derive everything else while rendering, and lift state up only when siblings need it.`, [], ["react-lifting-state-up"]),
          gq(G1, "react-one-way-data-flow", "What does one-way data flow mean?", "Data goes down, events go up.", "EASY", ["Basics"],
`Data moves in **one direction**: from parent to child through **props**. A child cannot change a parent's data directly; it calls a **callback** the parent passed in (§onChange§, §onSave§), and the parent updates **its** state, which flows back down.

Benefits: **predictability** (you can always find where a value comes from and who changes it), easier debugging, and fewer hidden side effects than two-way binding. The cost is some wiring (**prop drilling**) in deep trees, solved with composition, Context or a state library.`),
          gq(G1, "react-strict-mode", "What does StrictMode do?", "Extra development checks that surface bugs.", "MEDIUM", ["Basics", "Debugging"],
`§<StrictMode>§ enables **development-only** checks and does **nothing in production**:
- **Renders components twice** to reveal impure rendering (mutating props or globals during render).
- **Re-runs effects once** on mount (mount → unmount → mount) to catch missing **cleanup** (a subscription that is never removed).
- Warns about deprecated APIs and unsafe patterns.

When people complain "my effect runs twice", that is StrictMode doing its job. The fix is **not** to remove StrictMode, but to make the effect **idempotent with proper cleanup** (abort the fetch, clear the timer, unsubscribe).`),

          // ------------------------------------------------------------------ 2. Components and rendering
          gq(G2, "keys-in-lists", "Why do list items need a key?", "Stable keys let React match items between renders.", "MEDIUM", ["Lists", "Rendering"],
`The **§key§** tells React **which item is which** across renders, so it can **reorder, add and remove** items without rebuilding everything and without **mixing up their state**.

Rules: **unique among siblings**, **stable** (the same item keeps the same key) and taken from the **data** (an id). **Do not use the array index** when the list can be reordered, filtered or edited: with index keys, a component's state (an input's text) **sticks to the position**, not the item. Never generate keys with §Math.random()§ during render (new key every time means remount every time).

A key is also a trick to **reset** a component: changing a component's §key§ unmounts the old instance and mounts a fresh one with new state.`,
            ["What happens with index keys when you delete the first item?", "How can you reset state with a key?"]),
          gq(G2, "react-how-rendering-works", "What triggers a re-render, and what happens during one?", "Render, commit, then effects.", "MEDIUM", ["Rendering"],
`A component re-renders when:
1. Its **state** changes (setter called with a different value).
2. Its **parent re-renders** (children re-render by default, even with the same props, unless memoised).
3. A **context** it consumes changes value.
4. (A forced update, a store subscription changing.)

Phases: **render** (React calls your function to compute the JSX: must be **pure**), **commit** (React applies the diff to the DOM), then **effects** run (§useLayoutEffect§ synchronously after DOM changes, §useEffect§ after paint).

A re-render means "call the function again", which is usually cheap; it only becomes a problem when the calculation or the DOM update is expensive. Updates are **batched** (React 18+ batches even in promises and timeouts).`,
            ["Does a re-render touch the DOM?", "What is automatic batching?"]),
          gq(G2, "react-conditional-rendering-gotchas", "How do you render conditionally, and what are the gotchas?", "Ternaries, && and early returns.", "EASY", ["Rendering", "JSX"],
`Options: **early return** (§if (loading) return <Spinner />§), **ternary** (§cond ? <A /> : <B />§), **logical AND** (§cond && <A />§), or a variable holding JSX.

Gotchas:
- **§{count && <X />}§ renders a literal 0** when §count§ is 0 (numbers are renderable). Use §count > 0 && …§ or a ternary.
- §null§, §undefined§, §false§ and §true§ render nothing; **0 and "" are not nothing** (an empty string renders nothing visible but is still a text node).
- **Conditionally rendering a component unmounts it**, **destroying its state**; hiding with CSS (§hidden§) keeps state.
- Switching between two components of the **same type** at the same position **keeps** state unless the key changes.`),
          gq(G2, "controlled-vs-uncontrolled", "Controlled vs uncontrolled components", "Does React or the DOM hold the input's value?", "MEDIUM", ["Forms"],
`**Controlled**: the value lives in **React state**; the input shows §value§ and reports §onChange§. React is the single source of truth: easy validation, formatting and instant reactions, but a re-render per keystroke.

**Uncontrolled**: the **DOM keeps the value**; you read it via a **ref** or from FormData on submit (§defaultValue§ sets the initial). Less code, fewer renders, good for simple forms and file inputs (always uncontrolled).

Libraries like **react-hook-form** use uncontrolled inputs (via refs) for performance and use **Controller** for components that need controlled behaviour. Do not switch an input between controlled and uncontrolled (a **§value§ that becomes undefined** triggers a warning).`,
            ["How does react-hook-form avoid re-renders?", "Why are file inputs uncontrolled?"]),
          gq(G2, "react-lifting-state-up", "What is lifting state up?", "Move shared state to the closest common parent.", "EASY", ["State"],
`When two components must reflect the **same data**, do not duplicate it in both: **move the state to their closest common parent**, which passes it down as props together with the setter (or a callback).

§§§tsx
function Parent() {
  const [query, setQuery] = useState("");
  return <><SearchBox value={query} onChange={setQuery} /><Results query={query} /></>;
}
§§§

Principles: **one source of truth**, **state as low as possible**, and **derive instead of duplicate** (compute the filtered list while rendering rather than storing it). If lifting causes deep **prop drilling**, use composition (pass components as children), Context, or a state library.`, [], ["state-vs-props"]),
          gq(G2, "react-composition-vs-inheritance", "Composition vs inheritance in React", "Build with children and props, not class hierarchies.", "MEDIUM", ["Components", "Patterns"],
`React favours **composition**: build complex components by **combining** simple ones, passing content through **§children§** or props (slots), rather than extending classes.

§§§tsx
function Card({ title, footer, children }) {
  return <section><h2>{title}</h2>{children}<footer>{footer}</footer></section>;
}
§§§

Patterns that replace inheritance: **specialisation** (§<DangerButton>§ renders §<Button variant="danger">§), **render props**, **compound components** (§<Tabs><Tab/></Tabs>§ sharing implicit state via Context), **custom hooks** for shared logic, and **HOCs** (older). It keeps components small, flexible and easy to test, and avoids brittle base classes.`),
          gq(G2, "react-fragments-portals-refs", "What are fragments and portals?", "Group without a wrapper, render outside the parent DOM node.", "MEDIUM", ["Components"],
`**Fragment** (§<>…</>§ or §<Fragment key={id}>§): return **several siblings without an extra DOM element**. Use the long form when you need a **key** (lists of grouped rows).

**Portal** (§createPortal(children, domNode)§): render children into a **different DOM node** (usually §document.body§) while keeping them in the **same React tree**. Events still **bubble to the React parent**, context still works. Used for **modals, tooltips, dropdowns and toasts** that must escape §overflow: hidden§, stacking contexts or transforms.

Careful with the native §<dialog>§ top layer: content portalled to §body§ appears **behind** a modal dialog, so portal inside the dialog (as dropdown libraries allow with a container option).`),

          // ------------------------------------------------------------------ 3. Hooks
          gq(G3, "react-rules-of-hooks", "What are the rules of hooks, and why do they exist?", "Call them at the top level, in React functions.", "EASY", ["Hooks"],
`1. **Only call hooks at the top level**: not inside conditions, loops, nested functions or after an early return.
2. **Only call hooks from React components or custom hooks.**

Why: React remembers each hook's state **by the order in which hooks are called** during render (a linked list per component). If the order changes between renders (a hook skipped by an §if§), state gets attached to the **wrong hook**.

If you need something conditional, call the hook always and put the condition **inside** it, or split the conditional part into its **own component**. The ESLint plugin §react-hooks/rules-of-hooks§ enforces this, and §exhaustive-deps§ checks dependency arrays.`),
          gq(G3, "react-usestate-details", "How does useState work? Why is my state not updating immediately?", "State is a snapshot; updates are queued and batched.", "MEDIUM", ["Hooks", "State"],
`§const [value, setValue] = useState(initial)§ returns the **current snapshot** and a **setter**. Calling the setter **schedules a re-render**; it does **not** change the variable you already hold in the current render.

§§§tsx
setCount(count + 1);
console.log(count);        // still the OLD value in this render
setCount(count + 1);       // same snapshot: result is +1, not +2
setCount((c) => c + 1);    // functional update: based on the latest queued value
§§§

Tips: use the **functional form** when the next value depends on the previous; **never mutate** objects/arrays in state (create new ones); pass a **function to useState** for **lazy initial state** (§useState(() => expensive())§); setting the **same value** (by §Object.is§) skips the re-render. Updates in one event are **batched**.`,
            ["Why does setCount(count+1) twice add only one?", "What is lazy initial state?"]),
          gq(G3, "useeffect-cleanup", "What is the cleanup function in useEffect for?", "Undo what the effect started.", "MEDIUM", ["Hooks", "Effects"],
`§useEffect§ runs side effects **after render**. The function it returns is the **cleanup**. React runs it **before the effect runs again** and **when the component unmounts**.

Use cleanup to undo whatever the effect started: clear timers and intervals, remove event listeners, **unsubscribe** from sockets/stores, **abort** in-flight fetches, and **ignore stale responses**.

§§§tsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);        // prevents leaks and duplicate timers
}, []);
§§§

Without cleanup you get **memory leaks**, duplicated listeners and **race conditions** (an older request resolving after a newer one). StrictMode's mount-unmount-mount in development exists to expose missing cleanup.`,
            ["When does cleanup run?", "How do you avoid a race condition when fetching?"]),
          gq(G3, "react-useeffect-dependencies", "How do effect dependencies work, and what causes infinite loops?", "List every reactive value; avoid new objects each render.", "MEDIUM", ["Hooks", "Effects"],
`The dependency array tells React **when to re-run** the effect: §[]§ = after the first render only; §[a, b]§ = when §a§ or §b§ changed (compared with §Object.is§); no array = after **every** render. Rule: **list every reactive value the effect reads** (props, state, derived values); the lint rule checks this.

Infinite loops come from:
- The effect **sets state that is in its own dependencies** without a stop condition.
- A dependency that is a **new object, array or function on every render** (§{ }§, §[]§, an inline callback), so it always "changes". Fix by moving it **inside** the effect, memoising it, or depending on primitive fields.

Stale-value bugs come from the opposite: **omitting** a dependency so the effect uses an old closure value. Also ask whether you need an effect at all: derived data belongs in render, user-triggered work in **event handlers**.`),
          gq(G3, "react-useref", "What is useRef and when do you use it?", "A mutable box that survives renders without causing them.", "MEDIUM", ["Hooks", "Refs"],
`§useRef(initial)§ returns an object §{ current }§ that **persists between renders**. **Changing §.current§ does not trigger a re-render.**

Uses:
1. **DOM access**: §<input ref={inputRef} />§ then §inputRef.current.focus()§ (measure, scroll, media control).
2. **Mutable values that should not cause renders**: a timer id, the previous value, a flag "is mounted", the latest callback.

Rules: **do not read or write §ref.current§ during render** (it breaks purity); do it in **effects and event handlers**. If the UI must update when the value changes, use **state**, not a ref. In React 19, **§ref§ is a normal prop** for function components (no §forwardRef§ needed).`),
          gq(G3, "memo-usememo-usecallback", "React.memo, useMemo and useCallback: when do they help?", "Skip work only when it is measurably slow.", "HARD", ["Hooks", "Performance"],
`- **§React.memo(Component)§**: skips re-rendering when its props are **shallowly equal** to the previous ones.
- **§useMemo(() => compute(a), [a])§**: caches an **expensive calculation** until its dependencies change.
- **§useCallback(fn, [deps])§**: caches a **function identity**. It helps only when that function is passed to a **memoised child** or used in another hook's dependencies.

They are **not free**: memoising costs memory and comparisons, and a **new object/function prop defeats §React.memo§**. Most renders are cheap, so **measure first** (React Profiler), then memoise the proven hot spot. A useful order: fix the structure (move state down, split components, pass children), then memoise.

The **React Compiler** (build-time) automatically adds much of this memoisation, reducing the need to write it by hand.`,
            ["Why can useCallback be useless?", "What does the React Compiler change?"]),
          gq(G3, "react-usereducer-vs-usestate", "useReducer vs useState", "One function for many related updates.", "MEDIUM", ["Hooks", "State"],
`**§useState§** is best for **simple, independent** values. **§useReducer§** fits when state has **several related fields** or **many kinds of updates**: you describe changes as **actions** handled by a **pure reducer** (§(state, action) => newState§).

Benefits: all transitions in **one place**, easy to **test** the reducer without React, predictable, and you can pass **§dispatch§** down (it never changes identity) instead of many callbacks. It is the same idea as Redux at component scale. Prefer §useState§ until updates get tangled, then switch.`),
          gq(G3, "context-performance", "When does Context cause performance problems?", "Every consumer re-renders when the value changes.", "MEDIUM", ["Hooks", "Performance", "Context"],
`When a Provider's **value changes** (by reference), **every component that consumes the context re-renders**, even if it only uses a small part of the value. Passing a **new object literal** as the value each render triggers this constantly.

Mitigations: **memoise** the value (§useMemo§); **split** state and dispatch (or unrelated data) into **separate contexts**; keep **fast-changing state** out of broad contexts; put the Provider **as low as possible**; pass **children** so the subtree does not re-render with the provider; or use a state library with **selectors** (Zustand, Redux, Jotai) so components subscribe to slices.

Context is great for **low-frequency app-wide values** (theme, user, locale), not a general high-frequency store.`,
            ["How would you split a context?", "Context vs Redux?"]),
          gq(G3, "custom-hooks", "What is a custom hook and when do you write one?", "A function starting with use that reuses stateful logic.", "EASY", ["Hooks"],
`A custom hook is a function named **§useSomething§** that calls other hooks. It shares **logic**, not UI **and not state**: each component calling it gets **its own state**.

Write one when two components repeat the same state/effect pattern: §useDebouncedValue§, §useLocalStorage§, §useOnlineStatus§, §useMediaQuery§, §useFetch§-style wrappers. Benefits: cleaner components, one place to fix bugs, easy to test (with §renderHook§). Keep hooks **focused**, return a simple shape (value/array/object), and respect the rules of hooks.`),
          gq(G3, "react-uselayouteffect-vs-useeffect", "useEffect vs useLayoutEffect", "After paint, or before paint.", "MEDIUM", ["Hooks", "Effects"],
`**§useEffect§** runs **after the browser has painted** (asynchronously): good for subscriptions, fetching, logging. It does not block the screen.

**§useLayoutEffect§** runs **synchronously after DOM mutations but before paint**: use it when you must **measure the DOM and re-render before the user sees a frame** (tooltip positioning, avoiding a flicker). It blocks painting, so keep it short.

Pitfall: both are **client-only** (no server rendering effects); §useLayoutEffect§ on the server triggers a warning in older setups (use §useEffect§ or a safe wrapper). Default to §useEffect§; reach for the layout version only to prevent visible flicker.`),
          gq(G3, "react-usetransition-usedeferredvalue", "What are useTransition and useDeferredValue?", "Keep the UI responsive during heavy updates.", "HARD", ["Hooks", "Performance", "Concurrent"],
`Both rely on **concurrent rendering**: React can interrupt low-priority work to handle urgent input.

- **§useTransition§** returns §[isPending, startTransition]§. Wrap a state update in §startTransition§ to mark it **non-urgent**: typing stays responsive while a slow render (filtering a huge list, switching tabs) happens in the background; §isPending§ lets you show a spinner.
- **§useDeferredValue(value)§** gives a **lagging copy** of a value: the urgent UI uses the new value, the expensive component uses the deferred one and updates when React has time.

§§§tsx
const [query, setQuery] = useState("");
const deferred = useDeferredValue(query);          // the list renders with the older value while typing
<ResultsList query={deferred} />
§§§

Use them for **expensive renders**, not to hide slow network calls (they do not make code faster, they prioritise it).`),
          gq(G3, "react-useid-and-other-hooks", "What are useId, useImperativeHandle and the use() hook?", "Newer and rarer hooks you should recognise.", "HARD", ["Hooks", "React 19"],
`- **§useId§**: generates a **stable unique id** that matches between server and client, for linking labels to inputs and ARIA attributes (no hydration mismatch). Not for list keys.
- **§useImperativeHandle§**: customise what a **parent's ref** exposes (§focus§, §reset§) instead of the whole DOM node. Rarely needed.
- **§use(promiseOrContext)§** (React 19): reads a **promise** (suspending until it resolves) or a **context**, and **can be called conditionally**, unlike other hooks. It pairs with Suspense and Server Components passing promises down.
- Others: **§useSyncExternalStore§** (subscribe to external stores safely: used by libraries and a theme toggle), **§useActionState§**, **§useFormStatus§**, **§useOptimistic§** (form/action hooks in React 19).`),

          // ------------------------------------------------------------------ 4. State and data
          gq(G4, "react-state-management-options", "How do you decide where state should live?", "Local, lifted, URL, server cache, context or a store.", "MEDIUM", ["State", "Architecture"],
`Choose the **simplest** place that works:
1. **Local state** (§useState§): used by one component.
2. **Lifted state**: shared by nearby components.
3. **URL**: filters, pagination, selected tab: shareable and bookmarkable.
4. **Server cache** (TanStack Query/SWR): data from an API. This replaces most "global state".
5. **Context**: rarely-changing app-wide values (user, theme).
6. **A store** (Zustand, Redux Toolkit, Jotai): complex client state read and written from many distant places, with selector-based subscriptions.

Most apps need **much less global state** than people expect once server data is in a query cache. Add a store when Context becomes awkward, not before.`),
          gq(G4, "react-context-vs-redux", "Context vs Redux (and Zustand)", "A transport mechanism versus a state container.", "MEDIUM", ["State", "Architecture"],
`**Context** is a way to **pass a value down** without props. It does not manage state by itself and re-renders all consumers on change, which is fine for low-frequency data.

**Redux (Redux Toolkit)** is a **predictable state container**: a single store, actions, reducers, **selectors** (components re-render only if their slice changes), middleware (async thunks, RTK Query), and excellent **devtools/time travel**. More structure and boilerplate; shines in large apps with complex shared state and teams that want conventions.

**Zustand/Jotai** are lightweight alternatives: simple hooks-based stores with selector subscriptions, almost no boilerplate.

Choice: theme/user → **Context**; server data → **TanStack Query**; large complex client state → **Redux Toolkit** or **Zustand**.`),
          gq(G4, "react-server-state-vs-client-state", "What is server state, and why use TanStack Query?", "Remote data you borrow versus UI state you own.", "MEDIUM", ["State", "Data fetching", "TanStack Query"],
`**Client/UI state** (a modal is open, an input's text) is owned by the browser. **Server state** (users, posts) lives on the server; the client holds a **cached copy** that can become **stale**, needs **loading and error states**, **deduplication**, **refetching**, **pagination**, and **invalidation** after changes.

Doing this with §useEffect§ + §useState§ means rewriting caching and race-condition handling everywhere. **TanStack Query** (or SWR, RTK Query) provides it: §useQuery({ queryKey, queryFn })§ with caching, background refetch, retries and **stale-while-revalidate**; §useMutation§ with **invalidation** of affected queries; §useInfiniteQuery§ for cursor pagination; optimistic updates.

Mental model: **queries read, mutations write, a successful mutation invalidates the queries it affected.**`),
          gq(G4, "react-fetching-data-pitfalls", "What are the pitfalls of fetching data in useEffect?", "Races, leaks, waterfalls and missing states.", "MEDIUM", ["Data fetching", "Effects"],
`Typical problems:
- **Race conditions**: request A (slow) resolves after request B and overwrites newer data. Fix with an **ignore flag** or **AbortController** in cleanup.
- **Memory leaks / updates after unmount**: cancel in cleanup.
- **Missing states**: you must handle **loading, error and empty** yourself.
- **No caching or deduplication**: the same data is fetched repeatedly.
- **Waterfalls**: parent fetches, renders the child, which then fetches.
- **Double fetch in StrictMode** (development): harmless if cleanup is correct.
- Remember §fetch§ **does not reject on HTTP 404/500**: check §res.ok§.

Alternatives: a **data library** (TanStack Query), **framework data loading** (Next.js Server Components, Remix/React Router loaders), or the React 19 **§use()§ + Suspense** pattern with a cached promise.`),
          gq(G4, "react-forms-react-hook-form", "How do you handle forms in React?", "Controlled inputs, or react-hook-form with a schema.", "MEDIUM", ["Forms"],
`**Small forms**: controlled inputs with §useState§, or **uncontrolled** with FormData on submit.

**Larger forms**: **react-hook-form**. It registers inputs as **uncontrolled** (so typing does not re-render the whole form), tracks **errors, dirty, touched and submitting** states, and integrates with a **schema resolver** (**Zod**) so validation rules are defined once and give you TypeScript types.

§§§tsx
const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });
<form onSubmit={handleSubmit(onSubmit)}><input {...register("email")} />{errors.email?.message}</form>
§§§

Use **§Controller§** for non-native components (custom selects), map **server-side validation errors** onto fields, always **validate on the server too**, and keep labels, ids and error messages **accessible** (§aria-invalid§, §role="alert"§).`),
          gq(G4, "react-useactionstate-forms-react19", "How do forms and Actions work in React 19?", "Async functions as form actions, with pending and result state.", "HARD", ["Forms", "React 19"],
`React 19 lets you pass a **function as a form's §action§**. React runs it as a **transition**, tracks **pending state**, and resets uncontrolled fields after success.

- **§useActionState(action, initialState)§** → §[state, formAction, isPending]§: the action's **return value** becomes state (validation errors, success message).
- **§useFormStatus()§** (inside a child of the form) reads **§pending§** without prop drilling.
- **§useOptimistic§** shows the expected result immediately while the action runs.
- In frameworks (Next.js) the action can be a **Server Action** running on the server.

§§§tsx
const [state, formAction, pending] = useActionState(async (prev, formData) => save(formData), { error: null });
<form action={formAction}>…<button disabled={pending}>Save</button></form>
§§§

Return **expected errors as data**; throw only for unexpected failures (an error boundary catches those).`),

          // ------------------------------------------------------------------ 5. Performance
          gq(G5, "react-performance-optimisation", "How do you optimise the performance of a React app?", "Measure, then fix the real cause.", "MEDIUM", ["Performance"],
`1. **Measure**: React DevTools **Profiler**, Lighthouse, real-user metrics. Do not guess.
2. **Reduce unnecessary re-renders**: **move state down**, split components, pass **children**, memoise (§memo§, §useMemo§, §useCallback§) **where proven**.
3. **Reduce the work**: **virtualise long lists** (react-window, TanStack Virtual), paginate, debounce input, avoid heavy calculations in render.
4. **Reduce the JavaScript**: **code split** (§React.lazy§ + Suspense, route-based splitting), remove heavy dependencies, **Server Components**.
5. **Network**: cache and dedupe requests (TanStack Query), prefetch, optimise images.
6. **Prioritise**: §useTransition§/§useDeferredValue§ for expensive updates.
7. The **React Compiler** automates a lot of memoisation.

Keep **keys stable**, avoid creating huge objects in render, and check that **context values** are not changing needlessly.`),
          gq(G5, "react-why-component-rerenders", "My component re-renders too often. How do you investigate?", "Profiler, why-did-you-render and the usual suspects.", "HARD", ["Performance", "Debugging"],
`Steps:
1. Open the **React DevTools Profiler**, record an interaction, and enable "**why did this render?**"; look for components rendering that should not.
2. Check the usual causes:
   - **Parent re-renders** pass new **object/array/function props** every time (breaks §React.memo§).
   - **Context value** is a new object each render.
   - State is **too high** in the tree, so unrelated components re-render.
   - A store subscription **without a selector**.
   - **Keys** change (remounts).
3. Fix at the **structure** level first: lower the state, extract the changing part into its own component, pass **§children§**, split contexts.
4. Then **memoise** the proven expensive component/value, with stable props.
5. Verify in the Profiler again.

Remember: an extra render is usually harmless; **fix only measurable slowness**.`),
          gq(G5, "react-code-splitting-lazy-suspense", "How do React.lazy and Suspense work together?", "Load code on demand and show a fallback meanwhile.", "MEDIUM", ["Performance", "Suspense"],
`§React.lazy(() => import("./Chart"))§ creates a component whose code is **downloaded only when it is first rendered** (dynamic import = separate bundle chunk). A parent **§<Suspense fallback={…}>§** shows the fallback while the chunk loads.

§§§tsx
const Chart = lazy(() => import("./Chart"));
<Suspense fallback={<Spinner />}><Chart /></Suspense>
§§§

Best used for **routes** (route-level splitting), heavy widgets (charts, editors, maps) and rarely-used dialogs. Add an **error boundary** around it for failed chunk loads. Suspense also coordinates **data loading** (React 19 §use()§, framework data APIs) and enables **streaming server rendering**. Do not over-split: many tiny chunks cost extra requests.`),
          gq(G5, "react-virtualisation-large-lists", "How do you render a list of 10,000 items?", "Virtualisation: render only what is visible.", "MEDIUM", ["Performance", "Lists"],
`Rendering 10,000 DOM nodes is slow to create, slow to update and heavy on memory. **Virtualisation (windowing)** renders **only the rows in (and just around) the viewport** and positions them with padding or transforms, so the DOM stays at maybe 20-50 nodes however long the list is.

Libraries: **react-window**, **TanStack Virtual**, react-virtuoso. Considerations: **fixed vs variable row height**, scroll restoration, accessibility (screen readers and "find in page" see fewer rows), keyboard navigation, and **stable keys**.

Alternatives: **pagination** or **infinite scroll** with cursor-based API pages (§useInfiniteQuery§), **server-side filtering/sorting**, and **memoised row components** with stable props.`),
          gq(G5, "react-compiler", "What is the React Compiler?", "A build-time tool that memoises automatically.", "HARD", ["Performance", "React 19"],
`The **React Compiler** is a build-time optimiser (a Babel/SWC plugin) that analyses your components and **automatically inserts memoisation** where it is safe, so you rarely need to write §useMemo§, §useCallback§ and §React.memo§ by hand.

It relies on code following the **Rules of React**: components and hooks are **pure**, state is never mutated, hooks follow their rules. Code that breaks them is **skipped** (or can be flagged by the ESLint plugin).

Benefits: simpler code, consistent performance. Caveats: it does not fix an inefficient algorithm or oversized DOM, you still **measure** with the Profiler, and manual memoisation remains valid when you need precise control (an effect dependency, an expensive third-party call).`),

          // ------------------------------------------------------------------ 6. Advanced
          gq(G6, "error-boundaries", "What is an error boundary?", "A component that catches render errors below it.", "MEDIUM", ["Errors"],
`An **error boundary** catches errors thrown **while rendering**, in lifecycle methods, or in constructors of its **child tree**, and shows a **fallback UI** instead of unmounting the whole app.

It does **not** catch errors in **event handlers**, **asynchronous code** (timers, promises), or **server-side rendering**: use §try/catch§ there. Boundaries are **class components** implementing §getDerivedStateFromError§ (render fallback) and §componentDidCatch§ (log), or use the **§react-error-boundary§** package (with a **reset** function).

Place **several**: one around the app, others around risky or independent widgets so a failure stays local. In Next.js an §error.tsx§ file is a boundary for its route segment.`),
          gq(G6, "react-portals-modals", "How do you build an accessible modal in React?", "Portal, focus management, Escape, scroll lock.", "HARD", ["Accessibility", "Components"],
`A good modal needs:
- Render through a **portal** (§createPortal§) so it escapes overflow and stacking issues, **or** use the native **§<dialog>§** (§showModal()§ gives focus trapping, Escape handling, backdrop and inertness for free).
- **§role="dialog"§**, **§aria-modal="true"§**, and a label (§aria-labelledby§).
- **Focus management**: move focus into the dialog on open, **trap** it inside, **return focus** to the trigger on close.
- Close on **Escape** and on backdrop click; make the background **inert** or §aria-hidden§.
- **Lock page scroll** while open.
- Support **reduced motion**.

Prefer well-tested primitives (**Radix UI**, React Aria, Headless UI) over hand-rolling, and test with the keyboard and a screen reader.`),
          gq(G6, "react-hoc-render-props-hooks", "HOCs, render props and hooks: how do they compare?", "Three generations of logic reuse.", "MEDIUM", ["Patterns"],
`- **Higher-order component (HOC)**: a function that takes a component and returns an enhanced one (§withAuth(Page)§). Reuses logic but causes **wrapper hell**, prop-name collisions and unclear data origin.
- **Render props**: a component takes a function child (§<Mouse>{pos => …}</Mouse>§). Explicit, but nests deeply ("callback pyramid").
- **Custom hooks**: share logic by **calling a function**: no extra nesting, composable, easy to type. **The modern default.**

HOCs and render props still appear in older code and libraries (Redux §connect§, React Router v5). Compound components with Context remain useful for **component APIs** (§<Tabs>§).`),
          gq(G6, "react-concurrent-rendering", "What is concurrent rendering?", "React can pause, resume and prioritise renders.", "HARD", ["Rendering", "Concurrent"],
`Before React 18, once a render began it ran to completion, blocking the main thread. **Concurrent rendering** lets React **interrupt** a render, **handle a more urgent update** (typing, clicking), then **resume or restart** the low-priority work, and even **render several versions** of the UI in memory.

You opt into its benefits with features: **§useTransition§ / §startTransition§** (non-urgent updates), **§useDeferredValue§**, **Suspense** with data, **automatic batching**, and streaming SSR with **selective hydration**.

Implication: render functions may be **called more than once or discarded**, so they must be **pure** (no side effects in render): the reason for StrictMode's double render. It is a capability, not a switch that makes everything faster.`),
          gq(G6, "react-server-components", "What are React Server Components?", "Components that run only on the server.", "HARD", ["Server Components", "React 19"],
`**Server Components** render **on the server** (at build time or per request) and send a **serialised result (RSC payload)** to the client. Their code and dependencies are **never shipped to the browser**. They can be **async**, query a database or call internal services directly, and keep secrets safe. They **cannot** use state, effects, browser APIs or event handlers.

**Client Components** (§"use client"§) add interactivity and are hydrated in the browser. A server component can render client components and pass **serialisable props** (not functions); a client component can receive server components as **§children§**.

Benefits: less client JavaScript, faster loads, simpler data access, streaming. They are available through frameworks that implement the bundler integration (**Next.js App Router**), not as a standalone feature of plain Vite apps.`, [], ["server-vs-client-components"]),
          gq(G6, "react-synthetic-events-delegation", "How does React's event system work?", "Synthetic events, delegation at the root.", "MEDIUM", ["Events"],
`React wraps native events in **SyntheticEvent** objects with a consistent cross-browser API. It uses **event delegation**: it attaches listeners at the **root container** (not on every element) and dispatches to the right handlers, which is efficient for large trees.

Notes:
- Handlers receive the event as the first argument; call **§e.preventDefault()§** / **§e.stopPropagation()§** as needed. Since React 17 the old **event pooling** is gone (you can use the event asynchronously).
- Names are **camelCase** (§onClick§, §onChange§); §onChange§ on inputs fires on **every keystroke**, unlike native §change§.
- **Capture phase** handlers use the §Capture§ suffix (§onClickCapture§).
- Pass a **function**, not a call: §onClick={handle}§ (or §() => handle(id)§).
- A **portal's** events bubble through the **React** tree, not the DOM tree.
- Native listeners you add manually run **before/after** React's, which matters when mixing.`),
          gq(G6, "react-ssr-hydration-streaming", "SSR, hydration and streaming in React", "Server HTML first, interactivity after.", "HARD", ["Rendering", "SSR"],
`**Client-side rendering** sends an empty shell and builds the UI in the browser: slow first paint, poor SEO. **Server-side rendering (SSR)** renders HTML on the server (§renderToPipeableStream§ / §renderToString§) so users and crawlers see content immediately; then **hydration** (§hydrateRoot§) attaches event handlers to that HTML.

React 18+ improved this: **streaming SSR** sends HTML in chunks as Suspense boundaries resolve, and **selective hydration** hydrates parts as they load (and prioritises the part the user interacts with). Hydration needs the client render to **match** the server HTML, or you get a **mismatch** error.

In practice you use a framework (Next.js, Remix) rather than wiring this by hand.`),
          gq(G6, "react-19-new-features", "What is new in React 19?", "Actions, new hooks, ref as a prop and more.", "MEDIUM", ["React 19"],
`Highlights:
- **Actions**: async functions in transitions, with pending/error state handled for you; §<form action={fn}>§.
- **New hooks**: **§useActionState§**, **§useFormStatus§**, **§useOptimistic§**, and **§use()§** (read promises/context, conditionally).
- **§ref§ as a regular prop** for function components (no §forwardRef§), and **ref cleanup functions**.
- **Context as a provider**: §<Context value={…}>§ instead of §<Context.Provider>§.
- **Document metadata** (§<title>§, §<meta>§) rendered from components; better **stylesheet and script** support.
- **Server Components and Server Actions** are stable for frameworks.
- Better **error reporting** (fewer duplicated errors, §onCaughtError§/§onUncaughtError§) and improved **hydration diffs**.
- The **React Compiler** is the related tool (separate release).`),

          // ------------------------------------------------------------------ 7. Quality
          gq(G7, "react-testing-library-philosophy", "How do you test React components?", "Test what the user sees and does.", "MEDIUM", ["Testing"],
`Use **React Testing Library** with **Vitest or Jest**. Its principle: **test behaviour from the user's perspective**, not implementation details.

§§§tsx
render(<Counter />);
await userEvent.click(screen.getByRole("button", { name: /increment/i }));
expect(screen.getByText("Count: 1")).toBeInTheDocument();
§§§

Query by **role, label and text** (§getByRole§, §getByLabelText§), which also checks accessibility. Use §findBy…§ for async UI. **Mock the network** (MSW), not your own components. Test **custom hooks** with §renderHook§. Avoid testing state variables or internal methods. Add a few **end-to-end** tests (Playwright) for key journeys, and cover **error, loading and empty** states.`),
          gq(G7, "react-accessibility-basics", "What accessibility practices matter most in React?", "Semantic HTML first, then ARIA.", "MEDIUM", ["Accessibility"],
`- Use **semantic elements**: §button§ for actions, §a§ for navigation, headings in order, lists, §label§s. A clickable §div§ lacks keyboard and screen-reader support.
- Every input has a **label** (§htmlFor§/§aria-label§); images have meaningful **alt** (empty §alt=""§ if decorative).
- Full **keyboard** operation with a **visible focus** style; **manage focus** on route changes, dialogs and menus.
- Announce changes: §role="alert"§ for errors, §aria-live§ regions.
- Sufficient **colour contrast**; do not rely on colour alone; respect **reduced motion**.
- Prefer accessible primitives (**Radix, React Aria**); lint with **eslint-plugin-jsx-a11y**; test with a screen reader and axe.`),
          gq(G7, "react-typescript-patterns", "How do you type React components, props, events and hooks?", "Plain types for props, generics for hooks.", "MEDIUM", ["TypeScript"],
`§§§tsx
type ButtonProps = { label: string; variant?: "primary" | "ghost"; onClick: () => void };
function Button({ label, variant = "primary", onClick }: ButtonProps) { … }

const [user, setUser] = useState<User | null>(null);
const ref = useRef<HTMLInputElement>(null);
function onChange(e: React.ChangeEvent<HTMLInputElement>) { setText(e.target.value); }
type Props = React.ComponentProps<"button"> & { loading?: boolean };       // extend native props
§§§

Tips: use **unions** instead of free strings; type **children** with §React.ReactNode§; let TypeScript **infer** where it can; **generic components** (§List<T>§) for reusable lists/selects; type **API responses** and **validate at run time** (Zod), because types vanish after compiling. Avoid §React.FC§ (no real need); avoid §any§.`),
          gq(G7, "react-security-xss", "How do you keep a React app secure?", "Escaping, sanitising, and where tokens live.", "MEDIUM", ["Security"],
`- React **escapes** values in JSX, which prevents most **XSS**. Danger zones: **§dangerouslySetInnerHTML§** (sanitise HTML with an allowlist, ideally on the server), §href="javascript:…"§ from user data (validate URLs), injecting into §eval§/§innerHTML§ via refs, and third-party scripts.
- **Tokens**: prefer **httpOnly cookies** over §localStorage§ (an XSS bug can read storage).
- **CSRF** protection for cookie auth (SameSite, tokens).
- Validate and **sanitise on the server**; client checks are only UX.
- Keep **dependencies updated** and audited; use a **Content-Security-Policy**.
- Do not put **secrets** in client bundles (§VITE_*§/§NEXT_PUBLIC_*§ are public).
- Check **open redirects** after login and avoid leaking data in URLs and logs.`),
          gq(G7, "react-project-structure-best-practices", "How do you structure a React project?", "Features, shared UI, and thin components.", "MEDIUM", ["Architecture"],
`Start simple, split when it hurts. A common layout:

§§§text
src/
  components/ui/        small generic pieces (Button, Modal)
  features/<name>/      a feature's components, hooks, API calls, tests (co-located)
  hooks/                reusable hooks
  lib/                  API client, utilities, types
  routes or app/        pages
§§§

Guidelines: **one component per file**, **co-locate** what changes together, **business logic in hooks/functions** (testable), **small focused components** with simple props, **composition over configuration flags**, and avoid premature abstraction (abstract on the third repeat). Use **absolute imports**, consistent naming, ESLint/Prettier, and a **design tokens** layer for styling.`),

          // ------------------------------------------------------------------ 8. Scenarios
          gq(G8, "react-scenario-infinite-loop", "My component re-renders in an infinite loop. How do you find it?", "Usually an effect or a state update during render.", "MEDIUM", ["Debugging"],
`Common causes:
1. **State set during render** (§setX()§ in the body without a condition).
2. **An effect that sets state and depends on that state** (or on a new object/array/function created each render).
3. An **inline object/function** passed as a dependency or to a memoised child that triggers parent updates.
4. §useEffect§ with **no dependency array** that updates state.
5. A parent and child **both syncing state** to each other.

Debug: read the **console warning** ("Too many re-renders" or "Maximum update depth exceeded"), add a §console.log§ or use the **Profiler**, check each effect's **dependencies**, and look for state derived from props that could be **computed during render** instead. Fixes: move updates into **event handlers**, memoise or move values inside the effect, add **guards**, and derive instead of sync.`),
          gq(G8, "react-scenario-stale-closure", "setInterval shows an old state value. Why?", "A stale closure; fix with functional updates or refs.", "HARD", ["Debugging", "Hooks"],
`§§§tsx
useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000);   // BUG: "count" is captured as 0 forever
  return () => clearInterval(id);
}, []);
§§§

The effect ran **once**, so the callback **closed over the first render's §count§** (0). Every tick computes §0 + 1§.

Fixes:
- **Functional update**: §setCount((c) => c + 1)§ (no dependency on §count§).
- Put §count§ in the **dependency array** (the interval is recreated each change: fine for simple cases).
- Store the latest value or callback in a **ref** (§latest.current = count§) and read it inside the interval.
- Use a **custom hook** (§useInterval§ using a ref to the latest callback).

It shows why state is a **snapshot per render** and why the exhaustive-deps lint rule exists.`),
          gq(G8, "react-scenario-debounced-search", "Implement a debounced search box", "A custom hook with a timer and cleanup.", "MEDIUM", ["Hooks", "Performance"],
`§§§tsx
function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);              // restart the timer on every change
  }, [value, delay]);
  return debounced;
}

function Search() {
  const [text, setText] = useState("");
  const query = useDebouncedValue(text);
  const results = useQuery({ queryKey: ["search", query], queryFn: () => api.search(query), enabled: query.length > 1 });
  return <input value={text} onChange={(e) => setText(e.target.value)} />;
}
§§§

Points to mention: the **input stays instantly responsive** (it uses the immediate state), the **request fires only after a pause**, **cleanup** prevents stale timers, a **query library** handles caching and **race conditions**, and keeping the query in the **URL** makes results shareable.`, [], ["debounce-vs-throttle"]),
          gq(G8, "react-scenario-reusable-select-component", "Design a reusable, accessible dropdown/select component", "API design, state ownership and accessibility.", "HARD", ["Components", "Accessibility", "Architecture"],
`Think in layers:
- **API**: controlled (§value§, §onChange§) with optional uncontrolled (§defaultValue§); options as data or §children§; props for §disabled§, placeholder, §name§ (forms), §aria-label§, and a way to render custom items (render prop/slot).
- **Behaviour**: open/close state, **keyboard** (arrows, Home/End, type-ahead, Enter, Escape), **click outside**, focus return, selection and **active descendant**.
- **Accessibility**: correct roles (§combobox§/§listbox§/§option§), §aria-expanded§, §aria-activedescendant§, labels, announcements.
- **Rendering**: **portal** with positioning/collision handling; **virtualise** long lists.
- **Forms**: integrate with form libraries (a hidden native input or a controller).
- **Theming and tokens**; **tests** for keyboard and screen reader behaviour.

Realistically: **build on a primitive library** (Radix Select, React Aria) and wrap it with your design system, rather than writing the accessibility logic yourself.`),
          gq(G8, "react-scenario-state-not-updating", "My state does not update when I mutate an array or object. Why?", "React compares references; mutation keeps the same one.", "EASY", ["State", "Debugging"],
`React decides whether to re-render by comparing the **new state with the old by reference** (§Object.is§). If you **mutate** the existing array/object (§list.push(x)§, §user.name = "Ada"§) and then call the setter with **the same reference**, React sees "no change" and skips the update (or children memoised on that reference do not update).

Create **new** values:

§§§tsx
setList([...list, item]);                       setList(list.filter((x) => x.id !== id));
setList(list.map((x) => (x.id === id ? { ...x, done: true } : x)));
setUser({ ...user, name: "Ada" });
§§§

For deep nested updates use spread at each level, or **Immer** (§produce§ / §useImmer§). Remember §sort()§, §reverse()§ and §splice()§ **mutate**: copy first (§[...list].sort()§ or §toSorted()§).`),
          gq(G8, "react-tell-me-about-your-project", "Tell me about a React project you built", "A structured answer using the PrepHub admin and site.", "MEDIUM", ["Architecture", "React"],
`**A model answer (PrepHub):** "A data-driven interview-prep site. The front end is **Next.js with React 19 and TypeScript**.

- **Public pages** are **Server Components** that fetch published content; small **Client Components** (live search with a **debounce hook**, a Radix-based topics menu, a theme toggle using §useSyncExternalStore§) add interactivity.
- The **admin console** is client-side: **TanStack Query** for server state with **invalidation** after every save, **react-hook-form + Zod** for forms (server 422 errors mapped onto fields), a permission-driven menu from an **auth context**, **sortable tables** via a custom hook, and a **combobox tags input**.
- **Accessibility**: Radix primitives for selects and menus, native §dialog§ for modals, labelled inputs and focus styles.
- **Performance**: server rendering and caching, memoisation only where measured, §useInfiniteQuery§ with cursors for the audit log.
- Lessons learned: dropdowns inside a **native dialog** need a portal container inside it, and a Radix hidden input once **wiped form defaults** until I ignored its empty initial value.

I would add **component and end-to-end tests** next."`,
            ["What would you test first?", "What would you do differently?"]),
        ],
      },
    ],
  },
];

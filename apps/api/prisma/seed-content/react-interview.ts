import { iq, interviewSection } from "./interview.js";
import type { CategoryDef } from "./types.js";

/** React interview questions (rewritten, tested and verified; replaces the earlier short set). */
export const reactInterview: CategoryDef[] = [
  {
    slug: "react",
    name: "React",
    description: "",
    sections: [
      interviewSection("React interview questions with answers you can say out loud, plus the depth to back them up.", [
        iq("1. Rendering and components", "virtual-dom-reconciliation", "What is the virtual DOM and how does reconciliation work?", "A lightweight tree of the UI that React compares with the previous one to update only what changed.", "MEDIUM", ["Virtual DOM", "Reconciliation", "Rendering"],
`The virtual DOM is React's in-memory description of the UI as a tree of plain objects. On every update React builds a new tree, compares it with the previous one (reconciliation, using type and key rules), and applies only the minimal real DOM changes. It is not faster than the DOM by itself; it makes declarative UI cheap enough to re-run on every state change.`,
`**What it is**
- A **React element** is a plain object describing UI, for example §{ type: "button", props: { children: "Save" } }§. JSX compiles to calls that create these objects.
- A render produces a **tree** of elements. That tree is the "virtual DOM". Building it is cheap compared with touching the real DOM.

**Why it exists**
- You write UI as a function of state ("what should the screen look like now"). Without a diff you would rebuild the whole DOM on each change, which is slow and loses focus, scroll and input state.
- Reconciliation finds the smallest set of real DOM operations, so you do not hand-write them (the old jQuery style).

**How reconciliation works (the rules)**
1. **Different element type at the same position** (§<div>§ becomes §<span>§, or §<A />§ becomes §<B />§): React **destroys the old subtree** (state lost) and builds a new one.
2. **Same type:** React keeps the DOM node and component instance and **updates only changed props or attributes**, then recurses into the children.
3. **Lists:** children are matched by **key**. Without keys React matches by position, so reordering or inserting breaks state (see the keys question).
4. The diff is **O(n)** because of two heuristics: elements of different types produce different trees, and keys hint which children are stable.
- React 18 and 19 do this in two phases: **render** (calling your components, pure, can be paused or restarted in concurrent mode) and **commit** (applying DOM changes, then running layout effects and effects).

**Real-time example**
A dashboard table of 500 orders re-renders when one order's status changes. React re-runs the components, sees that 499 rows have the same type, keys and props, leaves their DOM alone, and patches one cell. If you wrapped rows in §React.memo§, it can even skip re-running those row components.

**Common misconceptions**
- "The virtual DOM is why React is fast": it is the cost of the declarative model, not a speedup. Svelte and Solid skip it and are often faster; React's value is the model plus concurrent features.
- "Re-render means DOM update": a re-render only runs your function; the DOM changes only if the output differs.
- "Using the index as a key is fine": it is fine only for static lists.

**Senior notes**
- **Fiber** is the implementation: a linked structure of work units that makes rendering interruptible, which is what enables transitions and Suspense.
- Changing a component's **identity** (defining a component inside another component) makes React see a new type every render and remount it: a classic performance and state-loss bug.

**One-line answer:** React diffs the new element tree against the old one by type and key and commits only the differences to the real DOM.`,
          ["Why does changing an element's type destroy its state?", "What is a React element vs a component vs an instance?", "Why is defining a component inside another component a bug?", "What are the render and commit phases?", "Is the virtual DOM the reason React is fast?"], ["keys-in-lists", "react-usestate-batching-functional-updates"]),
        iq("1. Rendering and components", "state-vs-props", "What is the difference between props and state? What is lifting state up?", "Props come in from the parent and are read-only; state belongs to the component and changes over time; shared state moves up to the nearest common parent.", "EASY", ["Props", "State", "Data flow"],
`Props are inputs a parent passes down to a child and the child must treat them as read-only, while state is memory owned by a component that triggers a re-render when it changes. When two components need the same data, you lift the state up to their nearest common parent and pass it down as props, with callbacks to change it.`,
`**Props**
- Arguments to a component: §<Price amount={19.99} currency="USD" />§. Read-only; a child never changes its own props. Data flows **one way, downwards**.
- They may be anything: values, objects, functions (callbacks) and JSX (§children§).

**State**
- Data a component **owns and changes** over time (§useState§, §useReducer§). Setting it schedules a re-render; the new value is available in the next render.
- Local to the component (and the subtree you pass it to).

**Side by side**
| | Props | State |
|---|---|---|
| Owned by | The parent | The component itself |
| Changeable by the receiver | No (read-only) | Yes, through the setter |
| Triggers re-render | When the parent re-renders with new values | When the setter is called |
| Typical content | Configuration, data, callbacks | Input text, open/closed, loading flags, form values |

**Lifting state up**
When two siblings must stay in sync (a filter box and a results list), neither can read the other's state. Move the state to the **closest common parent**, pass the value down as a prop, and pass a callback so children can request changes.
§§§tsx
function Products() {
  const [query, setQuery] = useState("");              // state lives in the parent
  return (
    <>
      <SearchBox value={query} onChange={setQuery} />   {/* child gets value + callback */}
      <ProductList filter={query} />                    {/* sibling reads the same value */}
    </>
  );
}
§§§

**Real-time example**
In an e-commerce page, the cart count in the header and the "Add to cart" button on a product card both depend on the cart. The cart state lives in a common ancestor (or a store such as Zustand or Context) and both read it.

**Rules of thumb**
- **Derive, do not duplicate:** if a value can be computed from props or state (for example a filtered list or a full name), compute it during render instead of storing it in another state; duplicated state drifts out of sync.
- Keep state **as low as possible**, and lift it only as far as needed. Lifting too high re-renders large trees; if lifting becomes painful, use Context or a state library.
- **Never mutate props or state**: create new objects and arrays.

**Common mistakes**
- Copying a prop into state (§useState(props.value)§) and then wondering why updates to the prop are ignored (the initial value is read once).
- Storing derived data in state.
- Passing setters through many layers (prop drilling) instead of composing with §children§ or using context.

**One-line answer:** props flow down and are read-only, state is owned and changes over time, and shared state lives in the nearest common parent.`,
          ["Why shouldn't you copy props into state?", "What is derived state, and why avoid storing it?", "When would you stop lifting state and use Context or a store?", "Can a child change its parent's state? How?", "What is prop drilling and how do you avoid it?"], ["context-vs-redux-zustand-react-query"]),
        iq("1. Rendering and components", "keys-in-lists", "Why do list items need a key, and why is the index a bad key?", "The key tells React which item is which between renders; unstable keys cause wrong state, extra work and bugs.", "MEDIUM", ["Keys", "Lists", "Reconciliation"],
`A key gives each list item a stable identity so React can match items between renders, preserving their state and moving DOM nodes instead of recreating them. The array index is a bad key whenever the list can be reordered, filtered or have items inserted or removed, because the index then points to a different item and React reuses the wrong component state.`,
`**What a key does**
- When React diffs a list, it uses the **key** to decide which old child corresponds to which new child. Same key and same type: reuse the component (and its state) and update props. New key: mount. Missing key: unmount.
- Keys only need to be **unique among siblings**, not globally.

**Why it matters**
- **Correct state:** each row's local state (an input's text, an open accordion, a checked box) follows the item, not the position.
- **Performance:** with stable keys React can move existing DOM nodes when you reorder; without them it may update or recreate many.
- **Without keys** React warns and falls back to positions.

**The index-as-key bug (reproducible)**
§§§tsx
function Rows({ items }: { items: { id: string; name: string }[] }) {
  return items.map((item, i) => (
    <li key={i}>              {/* BUG for dynamic lists: use item.id */}
      {item.name} <input />   {/* uncontrolled input with its own DOM state */}
    </li>
  ));
}
§§§
Type "draft" into the input of the first row, then delete the first item. With §key={i}§ the first key (0) still exists, so React keeps that row's input (with "draft") and just changes the label: the draft text now sits on the wrong item. With §key={item.id}§ the deleted row is unmounted and the typed text goes with it, as expected.

**What makes a good key**
- A **stable, unique id from your data** (database id, slug). Not §Math.random()§ or §crypto.randomUUID()§ **in render** (a new key every render remounts every row each time).
- Index is acceptable only for **static lists** that are never reordered, filtered or edited.

**A second use: resetting state**
Changing a component's key forces a remount, which resets all its state. §<Profile key={userId} />§ is the clean way to reset a form or chart when the selected user changes, instead of syncing with effects.

**Real-time example**
A todo list with checkboxes and inline edit fields. Users delete and reorder tasks. With ids as keys, each task keeps its own checkbox and edit state; with indices, the checked state jumps to the next task after a delete.

**Common mistakes**
- Putting the key on an inner element instead of the element returned from §map§ (the outermost element in the loop needs it).
- Generating keys in render.
- Using a non-unique key (duplicate keys produce warnings and unpredictable updates).
- Forgetting that keys are not passed as a prop (read the id from a separate prop if the child needs it).

**One-line answer:** keys are the identity of list items; use stable ids so state and DOM follow the item, and use index only for static lists.`,
          ["What happens if two siblings have the same key?", "How can you use a key to reset a component's state?", "Why is Math.random() a bad key?", "Is the key available inside the child as a prop?", "When is the index an acceptable key?"], ["virtual-dom-reconciliation", "state-vs-props"]),
        iq("2. Hooks", "react-rules-of-hooks", "What are the Rules of Hooks, and why do they exist?", "Call hooks only at the top level of components and custom hooks, so React can match each call to its stored state by order.", "EASY", ["Hooks", "Rules of Hooks"],
`Hooks must be called only at the top level of a function component or custom hook, never inside conditions, loops, nested functions or after an early return, and only from React functions. React stores each hook's state in a list and matches calls by their order on every render, so the order must be identical each time.`,
`**The two rules**
1. **Only call hooks at the top level.** No hooks inside §if§, loops, §try/catch§, event handlers, callbacks or after a conditional §return§.
2. **Only call hooks from React functions:** components or custom hooks (functions whose name starts with §use§), not plain functions.

**Why the order matters**
React keeps, per component instance, an ordered list of hook slots. Conceptually:
§§§text
render 1: useState (slot 0)  useEffect (slot 1)  useRef (slot 2)
render 2: must call the same hooks in the same order, so slot 0 is still the same state
§§§
If a hook is skipped on one render (for example inside an §if§), every later hook shifts by one slot and receives another hook's state: data gets mixed up or React throws "Rendered fewer hooks than expected".

**How to do it right**
§§§tsx
// WRONG: hook inside a condition
function Bad({ loggedIn }: { loggedIn: boolean }) {
  if (loggedIn) {
    const [name, setName] = useState("");   // order changes between renders
  }
}

// RIGHT: always call it, branch inside or below
function Good({ loggedIn }: { loggedIn: boolean }) {
  const [name, setName] = useState("");
  if (!loggedIn) return null;               // early return is fine AFTER all hooks
  return <input value={name} onChange={(e) => setName(e.target.value)} />;
}
§§§
- For a conditional effect, put the condition **inside** the effect. For conditional state, keep the state and ignore it.

**Enforcing it**
- §eslint-plugin-react-hooks§ (§rules-of-hooks§ and §exhaustive-deps§) catches violations; the React Compiler also relies on these rules to optimise safely.

**Real-time example**
A profile screen that only fetches data when a user is selected: the §useEffect§ is always called, and inside it §if (!userId) return;§ skips the fetch. Wrapping the effect in §if (userId)§ would break the order.

**Common mistakes**
- Calling a hook in a loop to build state for each item (extract a child component, one hook set per item).
- Calling hooks in a class component or a regular utility function.
- Putting hooks after an early return.
- Naming a custom hook without the §use§ prefix (lint cannot check it).

**One-line answer:** call hooks unconditionally at the top level in the same order every render, because React identifies state by call order.`,
          ["What error do you get if hooks run in a different order?", "How do you run an effect conditionally without breaking the rules?", "Can a custom hook call other hooks? Where can it be called?", "Why does the React Compiler depend on these rules?", "How do you keep state per item in a list without hooks in a loop?"], ["react-usestate-batching-functional-updates", "custom-hooks"]),
        iq("2. Hooks", "useeffect-cleanup", "Explain useEffect: the dependency array, cleanup and common mistakes", "Effects synchronise a component with something outside React; dependencies say when to re-run, and cleanup undoes the previous run.", "MEDIUM", ["useEffect", "Hooks", "Side effects"],
`useEffect runs after the component renders to synchronise it with something outside React (a subscription, timer, network request, DOM API); the dependency array lists the reactive values it uses, and React re-runs the effect when they change. The returned cleanup function runs before the next run and on unmount, so listeners and timers do not leak. Most effect bugs come from wrong dependencies, missing cleanup, or using an effect for work that does not need one.`,
`**What it is for**
Effects are for **synchronising with external systems**: subscribing to a WebSocket, starting a timer, attaching a DOM listener, calling a third-party widget. They are **not** for computing values from props or state (do that during render) or handling a click (use the event handler).

**The dependency array**
| Form | Runs |
|---|---|
| §useEffect(fn)§ | after **every** render |
| §useEffect(fn, [])§ | once after mount (and cleanup on unmount) |
| §useEffect(fn, [a, b])§ | after mount and whenever §a§ or §b§ changes (compared with §Object.is§) |
- The array must list **every reactive value** (props, state, values derived from them) that the effect reads. The lint rule §exhaustive-deps§ enforces this. Leaving values out creates **stale closures**: the effect keeps using old values.

**Cleanup**
§§§tsx
useEffect(() => {
  const id = setInterval(() => setSeconds((s) => s + 1), 1000);   // functional update: no stale count
  return () => clearInterval(id);                                  // cleanup runs before the next effect and on unmount
}, []);
§§§
- Cleanup runs **before the next run** of the effect (when dependencies change) and on **unmount**.
- In development, **Strict Mode** mounts, unmounts and remounts once to expose missing cleanup; effects must be **resilient to running twice**.

**Fetching data: avoid races**
§§§tsx
useEffect(() => {
  const controller = new AbortController();
  fetch("/api/users/" + id, { signal: controller.signal })
    .then((r) => r.json()).then(setUser)
    .catch((e) => { if (e.name !== "AbortError") setError(e); });
  return () => controller.abort();            // an older request cannot overwrite a newer one
}, [id]);
§§§
(For real apps prefer a data library such as TanStack Query, or framework data fetching, over hand-written fetch effects.)

**Real-time example**
A chat window subscribes to a room: the effect opens a WebSocket for §roomId§ and its cleanup closes it. Switching rooms runs cleanup (close old socket) and then the effect (open the new one). Without cleanup you would receive messages from every room you ever visited.

**Common mistakes**
- **Missing dependency** (stale values) or **object and function dependencies recreated every render** (infinite loop): memoise them, move them inside the effect, or move them out of the component.
- **Setting state in an effect that changes its own dependency** (loop).
- **No cleanup** for intervals, listeners and subscriptions.
- **async effect callback:** the callback itself cannot be §async§; define an async function inside it.
- **Using an effect to derive state** (compute during render) or to respond to events.
- Ignoring Strict Mode's double run, which exposes bugs rather than creating them.

**Senior notes**
- "You might not need an effect" (React docs): data transformation, resetting state on prop change (use a §key§) and event responses do not belong in effects.
- §useEffectEvent§ lets an effect read the latest props or state without re-subscribing when they change.

**One-line answer:** an effect synchronises with the outside world, its dependencies decide when it re-runs, and its cleanup undoes the previous run.`,
          ["Why does an effect run twice in development?", "What causes an infinite loop in useEffect?", "How do you prevent a race condition when fetching in an effect?", "When should you not use an effect?", "What is a stale closure and how does it appear here?"], ["react-usestate-batching-functional-updates", "react-lifecycle-to-hooks-uselayouteffect"]),
        iq("2. Hooks", "react-usestate-batching-functional-updates", "Is setState synchronous? Why use the functional update form?", "State updates are batched and applied on the next render; use the functional form when the new value depends on the previous one.", "MEDIUM", ["useState", "Batching", "State"],
`setState does not change the variable you just read; it schedules a re-render, and the new value appears in the next render (React batches updates from the same event). When the next state depends on the previous one, pass a function (setCount(c => c + 1)) so each update receives the latest value instead of the stale one from the current render.`,
`**State is a snapshot**
- Each render sees fixed values of props and state. Calling §setCount(count + 1)§ does not change §count§ in the running code; it **asks React to render again** with a new value.
§§§tsx
function Counter() {
  const [count, setCount] = useState(0);
  function handleClick() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    console.log(count);        // still 0 in this call
  }
  // after the click: count is 1 (all three updates used the same snapshot count = 0)
}
§§§

**The functional update form**
§§§tsx
setCount((c) => c + 1);
setCount((c) => c + 1);
setCount((c) => c + 1);        // after the click: count is 3
§§§
React queues the updater functions and runs them in order, each receiving the result of the previous one. (Verified with a small model: three §setCount(count + 1)§ calls from 0 give 1; three functional updates give 3.)

**Batching**
- Since **React 18** updates are **batched automatically**: inside event handlers, timeouts, promises and native handlers, several setters cause **one** re-render at the end. (React 17 batched only inside React event handlers.)
- To read the DOM right after a state change use §flushSync§ (rare), or §useLayoutEffect§.

**When to use which**
- Use the **plain value** when the new state does not depend on the old: §setName(e.target.value)§.
- Use the **function** when it depends on the previous state (counters, toggles, appending to a list), and inside **timers and async callbacks** where the captured value may be stale.
- Same idea for objects: §setUser((u) => ({ ...u, name }))§. **Never mutate** state; create a new object or array.

**Real-time example**
A "like" button that increments on click and also by a WebSocket event. Using §setLikes(likes + 1)§ inside the socket callback uses the value from the render where the callback was created and can overwrite newer clicks. §setLikes((n) => n + 1)§ always starts from the latest queued value.

**Common mistakes**
- Reading state right after setting it and expecting the new value.
- Mutating arrays or objects (§push§, §obj.x = 1§) and then setting the same reference: React sees no change and does not re-render.
- Using the value from a closure inside §setInterval§ (stale).
- Thinking §setState§ returns a promise or accepts a callback (it does not; use an effect for "after update" logic).

**One-line answer:** setState schedules a batched update and the new value shows in the next render; use the functional form whenever the next value depends on the previous.`,
          ["What is state as a snapshot?", "What changed in React 18 about batching?", "Why does setCount(count + 1) three times only add 1?", "Why does mutating an array in state not re-render?", "How do you run code after a state update has been applied?"], ["react-rules-of-hooks", "useeffect-cleanup"]),
        iq("2. Hooks", "memo-usememo-usecallback", "useMemo vs useCallback vs React.memo: when should you NOT use them?", "Three tools to skip work: memo skips re-rendering a component, useMemo caches a value, useCallback caches a function; use them only for measured problems.", "MEDIUM", ["useMemo", "useCallback", "React.memo", "Performance"],
`React.memo skips re-rendering a component when its props are shallowly equal, useMemo caches the result of an expensive calculation between renders, and useCallback caches a function reference so a memoised child sees a stable prop. They add cost and complexity, so I use them only when profiling shows an expensive render or calculation, and I do not use them by default.`,
`**What each one does**
| Tool | What it caches | Compared by |
|---|---|---|
| §React.memo(Component)§ | The **rendered output** of a component (skips re-render) | Shallow comparison of props (§Object.is§ per prop) |
| §useMemo(() => compute(), deps)§ | A **value** | Dependency array |
| §useCallback(fn, deps)§ | A **function reference** (same as §useMemo(() => fn, deps)§) | Dependency array |

**Why a function or object prop defeats memo**
Every render creates new function and object identities. A memoised child receiving §onSave={() => save(id)}§ sees a new prop each time and re-renders anyway. §useCallback§ keeps the reference stable.
§§§tsx
const Row = React.memo(function Row({ item, onSelect }: RowProps) { /* ... */ });

function Table({ items }: { items: Item[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const handleSelect = useCallback((id: string) => setSelected(id), []);   // stable reference
  const sorted = useMemo(() => [...items].sort(byPrice), [items]);         // only re-sorts when items changes
  return sorted.map((item) => <Row key={item.id} item={item} onSelect={handleSelect} />);
}
§§§

**When NOT to use them**
- **By default or "just in case":** each hook allocates memory and compares dependencies on every render; for cheap work this costs more than it saves.
- When the child **is not memoised** (§useCallback§ then does nothing useful).
- When props change **every render anyway** (new objects built inline), so the cache never hits.
- When the calculation is cheap (a small filter), or the component is already fast.
- To fix **correctness** problems: memoisation is a **performance hint**, not a guarantee; React may discard cached values, so code must still be correct without it.
- When an **architecture change** is better: move state down (so fewer components re-render), pass §children§ (elements created by the parent do not re-render), or split the component.

**How to decide**
1. Measure with the React DevTools **Profiler** (and the "Highlight updates" option). Find components that re-render often **and** are slow.
2. Try structural fixes first (state colocation, composition).
3. Then add §memo§ plus stable props, or §useMemo§ for a proven expensive calculation.

**React Compiler**
The React Compiler (React 19 era) memoises components and values **automatically** at build time, which makes most manual §useMemo§ and §useCallback§ unnecessary in code that follows the Rules of React. You still need them for edge cases and when you depend on a stable identity (for example an effect dependency).

**Real-time example**
A product grid with 2,000 cards and a search box. Typing re-rendered every card. Fix: keep the query state in the search component (state colocation), wrap §ProductCard§ in §memo§, pass stable callbacks, and use §useMemo§ for the filtered list. The Profiler showed the commit time for a keystroke falling sharply (always measure your own before and after).

**Common mistakes**
- Wrapping everything in §useMemo§ and §useCallback§.
- Missing or wrong dependencies (stale values).
- Memoising a child but passing a fresh object or function each time.
- Using §memo§ on a component that always receives new §children§.

**One-line answer:** memo skips re-renders, useMemo caches values, useCallback caches functions; use them for measured problems, not by default.`,
          ["Why does a memoised child still re-render when you pass an inline function?", "Is useMemo a guarantee that the value is cached?", "What would you try before reaching for memo?", "How does the React Compiler change this?", "How do you find which components re-render and why?"], ["react-lifecycle-to-hooks-uselayouteffect", "react-performance-optimisation"]),
        iq("2. Hooks", "react-useref", "What is useRef, and when do you use it?", "A mutable box that survives renders without causing re-renders; used for DOM nodes and values that should not trigger updates.", "MEDIUM", ["useRef", "Hooks", "DOM"],
`useRef returns a stable object with a mutable current property that React keeps between renders and that does not trigger a re-render when it changes. I use it to reach DOM nodes (focus, scroll, measure) and to hold values that must persist but should not affect what is rendered, such as timer ids, previous values or the latest callback.`,
`**What it is**
- §const ref = useRef(initial)§ gives the **same object** on every render, shaped §{ current: initial }§.
- Changing §ref.current§ does **not** re-render the component. State does.

**Two main uses**
1. **DOM access:** §<input ref={inputRef} />§, then §inputRef.current?.focus()§ in a handler or effect. Also scrolling, measuring (§getBoundingClientRect§), playing media, integrating non-React libraries.
2. **A mutable value that persists across renders** without affecting the UI:
§§§tsx
function Timer() {
  const [seconds, setSeconds] = useState(0);
  const idRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function start() { idRef.current = setInterval(() => setSeconds((s) => s + 1), 1000); }
  function stop() { if (idRef.current) clearInterval(idRef.current); }
  useEffect(() => stop, []);                        // clear on unmount
  return <><b>{seconds}</b> <button onClick={start}>Start</button> <button onClick={stop}>Stop</button></>;
}
§§§
Other examples: the previous value (§prev.current = value§ in an effect), a WebSocket instance, "has this effect run already", the latest callback to avoid stale closures.

**useRef vs useState vs a plain variable**
| | useRef | useState | Variable in the component |
|---|---|---|---|
| Survives re-renders | Yes | Yes | **No** (re-created each render) |
| Changing it re-renders | **No** | **Yes** | No |
| Use for | DOM nodes, timer ids, instance handles | Anything shown on screen | Local temporary values |

**Rules**
- **Do not read or write §ref.current§ during rendering** (except for initialisation); it makes rendering impure. Read and write it in **event handlers and effects**.
- A ref **callback** (§ref={(node) => ...}§) gives you the node when it mounts or unmounts (React 19 allows cleanup functions in callback refs).
- In **React 19** a function component receives §ref§ as a **normal prop**, so §forwardRef§ is no longer needed for new code.
- To expose a limited API of a child, use §useImperativeHandle§ (sparingly).

**Real-time example**
A chat input that focuses after sending a message and a list that scrolls to the bottom when messages arrive: both use refs (§inputRef.current.focus()§, §listEndRef.current.scrollIntoView()§) inside effects and handlers, and neither needs to re-render.

**Common mistakes**
- Using a ref for something displayed (the UI will not update).
- Mutating §ref.current§ during render.
- Expecting the ref to be set on the first render (it is §null§ until mount).
- Using refs to store values that should be state, then fighting stale UI.

**One-line answer:** useRef is a stable, mutable container that does not trigger renders, for DOM nodes and values you need to remember without displaying.`,
          ["Why doesn't changing ref.current re-render?", "When is a ref null?", "How do you keep the latest callback without stale closures?", "What changed with refs in React 19?", "useRef vs useState: how do you choose?"], ["memo-usememo-usecallback", "react-lifecycle-to-hooks-uselayouteffect"]),
        iq("2. Hooks", "custom-hooks", "What is a custom hook? Write useDebounce", "A function starting with use that reuses stateful logic between components by calling other hooks.", "MEDIUM", ["Custom hooks", "Hooks"],
`A custom hook is a function whose name starts with use and that calls other hooks, so you can reuse stateful logic (not UI) between components. Each component that calls it gets its own independent state. useDebounce, for example, wraps useState and useEffect to return a value that only updates after the input has stopped changing for a delay.`,
`**What and why**
- Extract repeated logic (fetching, form handling, subscriptions, debouncing, media queries, local storage) out of components into a function that can be tested and reused.
- A custom hook **shares logic, not state**: two components calling §useCounter()§ get two separate counters.
- The §use§ prefix is a convention that lets the linter apply the Rules of Hooks inside it.

**useDebounce**
§§§tsx
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);          // a new keystroke cancels the pending update
  }, [value, delay]);
  return debounced;
}

// usage: search only fires 300 ms after the user stops typing
function Search() {
  const [text, setText] = useState("");
  const query = useDebounce(text, 300);
  const { data } = useQuery({ queryKey: ["search", query], queryFn: () => searchApi(query), enabled: query.length > 1 });
  return <input value={text} onChange={(e) => setText(e.target.value)} />;
}
§§§
The timing logic is the same as a plain debounce function (tested: three calls in quick succession produced a single call with the last value), expressed with an effect and its cleanup.

**More examples worth knowing**
- §useLocalStorage(key, initial)§, §useMediaQuery(query)§, §useOnClickOutside(ref, handler)§, §useFetch§ (prefer TanStack Query), §useToggle§, §usePrevious§.

**Design guidelines**
- Return what the caller needs: a value, a tuple §[value, setValue]§ or an object (an object scales better).
- Keep it **single-purpose**; compose hooks from hooks.
- Make arguments **stable** or documented (an inline object dependency re-runs effects).
- **Clean up** subscriptions in effects.
- Name it for what it does and test it with §renderHook§ (React Testing Library).

**Real-time example**
In PrepHub the theme toggle and the search box share small hooks; in a larger app a §useAuth()§ hook hides token handling and exposes §{ user, login, logout }§ so screens stay clean.

**Custom hook vs alternatives**
| Need | Use |
|---|---|
| Reuse stateful logic | Custom hook |
| Reuse UI | A component |
| Wrap behaviour around a component | Composition or a HOC (rare today) |

**Common mistakes**
- Treating a hook as shared state (it is not).
- Calling hooks conditionally inside it.
- Forgetting cleanup or dependencies.
- Hiding too much (a hook that does fetching, caching and UI).

**One-line answer:** a custom hook packages reusable stateful logic by composing built-in hooks, and each caller gets its own state.`,
          ["Do two components using the same custom hook share state?", "Why must custom hook names start with use?", "How would you test a custom hook?", "How is useDebounce different from a debounced callback?", "What would you return from a hook: tuple or object?"], ["react-rules-of-hooks", "useeffect-cleanup"]),
        iq("2. Hooks", "react-lifecycle-to-hooks-uselayouteffect", "Map class lifecycle methods to hooks. useEffect vs useLayoutEffect?", "Mount, update and unmount map to effects with dependencies and cleanup; useLayoutEffect runs synchronously before paint.", "EASY", ["Lifecycle", "useEffect", "useLayoutEffect"],
`componentDidMount, componentDidUpdate and componentWillUnmount all map to useEffect: an effect with an empty array runs on mount and cleans up on unmount, and one with dependencies runs when they change. useLayoutEffect has the same signature but runs synchronously after the DOM is updated and before the browser paints, so I use it only when I must measure or adjust the layout before the user sees the frame.`,
`**Class lifecycle to hooks**
| Class | Hooks equivalent |
|---|---|
| §constructor§ / initial state | §useState(initial)§ (or lazy §useState(() => ...)§) |
| §componentDidMount§ | §useEffect(() => { ... }, [])§ |
| §componentDidUpdate§ (when X changes) | §useEffect(() => { ... }, [x])§ |
| §componentWillUnmount§ | The **cleanup function** returned from §useEffect§ |
| §shouldComponentUpdate§ | §React.memo§ (and §useMemo§) |
| §getDerivedStateFromProps§ | Compute during render, or reset state with a §key§ |
| §getSnapshotBeforeUpdate§ | §useLayoutEffect§ |
| §componentDidCatch§ / §getDerivedStateFromError§ | An **error boundary** (still a class, or §react-error-boundary§) |
Hooks are not a 1:1 port: an effect is about **synchronising with values**, not about "when" in the lifecycle. Think "what should stay in sync with these dependencies, and how do I clean it up", not "do this on mount".

**useEffect vs useLayoutEffect**
| | useEffect | useLayoutEffect |
|---|---|---|
| Runs | **After paint** (asynchronously, does not block the browser) | **Before paint**, synchronously after DOM mutations |
| Blocks painting | No | **Yes** (slow code causes jank) |
| Use for | Data fetching, subscriptions, logging, most things | Measuring the DOM (§getBoundingClientRect§), positioning tooltips, scroll restoration, avoiding visual flicker |
| On the server | Does not run | Does not run (and warns in older React; avoid it in SSR code paths or use a guard) |

§§§tsx
// Tooltip: measure before paint, then position, so the user never sees it jump
useLayoutEffect(() => {
  const rect = anchorRef.current!.getBoundingClientRect();
  setPosition({ top: rect.bottom, left: rect.left });
}, []);
§§§
With §useEffect§ the first frame would show the tooltip in the wrong place and then jump.

**Order of operations in a commit**
render (your components) -> DOM updated -> **layout effects** (and their cleanups run first) -> browser paints -> **effects**.

**Real-time example**
A dropdown that must appear above or below its button depending on available space: measure in §useLayoutEffect§ and set the position in the same frame. A page-view analytics call belongs in §useEffect§.

**Common mistakes**
- Using §useLayoutEffect§ for data fetching (blocks painting).
- Putting heavy work in layout effects.
- Using it in server-rendered code without guarding.
- Translating lifecycle methods literally (for example an empty dependency array that ignores values the effect uses).

**One-line answer:** mount, update and unmount are covered by useEffect with dependencies and cleanup; useLayoutEffect is the same but runs before paint, for layout measurement.`,
          ["Which lifecycle method does the cleanup function replace?", "When would useEffect cause a visible flicker?", "Why avoid useLayoutEffect for data fetching?", "How do you replace getDerivedStateFromProps?", "In what order do render, layout effects, paint and effects run?"], ["useeffect-cleanup", "react-useref"]),
        iq("2. Hooks", "react-hooks-used-in-real-projects-and-when", "Which React hooks do you use in real projects, and when do you use each?", "A short map from need to hook: state, side effects, derived values, refs, shared state, and the React 18 and 19 additions.", "EASY", ["Hooks", "React"],
`In real projects I use §useState§ and §useReducer§ for state, §useEffect§ for synchronising with outside systems, §useRef§ for values and DOM nodes that should not cause renders, §useMemo§ and §useCallback§ only for measured cost or stable identity, §useContext§ for low-change shared values, and my own custom hooks to share logic. In newer React I also use §useTransition§, §useDeferredValue§, and for forms §useActionState§ and §useOptimistic§.`,
`**From need to hook**
| I need to... | Hook | Real example |
|---|---|---|
| Keep a value that changes the UI | §useState§ | Open/close of a modal, input text |
| Many related updates, next state depends on the previous | §useReducer§ | Cart (add, remove, change quantity), multi-step form |
| Run something because the component is on screen | §useEffect§ | Subscribe to a socket, set the document title, fetch (when there is no query library) |
| Measure layout before paint | §useLayoutEffect§ | Position a tooltip |
| Keep something without re-rendering | §useRef§ | Focus an input, store a timer id, previous value |
| Skip a measured expensive calculation | §useMemo§ | Filter and sort 5,000 rows |
| Keep a function identity stable | §useCallback§ | Callback to a §memo§ child or an effect dependency |
| Read a value from far above | §useContext§ | Theme, current user, locale |
| Reuse stateful logic | custom hook | §useDebounce§, §useFetch§, §useTableSort§ |
| Keep typing responsive while a heavy list updates | §useTransition§, §useDeferredValue§ | Search over a large list |
| Forms with a server action | §useActionState§, §useFormStatus§ | Pending state and errors |
| Show the result before the server confirms | §useOptimistic§ | Like button |
| Unique ids for labels | §useId§ | Accessible form fields |

**What I say about each, in one line**
- §useEffect§ is for **synchronising with something outside React**, not for deriving data (calculate during render) and not for handling events (use the handler).
- §useMemo§ and §useCallback§ are **performance hints**, not guarantees; measure first.
- §useContext§ re-renders **all** readers when the value changes, so keep it for low-change data; use a store with selectors for hot state.
- Hooks follow the **Rules of Hooks** (top level, same order).

**Custom hooks I have written (be ready to explain one)**
§useDebounce§ (search box), §useFetch§ (data, loading, error, abort), §useLocalStorage§, §useTableSort§ (PrepHub's admin tables: wraps §useState§ and §useMemo§). A custom hook is a function that starts with §use§ and calls other hooks; each caller gets its **own** state.

**Common mistakes**
- Using §useEffect§ to compute derived state.
- Missing dependencies, or lying to the linter.
- §useMemo§ everywhere.
- Storing server data in §useState§ instead of a query library.
- Conditional hooks.

**One-line answer:** state with useState or useReducer, outside systems with useEffect, non-rendering values with useRef, memoisation only when measured, and custom hooks to share logic.`,
          ["Which hooks did you use in your last project and why?", "When would you not use useEffect?", "What is the difference between useMemo and useCallback?", "How do two components using the same custom hook share state?", "What do useTransition and useDeferredValue do?"], ["react-rules-of-hooks", "custom-hooks", "memo-usememo-usecallback", "react-18-19-new-features"]),
        iq("3. State and data", "context-vs-redux-zustand-react-query", "Context API vs Redux vs Zustand vs React Query: how do you choose?", "Context passes values down, Redux and Zustand manage client state in a store, React Query manages server state; pick by the kind of state.", "MEDIUM", ["State management", "Context", "Redux", "Zustand", "TanStack Query"],
`Context is a way to pass a value deep without prop drilling and is fine for rarely-changing data like theme or the current user; Redux Toolkit and Zustand are stores for shared client state with fine-grained subscriptions; React Query (TanStack Query) manages server state: fetching, caching, refetching and invalidation. I first separate server state from client state, because most apps need React Query for the first and only a little of the others.`,
`**Start by classifying the state**
| Kind of state | Examples | Best tool |
|---|---|---|
| **Server state** (data that lives on a server, can be stale) | Products, orders, the current user's profile | **TanStack Query** (or SWR, or framework data fetching) |
| **Local UI state** | Input text, open/closed | §useState§ / §useReducer§ in the component |
| **Shared client state** | Cart in the browser, multi-step wizard, filters used across pages | **Zustand**, Redux Toolkit, or Context |
| **Rarely-changing global values** | Theme, locale, auth user | **Context** |
| **URL state** | Search text, page, sort | The URL (§searchParams§) |

**Context**
- Not a state manager: it only **distributes a value**. Every consumer re-renders when the value changes, so frequently changing values (a counter updating every second) cause wide re-renders. Split contexts, memoise the value, or use a store.
- Great for: theme, i18n, a small auth object, dependency injection.

**Redux Toolkit**
- A single store, **reducers**, actions, middleware, DevTools time travel and strong conventions: predictable for **large teams and complex flows**. RTK Query adds server-state caching. More boilerplate than Zustand.

**Zustand**
- Tiny, hook-based store with **selectors** so components re-render only when the selected slice changes; no provider needed. Good default for shared client state.
§§§tsx
const useCart = create<CartState>((set) => ({
  items: [],
  add: (item) => set((s) => ({ items: [...s.items, item] })),
}));
const count = useCart((s) => s.items.length);   // re-renders only when the count changes
§§§

**TanStack Query**
- Handles **loading and error states, caching, deduplication, background refetch, retries, pagination and invalidation after a mutation**. It replaces most hand-written §useEffect§ fetching and most "global state" that was really cached server data. PrepHub's admin screens use it with query keys and invalidate after mutations.

**Real-time example**
An e-commerce app: the product list and order history come from the API (React Query, cached and invalidated after checkout); the cart contents and open drawer are shared client state (Zustand); the theme and locale are Context; the search text and page number live in the URL.

**How to answer "which one do you use?"**
"I use React Query for server data, local state where possible, Zustand for small shared client state, Context for theme and auth, and Redux Toolkit when the team or the domain needs strict, auditable state transitions."

**Common mistakes**
- Putting server data into Redux or Context and re-implementing caching by hand.
- Using Context for fast-changing state.
- One giant store for everything, including form input state.
- Duplicating server state in a store and in the query cache.

**One-line answer:** classify the state: server state in React Query, small shared client state in Zustand or Redux, rare global values in Context, UI state local, shareable state in the URL.`,
          ["Why does a Context value change re-render all consumers?", "When would you choose Redux Toolkit over Zustand?", "What problems does React Query solve that useEffect fetching does not?", "Where should filter and pagination state live?", "How do you invalidate data after a mutation?"], ["state-vs-props", "react-usereducer-cart"]),
        iq("3. State and data", "react-usereducer-cart", "When would you choose useReducer over useState? Show a cart reducer.", "useReducer centralises complex or related state transitions in a pure function of (state, action).", "MEDIUM", ["useReducer", "State", "Reducers"],
`I choose useReducer when state has several related fields or many ways to change, because all transitions live in one pure reducer function that takes the current state and an action and returns the next state, which makes updates predictable, testable and easy to log. useState is simpler for independent values; useReducer pays off for things like a shopping cart, a multi-step form or a request state machine.`,
`**useState vs useReducer**
| | useState | useReducer |
|---|---|---|
| Best for | Independent, simple values | Related fields, many update types, next state depends on previous |
| Logic location | Scattered in handlers | **One reducer function** |
| Testing | Test the component | **Test the reducer as a pure function** |
| Passing updates down | Many setters | A single §dispatch§ (stable identity) |

**A cart reducer (tested)**
§§§tsx
type Item = { id: number; price: number; qty: number };
type State = { items: Item[] };
type Action =
  | { type: "add"; item: Omit<Item, "qty"> }
  | { type: "remove"; id: number }
  | { type: "clear" };

function cartReducer(state: State, action: Action): State {
  switch (action.type) {
    case "add": {
      const found = state.items.find((i) => i.id === action.item.id);
      const items = found
        ? state.items.map((i) => (i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i))
        : [...state.items, { ...action.item, qty: 1 }];
      return { ...state, items };
    }
    case "remove": return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    case "clear": return { items: [] };
    default: throw new Error("Unknown action");
  }
}

const [cart, dispatch] = useReducer(cartReducer, { items: [] });
dispatch({ type: "add", item: { id: 1, price: 50 } });
const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
§§§
Running it: adding item 1 twice and item 2 once gives §[{id:1,qty:2},{id:2,qty:1}]§ with a total of **130** (50 x 2 + 30); removing item 1 leaves a total of **30**.

**Rules for reducers**
- **Pure:** no side effects, no API calls, no randomness, no mutation. Return a **new** state object; same input, same output.
- Action types are a **discriminated union** in TypeScript, so the compiler checks each case.
- Side effects (saving the cart to an API) happen in event handlers or effects, not in the reducer.

**Real-time example**
A checkout wizard with steps (address, shipping, payment, review) and validation errors per step. A reducer handles §next§, §back§, §setField§, §submitStart§, §submitSuccess§, §submitError§; the UI reads one state object. Impossible combinations (success and error at once) are avoided because transitions are defined in one place.

**Combining with context**
Provide §state§ and §dispatch§ through two contexts (or one for dispatch, which never changes) to share complex state without prop drilling. For larger apps a store (Zustand, Redux Toolkit) offers the same reducer idea with selectors.

**Common mistakes**
- Mutating state in the reducer (§state.items.push§).
- Performing an API call inside the reducer.
- Using §useReducer§ for one boolean.
- Forgetting a §default§ branch or exhaustiveness check.

**One-line answer:** useReducer keeps related state transitions in one pure function of state and action, which is easier to reason about and test than many setters.`,
          ["Why must a reducer be pure?", "Why is dispatch's identity stable and why does that matter?", "How do you type reducer actions in TypeScript?", "Where do side effects go when using a reducer?", "When is useState the better choice?"], ["react-usestate-batching-functional-updates", "context-vs-redux-zustand-react-query"]),
        iq("3. State and data", "controlled-vs-uncontrolled", "Controlled vs uncontrolled components: how do you handle forms in React?", "Controlled inputs get their value from React state; uncontrolled inputs keep it in the DOM and you read it when needed.", "MEDIUM", ["Forms", "Controlled components"],
`In a controlled component React state is the single source of truth: the input shows value and updates through onChange. In an uncontrolled component the DOM holds the value and you read it with a ref or FormData when needed. I use controlled inputs when the UI reacts to every change (validation, formatting, dependent fields) and uncontrolled inputs or a form library for large forms where per-keystroke re-renders are wasteful.`,
`**Controlled**
§§§tsx
const [email, setEmail] = useState("");
<input value={email} onChange={(e) => setEmail(e.target.value)} />
§§§
- Every keystroke updates state and re-renders. You can validate, format, disable a button or mirror the value elsewhere immediately.
- A component with a §value§ prop and no §onChange§ becomes read-only (React warns).
- Switching an input from uncontrolled to controlled (value goes from §undefined§ to a string) triggers a warning: always initialise state (§""§).

**Uncontrolled**
§§§tsx
const emailRef = useRef<HTMLInputElement>(null);
<input defaultValue="" ref={emailRef} />
const value = emailRef.current?.value;      // read on submit
§§§
- The DOM keeps the value; you set an initial value with §defaultValue§. Useful for file inputs (always uncontrolled) and simple forms.
- In **React 19** with **form Actions** you can pass a function to §<form action={fn}>§ and read §FormData§ without any state.

**Comparison**
| | Controlled | Uncontrolled |
|---|---|---|
| Source of truth | React state | The DOM |
| Re-renders per keystroke | Yes | No |
| Live validation, masking | Easy | Harder |
| Reset | §setState("")§ | §form.reset()§ or a key |
| Best for | Dependent or validated fields | Simple forms, file upload, performance-sensitive large forms |

**Production form handling**
- **React Hook Form** uses uncontrolled inputs with refs, so large forms re-render rarely; combine it with **Zod** (§zodResolver§) for schema validation and map server errors onto fields. PrepHub's forms use this stack.
- Validate on the **server too**: client validation is convenience, not security.
- Accessibility: associate §<label htmlFor>§, show errors with §aria-describedby§ and §aria-invalid§, and keep focus management sensible.

**Real-time example**
A signup form: the email field validates on blur, the password field shows strength as you type (controlled, because the UI depends on the value), and a large "profile" section with 30 optional fields uses React Hook Form so typing in one field does not re-render the other 29.

**Common mistakes**
- A controlled input without §onChange§, or a value that can be §undefined§.
- Storing every field in separate state in a big form (re-render storm).
- Mixing §defaultValue§ and §value§.
- Skipping server-side validation.

**One-line answer:** controlled means React state drives the input; uncontrolled means the DOM owns it; use a form library for large forms and always validate on the server.`,
          ["What happens if you set value without onChange?", "Why are file inputs uncontrolled?", "How do you reset a form?", "How does React Hook Form avoid re-renders?", "How do form Actions in React 19 change form handling?"], ["react-usestate-batching-functional-updates", "custom-hooks"]),
        iq("4. Performance and quality", "react-performance-optimisation", "How do you optimise the performance of a React application?", "Measure first, then reduce re-renders, work per render, bundle size and list size, and load data smartly.", "HARD", ["Performance", "Optimisation"],
`I measure first with the React DevTools Profiler and the browser's performance tools, then fix the biggest cost: avoid unnecessary re-renders (state colocation, composition, memo), reduce work per render (virtualise long lists, defer non-urgent updates), shrink the bundle (code splitting, lazy loading) and improve data loading (caching, prefetching, server rendering). I do not add memoisation by default.`,
`**Step 0: measure**
- **React DevTools Profiler:** record an interaction, see which components rendered, why, and how long.
- **Browser Performance panel and Lighthouse / Web Vitals:** LCP (loading), INP (interaction), CLS (layout shift).
- **Bundle analyser:** what is in the JavaScript you ship.
- Set a target ("typing in search must feel instant", "LCP under 2.5 s") before changing code.

**1. Reduce unnecessary re-renders**
- **Colocate state:** keep state in the lowest component that needs it, so typing in a search box does not re-render the whole page.
- **Composition:** pass expensive subtrees as §children§; elements created by a parent do not re-render when a child's state changes.
- **§React.memo§, §useMemo§, §useCallback§** for measured hot spots with stable props (the React Compiler can do much of this automatically).
- **Stable keys** and no inline component definitions.
- **Context:** split by update frequency or use a store with selectors.

**2. Reduce work per render**
- **Virtualise long lists** (§react-window§, TanStack Virtual): render only visible rows.
- **Defer non-urgent work:** §useTransition§ / §useDeferredValue§ keep typing responsive while a heavy list updates.
- **Paginate or infinite-scroll** instead of loading everything.
- Do expensive calculations once (§useMemo§) or on the server.

**3. Ship less JavaScript**
- **Code splitting:** §React.lazy§ with §<Suspense>§ for routes and heavy components (charts, editors); in Next.js use §next/dynamic§ and push logic to **Server Components**.
- Remove or replace heavy libraries (date and utility libraries), import only what you use, check for duplicate dependencies.
- Compress and cache assets (gzip or brotli, long-lived hashed filenames, CDN).

**4. Load data efficiently**
- **TanStack Query:** caching, deduplication, background refetch, prefetch on hover.
- Avoid **request waterfalls** (fetch in parallel), fetch only needed fields, paginate on the server.
- **SSR or static generation** for first paint (Next.js), streaming with Suspense.

**5. Images and assets**
- Right-sized, modern formats (WebP or AVIF), lazy loading, explicit width and height (no layout shift); in Next.js use §next/image§ and §next/font§.

**6. Avoid common traps**
- Expensive work in render, functions and objects created in render passed to memoised children, large state objects updated on every keystroke, effects that fetch in loops, unnecessary context updates.

**Real-time example**
A product listing page felt slow: typing in the filter re-rendered 3,000 cards. Profiler showed the whole page rendering. Fix: move the input state into its own component, virtualise the list, memoise the card with stable props, debounce the query, and lazy-load the chart widget. Bundle analysis also found a date library worth replacing.

**What to say about metrics**
Explain the before and after you measured (Profiler commit time, INP, bundle size). Do not quote numbers you did not measure.

**Common mistakes**
- Optimising by guess, or memoising everything.
- Fixing re-renders when the real cost is a large bundle or a slow API.
- Virtualising tiny lists, or forgetting accessibility when virtualising.

**One-line answer:** measure, then cut re-renders, per-render work, bundle size and data-loading cost, in that order of measured impact.`,
          ["How do you find which component is slow?", "When is virtualisation worth it?", "How does useTransition help typing performance?", "What is state colocation?", "How does the React Compiler change how you optimise?"], ["memo-usememo-usecallback", "react-useref"]),
        iq("4. Performance and quality", "error-boundaries", "What are error boundaries?", "Class components that catch rendering errors in their subtree and show a fallback instead of unmounting the whole app.", "MEDIUM", ["Error boundaries", "Error handling"],
`An error boundary is a component that catches errors thrown while rendering its children (and in lifecycle methods and constructors) and shows a fallback UI instead of letting the whole React tree unmount. It does not catch errors in event handlers, async code, server rendering or in the boundary itself, so those still need try/catch or other handling.`,
`**How they work**
- A boundary is a **class component** with §static getDerivedStateFromError(error)§ (switch to the fallback) and §componentDidCatch(error, info)§ (log it). There is no hook equivalent; use the §react-error-boundary§ library (§<ErrorBoundary fallback={...}>§, §resetKeys§, §useErrorBoundary§) or, in Next.js, §error.tsx§.
§§§tsx
class ErrorBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) { reportToSentry(error, info.componentStack); }
  render() { return this.state.hasError ? this.props.fallback : this.props.children; }
}

<ErrorBoundary fallback={<p>Something went wrong.</p>}>
  <Dashboard />
</ErrorBoundary>
§§§

**What they catch**
- Errors thrown **during rendering**, in lifecycle methods and constructors of the **components below** them.

**What they do not catch**
- **Event handlers** (use §try/catch§ and set error state).
- **Asynchronous code** (§setTimeout§, promises; handle with §.catch§ or an async handler that sets state).
- **Server-side rendering errors** and errors thrown **in the boundary itself**.
- Errors in effects are caught only when thrown during the commit phase by React; async effect errors are not.

**Where to place them**
- A **top-level** boundary (never show a white screen), plus **granular** ones around independent widgets so a failing chart does not take down the page.
- Provide a way to **retry** (reset the boundary, change its key, or reset when the route changes).

**In Next.js**
- §error.tsx§ is the segment boundary (must be a Client Component), §global-error.tsx§ covers the root layout, and its §retry()§ re-fetches and re-renders.

**Real-time example**
A dashboard has five widgets. Wrapping each in a boundary means that when the revenue widget throws because of unexpected API data, only that card shows "Could not load revenue, retry" while the rest keep working, and Sentry receives the error with the component stack.

**Common mistakes**
- Expecting boundaries to catch event handler and async errors.
- One boundary for the whole app only.
- Showing a fallback with no retry or no logging.
- Swallowing errors without reporting them.

**One-line answer:** error boundaries catch render-time errors in their subtree and show a fallback; handlers and async code need their own error handling.`,
          ["Why do error boundaries have to be class components?", "Which errors do boundaries not catch?", "How do you reset a boundary after an error?", "How does this map to error.tsx in Next.js?", "Where would you log the error?"], ["react-rules-of-hooks", "react-protected-routes-rbac"]),
        iq("4. Performance and quality", "react-testing-jest-rtl-types-of-tests", "How do you test React components with Jest and React Testing Library? What types of test cases have you written?", "Render the component, find things the way a user would, act with user-event, assert on what is visible, and mock only the network.", "MEDIUM", ["Testing", "Jest", "React Testing Library"],
`I test behaviour, not implementation: render the component with React Testing Library, find elements by role or label like a user would, interact with §user-event§, and assert on what is on the screen, mocking only the network boundary. I write unit tests for pure logic and hooks, component tests for the states of a screen (loading, error, empty, success, validation), a few integration tests that join several components, and leave the main journeys to end-to-end tests.`,
`**The types of tests I would name**
| Type | What it covers | Tool |
|---|---|---|
| Unit | Pure functions, reducers, validators, formatters | Jest or Vitest |
| Hook | A custom hook's states and updates | §renderHook§ from Testing Library |
| Component | One screen or widget: render, interact, assert | Jest or Vitest plus React Testing Library |
| Integration | Several components plus mocked API (form to list) | RTL with a mocked fetch or MSW |
| End to end | Login, checkout: the real browser and server | Playwright or Cypress |

**A component test (run and verified)**
§§§jsx
function TitleForm({ onSave }) {
  const [value, setValue] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(value); }}>
      <label>Title<input value={value} onChange={(e) => setValue(e.target.value)} /></label>
      <button disabled={!value}>Save</button>
    </form>
  );
}

test("enables Save after typing and submits the value", async () => {
  const onSave = vi.fn();
  render(<TitleForm onSave={onSave} />);
  const save = screen.getByRole("button", { name: "Save" });
  expect(save).toBeDisabled();
  await userEvent.type(screen.getByLabelText("Title"), "hello");
  expect(save).toBeEnabled();
  await userEvent.click(save);
  expect(onSave).toHaveBeenCalledWith("hello");
});
§§§

**A data-fetching test (mock the network, not your components)**
§§§jsx
vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(posts) })));
render(<Titles url="/posts" />);
expect(screen.getByText("Loading...")).toBeInTheDocument();
expect(await screen.findByText("alpha")).toBeInTheDocument();     // findBy waits, getBy does not
§§§
Also test the **failure path**: a 500 response must show the error (§findByRole("alert")§).

**Which test cases I write for one component**
1. **Initial render** (what the user sees first).
2. **User interaction** (type, click, submit, keyboard).
3. **States:** loading, success, empty, error.
4. **Validation** messages and disabled buttons.
5. **Accessibility through queries:** if §getByRole§ with a name cannot find it, a screen-reader user cannot either.
6. **Edge cases:** very long text, empty list, double click.
7. **Regression test** for every bug I fix.

**Query priority (Testing Library guidance)**
§getByRole§ (with name) first, then §getByLabelText§, §getByText§, and §getByTestId§ only as a last resort. Use §findBy§ for async appearance, §queryBy§ to assert that something is **not** there.

**Jest vs Vitest**
Same API (§describe§, §test§, §expect§, mocks). Jest is the long-standing default in Create React App and many enterprise projects; Vitest is faster and fits Vite projects. Say which one the project used and that the Testing Library code is identical.

**What I do not test**
Internal state, private functions, or "that §useState§ was called". Tests that break on a refactor but not on a real bug are a cost.

**Real-time example (PrepHub)**
The sortable admin tables use a §useTableSort§ hook. The tests worth writing for it are: clicking a header sorts ascending then descending, a second column resets the first, and equal values keep their order. That is behaviour a user sees, so the tests survive any refactor of the hook.

**Common mistakes**
- Querying by class name or test id first.
- Testing implementation details (state values, how many times a function ran).
- Forgetting §await§ on §userEvent§ or §findBy§, then asserting too early.
- Snapshot tests of big trees that nobody reads.
- Mocking your own child components until nothing real is tested.
- Not wrapping state updates (the library does this for you with §render§, §userEvent§ and §findBy§).

**One-line answer:** render, act like a user, assert on what is visible, mock only the network, and keep a pyramid of unit, component, integration and a few end-to-end tests.`,
          ["Why is getByRole preferred over getByTestId?", "What is the difference between getBy, queryBy and findBy?", "How do you test a custom hook?", "When would you use MSW instead of mocking fetch?", "Jest or Vitest: how do you choose?"], ["react-machine-coding-usefetch-custom-hook", "error-boundaries", "custom-hooks"]),
        iq("4. Performance and quality", "react-find-and-fix-unnecessary-re-renders", "How do you identify and fix unnecessary re-renders in React?", "Find them with the Profiler (and the highlight option), find why with the 'why did this render' info, then fix the cause: colocate state, split components, stabilise props, or memoise measured hot spots.", "HARD", ["Performance", "Re-renders", "Profiler", "memo"],
`I first measure with the React DevTools Profiler (record the interaction, look at which components rendered, how long they took, and the 'why did this render' reason). Then I fix the cause rather than adding memo everywhere: move state down to the component that needs it, split the slow part out, pass stable props, and use §React.memo§, §useMemo§ or §useCallback§ only where the Profiler shows a real cost.`,
`**What causes a re-render**
A component re-renders when (1) its **own state** changes, (2) its **parent re-renders** (even with the same props), (3) a **context** it reads changes, or (4) a hook it uses (store selector, query) reports a change. A re-render is not a DOM update; it is React calling the function again and comparing. It is only a problem when the render is expensive or happens very often.

**Step 1: find them**
- **React DevTools Profiler:** record, click, stop. Each commit shows the components that rendered and the time; "Why did this render?" names the cause (props changed, hooks changed, parent rendered).
- **Highlight updates when components render** (DevTools settings): boxes flash around components as they render.
- **A temporary counter or §console.count§** in the component, or the §why-did-you-render§ library in development.
- **Browser Performance tab** when the time is outside React.

**Step 2: what I measured (run in a test)**
A parent with a counter button and three children. After two clicks:
| Child | Renders | Why |
|---|---|---|
| Plain component | 3 (1 + 2) | Re-renders every time the parent renders |
| §memo§ child with an **inline** function prop | 3 | New function each render, so memo sees changed props |
| §memo§ child with a **stable** (§useCallback§) prop | 1 | Props unchanged, render skipped |

**Step 3: fix the cause, in this order**
1. **Move state down (colocate):** a search box's state belongs in the search box, not in the page that renders 2,000 cards.
2. **Split the component:** put the frequently changing part in a small child; pass the slow part as §children§ (children created by the parent are not re-created when the child's state changes).
3. **Stable props:** §useCallback§ for functions and §useMemo§ for objects and arrays that go to memoised children or effect dependencies.
4. **§React.memo§** on a child that is **measured** as expensive and receives stable props.
5. **Context:** split big contexts, or put frequently changing values in a store with selectors (Zustand, Redux) so only readers of that slice render.
6. **Lists:** stable keys, virtualise long lists (§react-window§).
7. **Defer:** §useDeferredValue§ or §useTransition§ for non-urgent updates.
8. **React Compiler** (React 19 era) can add much of this memoisation automatically for code that follows the rules.

**Bad habits to avoid**
- §memo§ on everything (it costs comparisons and hides bugs).
- §useMemo§ for cheap values.
- An effect that sets state from props (an extra render); derive during render instead.

**Real-time example (PrepHub)**
The reading page keeps the section side panel in the **layout**, so it stays mounted while a visitor moves between entries (no flash, scroll kept), and only a small client component reacts to the current segment to highlight the link. That is "colocate and split" applied by structure rather than by §memo§ (I did not profile the render counts).

**Common mistakes**
- Optimising before measuring.
- Wrapping a child in §memo§ and then passing a new inline object or function.
- Using the index as a key, which re-creates rows.
- Blaming React for work that is actually in the network or the layout.

**One-line answer:** profile, read the "why", then colocate state, split components and stabilise props, and memoise only what is measured.`,
          ["Does a re-render mean the DOM was updated?", "Why does memo not help when I pass an inline function?", "How does the children prop avoid re-renders?", "How does a context value change cause re-renders, and how do you limit it?", "What does the React Compiler change?"], ["react-performance-optimisation", "memo-usememo-usecallback", "context-vs-redux-zustand-react-query"]),
        iq("5. Routing, auth and framework", "react-18-19-new-features", "What is new in React 18, and what changed in React 19?", "React 18 added concurrent rendering features and automatic batching; React 19 added Actions, use, ref as a prop and better metadata and form support.", "MEDIUM", ["React 18", "React 19", "Concurrent"],
`React 18 introduced concurrent rendering (transitions, Suspense on the server, streaming), automatic batching, useId and a new createRoot API. React 19 builds on it with Actions (async functions in forms and transitions), useActionState, useOptimistic, the use API, ref as a regular prop, document metadata and stable Server Components. The project I work in runs React 19.`,
`**React 18 (2022)**
- **§createRoot§** replaces §ReactDOM.render§ and turns on the new features.
- **Automatic batching:** state updates are batched everywhere (timeouts, promises, native events), not only in React event handlers.
- **Transitions:** §useTransition§ and §startTransition§ mark updates as non-urgent so typing stays responsive; §useDeferredValue§ defers a value.
- **Suspense on the server:** streaming SSR (§renderToPipeableStream§) and selective hydration.
- **§useId§** for stable ids across server and client; **§useSyncExternalStore§** for external stores; **§useInsertionEffect§** for CSS-in-JS.
- **Strict Mode** double-invokes effects on mount in development to find missing cleanup.

**React 19 (December 2024)**
- **Actions:** async functions used in transitions; with §<form action={fn}>§ React manages pending state, errors and form reset.
- **§useActionState§** (state and pending for an action), **§useFormStatus§** (pending state of the parent form), **§useOptimistic§** (show the expected result immediately and roll back on failure).
- **§use(promise | context)§:** read a promise (with Suspense) or context conditionally, even after an early return.
- **§ref§ as a prop:** function components receive §ref§ directly, §forwardRef§ is no longer needed; callback refs can return cleanup functions.
- **Context as a provider:** §<Context value={...}>§ replaces §<Context.Provider>§.
- **Document metadata:** §<title>§, §<meta>§ and §<link>§ can be rendered in components and are hoisted to the head.
- **Resource preloading APIs** (§preload§, §preinit§) and better stylesheet handling.
- **Server Components and Server Functions** are stable (frameworks such as Next.js use them).
- Better **error reporting** (hydration mismatch diffs, §onCaughtError§ and §onUncaughtError§), and support for **custom elements**.
- **React Compiler** (a separate build tool) automatically memoises.

**How to answer in an interview**
Group by theme: *concurrency* (transitions, batching, streaming), *forms and mutations* (Actions, optimistic UI), *developer experience* (ref as prop, metadata, error reports) and *server* (Server Components). Mention what you have actually used.

**Real-time example**
A "like" button: with §useOptimistic§ the count increases immediately, the Server Action runs inside a transition, and if it fails React rolls the count back, with no manual loading and error state.
§§§tsx
const [likes, addOptimistic] = useOptimistic(post.likes, (n: number, d: number) => n + d);
async function like() { addOptimistic(1); await likeAction(post.id); }
§§§

**Migration notes**
- Move to §createRoot§, fix Strict Mode double-effect bugs, replace deprecated APIs (§ReactDOM.render§, string refs, legacy context), and remove §forwardRef§ gradually.

**Common mistakes**
- Thinking concurrent rendering means multithreading (it is interruptible rendering).
- Using transitions for everything.
- Treating React 19 Actions as only for forms (they work in any transition).

**One-line answer:** React 18 made rendering concurrent and batched; React 19 added Actions, optimistic UI, use, ref as a prop and metadata.`,
          ["What is automatic batching?", "What does useTransition do and when would you use it?", "What problem does useOptimistic solve?", "What is the use API?", "What changed about refs in React 19?"], ["react-usestate-batching-functional-updates", "react-performance-optimisation"]),
        iq("5. Routing, auth and framework", "react-protected-routes-rbac", "How do you implement protected routes with role-based access in React?", "A guard component checks the session and role before rendering the route, redirecting otherwise; the API still enforces access.", "MEDIUM", ["Routing", "Authentication", "RBAC"],
`I wrap protected routes in a guard component that reads the authenticated user from context or a store, shows a loading state while the session is being resolved, redirects to the login page (remembering where the user was going) if there is no session, and checks the user's permissions before rendering. This is only a user-experience layer: the API must enforce authorization on every request, because the client can be modified.`,
`**The pieces**
1. **Auth state:** a provider or store (§user§, §status§: loading, authenticated, anonymous) filled by calling §/me§ with the httpOnly session cookie.
2. **A guard component:** decides what to render.
3. **Routes wrapped by the guard**, with a post-login redirect.
4. **Permissions, not role names:** check §user.permissions.includes("content.edit")§ so roles can change without code changes.

**React Router example**
§§§tsx
function RequireAuth({ permission, children }: { permission?: string; children: React.ReactNode }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <PageSpinner />;                       // do not flash the login page
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (permission && !user.permissions.includes(permission)) return <Forbidden />;   // 403 screen
  return <>{children}</>;
}

<Route path="/admin/users" element={<RequireAuth permission="users.manage"><UsersPage /></RequireAuth>} />
§§§
After login, send the user back: §navigate(location.state?.from ?? "/")§ (validate that a redirect target from the URL is a same-site path to avoid open redirects).

**Important details**
- **Loading state:** the session is not known on first render. Without a loading state the guard redirects logged-in users to login on every refresh.
- **Token storage:** prefer **httpOnly, Secure, SameSite cookies** set by the server; JavaScript should not read tokens.
- **Hide navigation items** the user cannot use, but never rely on hiding.
- **Authorization lives on the server:** every API endpoint checks the caller and the permission; the guard only improves UX. Anyone can open DevTools and change client code.
- Handle **expired sessions**: when the API returns 401 the app refreshes the token once or redirects to login (see the token-refresh question).
- **Lazy-load** admin routes so non-admin users do not download admin code.

**In Next.js**
- A **proxy** (formerly middleware) can redirect when the session cookie is missing, but verification belongs in the data layer or the API; Server Components and Server Actions must re-check. PrepHub does this: the proxy only checks that the access cookie exists, the API refuses every unauthorised call, and permissions (not role names) are checked.

**Real-time example**
An admin portal with Viewer, Editor and Admin roles. The guard shows the "Users" page only with §users.manage§; Editors who type the URL see a 403 page, and even if they bypass the guard in DevTools the API returns 403 for the user list.

**Common mistakes**
- Treating client-side checks as security.
- No loading state (login flash).
- Checking role names scattered around the UI instead of permissions in one place.
- Storing JWTs in §localStorage§.
- Open redirects through an unvalidated §?next=§.

**One-line answer:** a guard component handles loading, login redirect and permission checks for the UX, while the API enforces the real authorization.`,
          ["Why can't client-side route guards be your security?", "Why do you need a loading state in the guard?", "Why check permissions instead of role names?", "How do you return the user to the page they wanted after login?", "How does this change in Next.js?"], ["react-axios-interceptor-token-refresh", "error-boundaries"]),
        iq("5. Routing, auth and framework", "react-axios-interceptor-token-refresh", "How do you handle an expired access token in React (axios interceptor)?", "On a 401, refresh the token once (shared by all failed requests), then retry the original request; log out if the refresh fails.", "HARD", ["Authentication", "axios", "Interceptors", "JWT"],
`A response interceptor catches a 401, calls the refresh endpoint once, and retries the original request with the new token; requests that fail while a refresh is in flight wait for the same refresh instead of starting their own. If the refresh itself fails, the app clears the session and redirects to login. With httpOnly cookies the browser sends the tokens automatically and the refresh is just a cookie-backed POST.`,
`**Why it is tricky**
Several requests usually fail at the same time when a token expires. If each one calls the refresh endpoint, you create a **refresh storm**, and with **refresh token rotation** the second refresh uses an already-rotated token, which the server treats as **token theft** and revokes the session. So refresh must be **single-flight**.

**The pattern**
§§§ts
import axios from "axios";

const api = axios.create({ baseURL: "/api", withCredentials: true });   // httpOnly cookies are sent automatically
let refreshPromise: Promise<void> | null = null;

function refreshSession() {
  refreshPromise ??= axios.post("/api/auth/refresh", null, { withCredentials: true })
    .then(() => undefined)
    .finally(() => { refreshPromise = null; });
  return refreshPromise;                      // everyone awaits the same promise
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthCall = original.url?.includes("/auth/");
    if (error.response?.status === 401 && !original._retried && !isAuthCall) {
      original._retried = true;               // retry only once per request
      try {
        await refreshSession();
        return api(original);                 // replay the original request
      } catch {
        window.location.assign("/login");     // refresh failed: the session is over
      }
    }
    return Promise.reject(error);
  },
);
§§§

**Tested logic:** in a simulation, five parallel requests failed with 401 at once; they all awaited one shared refresh promise, the refresh endpoint was called **once**, and all five were retried successfully.

**With tokens in memory (not recommended for the refresh token)**
If the access token is held in memory and sent in an §Authorization§ header, the request interceptor adds it and the response interceptor replaces it after the refresh. The refresh token should stay in an **httpOnly cookie**, never in §localStorage§.

**Design points**
- **Single-flight** refresh (above) and **retry once**; do not retry the refresh call itself (an infinite loop otherwise).
- **Proactive refresh:** optionally refresh shortly before expiry using the expiry time, which avoids a failed request.
- **Logout everywhere:** clear caches (TanStack Query §queryClient.clear()§) and redirect.
- **Cross-tab:** use a §BroadcastChannel§ or storage event to share logout.
- **SSR frameworks:** in Next.js, server code reads cookies directly; the browser client only needs the pattern above.
- **fetch** works the same: wrap §fetch§ in a function that retries once after the shared refresh.

**Real-time example**
A dashboard fires six API calls on load; the access token (15 minutes) expired while the tab was idle. All six get 401, one refresh happens, all six succeed, and the user sees no error. PrepHub's client works this way: refresh is shared and a reused refresh token is treated as theft.

**Common mistakes**
- Every failed request calls refresh.
- Retrying forever.
- Refreshing on the refresh endpoint's own 401.
- Storing the refresh token in §localStorage§.
- Not handling the case where refresh fails (stuck spinner).

**One-line answer:** intercept the 401, run one shared refresh, retry the original request once, and log out if the refresh fails.`,
          ["Why must the refresh be single-flight?", "Why is retrying the refresh request itself dangerous?", "Where should the refresh token live?", "How do you log out all tabs?", "How would you do this with fetch instead of axios?"], ["react-protected-routes-rbac", "react-usestate-batching-functional-updates"]),
      ]),
    ],
  },
];

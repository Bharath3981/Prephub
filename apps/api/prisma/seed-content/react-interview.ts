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
        iq("1. Rendering and components", "react-fiber-architecture", "What is React Fiber? How does it make rendering interruptible?", "Fiber is React's internal work structure since React 16: every component and DOM node is a fiber (a unit of work) linked by child, sibling and return pointers, so React can pause, resume, prioritise and discard rendering work.", "HARD", ["Fiber", "Reconciliation", "Concurrent rendering", "Internals", "Rendering"],
`Fiber is React's reimplementation of its core algorithm (React 16), where every component and DOM node is a plain JavaScript object, a fiber, linked to its first child, next sibling and parent. Because React walks that linked structure with a loop instead of the call stack, it can pause rendering, resume it, give urgent updates priority and throw unfinished work away, which is what makes transitions and Suspense possible.`,
`**The problem Fiber solved**
Before React 16 the "stack reconciler" rendered recursively on the JavaScript call stack. Once an update started it ran to the end in one go, so a big tree could block the main thread for tens of milliseconds: dropped frames, laggy typing. A recursive call stack cannot be paused halfway. Fiber replaces the recursion with a **loop over a linked structure**, so the work can be cut into small units.

**What a fiber is**
A fiber is a JavaScript object that stands for one unit of work: one per component, DOM element, fragment or context provider. Think of it as a **virtual stack frame that React keeps in memory** and can run whenever it chooses. The fields below were read from a real fiber in a React 19.3.0 development build (see "See it in your browser"); the names are internal and can change between versions.

| Field | Meaning |
|---|---|
| §type§, §key§ | Copied from the element; the inputs to the reconciliation decision (same type and key: reuse, otherwise rebuild) |
| §stateNode§ | The real DOM node for a host fiber (§button§, §div§), or the class instance |
| §child§, §sibling§, §return§ | First child, next sibling, and the parent to go back to |
| §pendingProps§, §memoizedProps§ | Props at the start and at the end of the work; if they are equal React can reuse the previous output |
| §memoizedState§ | The linked list of hooks (function components) or the state |
| §lanes§, §childLanes§ | The priority of pending updates on this fiber and below it |
| §flags§, §subtreeFlags§ | Side effects to apply at commit (place, update, delete...) on this fiber and below it |
| §alternate§ | The other fiber of the pair (current and work-in-progress) |

**Why child, sibling and return**
A node with many children would need an array, and walking arrays needs recursion or an explicit stack. With three pointers React can walk the whole tree in a flat loop: go to §child§ if there is one, otherwise to §sibling§, otherwise climb with §return§ and try the parent's sibling. The loop can stop after any fiber and later continue from exactly where it stopped.

**Two trees: current and work-in-progress**
React keeps two fiber trees, linked through §alternate§. The **current** tree is what is on screen. During an update React builds a **work-in-progress** tree by cloning or reusing the current fibers and applying the new props and state. When the commit finishes, the pointer swaps: the work-in-progress tree becomes the current one, and the old one is reused for the next update. This is double buffering, and it is why React can abandon a half-built tree without anyone seeing it.

**The work loop (simplified)**
§§§js
// Not the real source: the idea of the loop
function workLoop(shouldYield) {
  while (nextUnitOfWork !== null && !shouldYield()) {
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);   // one fiber
  }
  // out of time? yield to the browser and continue later from nextUnitOfWork
}
§§§
For each fiber React does two things: **begin work** going down (call the component, reconcile its children, create or reuse child fibers) and **complete work** coming back up (create the DOM node for a host fiber, collect the flags). In a time-sliced (concurrent) render React asks after every fiber whether its time slice is over; the scheduler's default slice is about **5 ms** (read from the installed §scheduler§ package), then it yields to the browser so input and painting can happen.

**Render phase and commit phase**
| Phase | What happens | Can be interrupted? |
|---|---|---|
| Render | Components run, the work-in-progress tree is built, the changes are worked out; the real DOM is untouched | Yes, for concurrent renders: it can pause, restart or be discarded |
| Commit | The flagged changes are applied to the DOM, layout effects run, passive effects are scheduled | No, it runs synchronously in one go |

This is why [react.dev](https://react.dev/learn/render-and-commit) insists that **rendering must be pure**: React may call a component more than once, or throw its result away. A side effect during render would run at the wrong time or twice.

**Priorities (lanes)**
Every update carries a priority (a lane). A click or key press is urgent. An update wrapped in §startTransition§ (or the value behind §useDeferredValue§) is not. If an urgent update arrives while a transition render is in progress, React drops the unfinished work-in-progress tree, renders the urgent update first, then restarts the transition. Only transition-priority renders are time-sliced; urgent updates still render in one go.

**See it in your browser (run on this site, React 19.3.0)**
§§§js
const el = document.querySelector("button");
const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
const fiber = el[key];                       // the fiber for this DOM node

fiber.type;                                  // "button"
fiber.stateNode === el;                      // true: a host fiber points to its DOM node
fiber.return;                                // the parent fiber (a component, then providers, ...)
fiber.alternate.alternate === fiber;         // true: the two trees point at each other
fiber.child;                                 // null here: a button whose only child is text has no child fiber
§§§
What it showed: the fiber's keys include §child§, §sibling§, §return§, §alternate§, §memoizedProps§, §memoizedState§, §lanes§ and §flags§; the §return§ chain climbs through the component fibers up to the providers at the root; and text-only children do not get their own fiber, React sets the text on the DOM node directly. This is internal and undocumented, so use it to learn, never in application code.

**Fiber and the virtual DOM**
They are not two competing ideas. A **React element** is the cheap, short-lived description your component returns (§{ type, props }§). A **fiber** is the longer-lived working node React creates from elements; it holds state, hooks, the DOM node and the scheduling information. The "virtual DOM" in a modern React is, in practice, the fiber tree plus the elements that feed it.

**Real-time example**
A search page filters 10,000 rows as you type. Typing is urgent, but the filtered list is wrapped in §startTransition§. React renders the list in 5 ms slices, and when you press the next key it abandons the half-built list, keeps the input responsive, and starts the list again for the new text. Without Fiber's interruptible loop the input would freeze until the whole list was done.

**Common mistakes**
- "Fiber made React faster." It made React **schedulable**; the same work is done, but it can be split, prioritised and abandoned.
- Putting side effects in the render body because "it only runs once". With concurrent features and Strict Mode it can run more than once.
- Mixing up the fiber tree and the DOM tree: fibers also exist for components, fragments and providers, which have no DOM node.
- Assuming every update is interruptible. Only transition-priority renders are time-sliced, and the commit phase never is.
- Using §__reactFiber$...§ in application code: it is private and changes between versions.

**One-line answer:** Fiber is React's linked work structure and loop, which lets it pause, resume, prioritise and discard rendering work, with a current tree on screen and a work-in-progress tree being built.`,
          ["Why is the render phase interruptible but the commit phase not?", "What are lanes and how does React use them?", "What is the difference between a React element and a fiber?", "Why must components be pure?", "How do useTransition and useDeferredValue rely on Fiber?"], ["virtual-dom-reconciliation", "suspense-and-concurrent-rendering-in-react", "react-find-and-fix-unnecessary-re-renders", "react-18-19-new-features", "keys-in-lists"]),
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
        iq("1. Rendering and components", "react-what-is-react-and-its-key-features", "What is React.js, and what are its key features?", "A JavaScript library for building user interfaces from components, with declarative rendering, a virtual DOM, one-way data flow and hooks.", "EASY", ["React", "Fundamentals"],
`React is a JavaScript library (not a full framework) for building user interfaces out of small reusable components: you describe what the UI should look like for the current state, and React works out how to update the DOM. Its key features are components, JSX, declarative rendering with a virtual DOM and reconciliation, one-way data flow, and hooks for state and side effects.`,
`**What it is**
React is a **library for the view layer**. It does not include routing, data fetching or a build system; you add those (React Router or a framework such as Next.js, TanStack Query, Vite). That is why people say "library, not framework".

**Key features**
| Feature | What it means | Why it matters |
|---|---|---|
| **Components** | The UI is split into small functions that return UI | Reuse, testing, one place per piece of UI |
| **JSX** | HTML-like syntax inside JavaScript | Markup and logic that belong together live together |
| **Declarative** | You describe the UI for a state, not the DOM steps | Fewer bugs than manually updating the DOM |
| **Virtual DOM and reconciliation** | React compares the new tree with the old and applies the minimal DOM changes | Updates are predictable and fast enough |
| **One-way data flow** | Data goes down through props; events go up through callbacks | Easy to trace where a value came from |
| **Hooks** | State and effects in function components (React 16.8) | Reusable logic without classes |
| **Ecosystem and portability** | React Native for mobile, React Server Components through frameworks | One mental model across targets |
| **Concurrent features (18+)** | Transitions, Suspense, automatic batching | Responsive UI under heavy updates |

**A tiny example**
§§§jsx
function Counter() {
  const [count, setCount] = useState(0);              // state
  return <button onClick={() => setCount(count + 1)}>Clicked {count}</button>;
}
§§§
You never touch the DOM: changing state re-renders the component and React updates only the text.

**How to say it in an interview**
"React gives me a component model and a declarative way to describe the UI. State changes cause a re-render, React diffs the result against the previous tree, and only the necessary DOM changes happen. Everything else (routing, data, state) I choose per project."

**Real-time example (PrepHub)**
The admin console is React components plus TanStack Query for server data and react-hook-form for forms; the public site uses the same components as Server Components, rendered on the server.

**Common mistakes**
- Calling React a framework, or saying the virtual DOM is always faster than the real DOM (it is a way to make updates predictable, not magic).
- Mutating state directly instead of setting a new value.
- Confusing props (inputs from the parent) with state (owned by the component).

**One-line answer:** a component-based, declarative UI library where state changes re-render components and React updates only what changed.`,
          ["Why is React called a library and not a framework?", "What does declarative mean in React?", "What is one-way data flow?", "What problem did hooks solve?", "How is React different from Angular or Vue?"], ["virtual-dom-reconciliation", "state-vs-props", "react-rules-of-hooks"]),
        iq("1. Rendering and components", "jsx-what-it-is-and-how-it-compiles", "What is JSX, and how does it work?", "JSX is syntax that a compiler turns into plain function calls that create React elements; it is JavaScript, not HTML.", "EASY", ["JSX", "React", "Fundamentals"],
`JSX is an HTML-like syntax extension for JavaScript that a compiler (Babel, esbuild, SWC) turns into ordinary function calls which return plain objects called React elements. Browsers never see JSX; it exists so markup and logic can live in one component.`,
`**What the compiler produces (run with esbuild)**
Source:
§§§jsx
<Button kind="primary">Save {count}</Button>
§§§
Classic transform (older projects, needs §React§ in scope):
§§§js
React.createElement(Button, { kind: "primary" }, "Save ", count);
§§§
Automatic runtime (React 17+, the default now; no need to import React):
§§§js
import { jsxs } from "react/jsx-runtime";
jsxs(Button, { kind: "primary", children: ["Save ", count] });
§§§
Both return an **element**: a plain object that describes what to render (§type§, §props§). React reads it, and the reconciler decides what to do to the DOM.

**Rules that follow from this**
- It is an **expression**, so you can assign it, return it, or put it in a ternary.
- A component returns **one root** (wrap in a fragment §<>...</>§ when you need siblings).
- Attributes are JavaScript names: §className§, §htmlFor§, §onClick§ (camelCase).
- **§{ }§ holds any JavaScript expression**, not statements: use §condition ? a : b§ or §&&§ rather than §if§.
- Components start with a capital letter (§<Button />§ is a component, §<button />§ is the DOM tag).
- Every tag must close (§<img />§).
- Lists need a stable §key§.
- Values are **escaped** by default, which prevents most XSS (§dangerouslySetInnerHTML§ is the explicit exception).

**Is JSX required?**
No. §createElement§ works without it, but JSX is far easier to read. Other tools (Preact, Solid) use JSX with different runtimes.

**Real-time example (PrepHub)**
The Next.js build compiles every §.tsx§ file with the automatic runtime; nothing imports §React§ just for JSX.

**Common mistakes**
- Using §class§ instead of §className§.
- Returning two adjacent elements without a wrapper.
- Putting a statement (§if§, §for§) inside §{ }§.
- Thinking JSX is a template language with its own loops; it is JavaScript.
- Inserting user HTML with §dangerouslySetInnerHTML§ without sanitising.

**One-line answer:** JSX is JavaScript with markup syntax that compiles to §jsx()§ or §createElement()§ calls returning element objects.`,
          ["What does JSX compile to?", "Why can't you use an if statement inside curly braces?", "What is the difference between the classic and automatic JSX runtime?", "Why does JSX use className?", "How does JSX protect against XSS?"], ["react-what-is-react-and-its-key-features", "state-vs-props", "keys-in-lists"]),
        iq("1. Rendering and components", "functional-vs-class-components-and-why-hooks-were-introduced", "Functional components vs class components, and why were hooks introduced?", "Function components with hooks do everything classes did with less code and reusable logic; hooks arrived in React 16.8 to fix wrapper hell, scattered lifecycle logic and this-binding.", "EASY", ["Hooks", "Class components", "React"],
`A function component is a plain function that returns UI and uses hooks for state and effects, while a class component extends React.Component and uses this.state and lifecycle methods. Hooks were introduced in React 16.8 so stateful logic can be reused without wrapper components, related code stays together instead of being split across lifecycle methods, and developers do not have to fight this.`,
`**Side by side**
§§§jsx
// Class
class Timer extends React.Component {
  state = { seconds: 0 };
  componentDidMount() { this.id = setInterval(() => this.setState((s) => ({ seconds: s.seconds + 1 })), 1000); }
  componentWillUnmount() { clearInterval(this.id); }
  render() { return <p>{this.state.seconds}s</p>; }
}

// Function with hooks
function Timer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);          // cleanup next to the setup
  }, []);
  return <p>{seconds}s</p>;
}
§§§

**Why hooks were introduced (the three problems)**
1. **Reusing stateful logic was clumsy.** Classes needed higher-order components or render props, which wrap the tree in layers ("wrapper hell"). A custom hook is just a function.
2. **Related code was split apart.** Setup in §componentDidMount§, cleanup in §componentWillUnmount§, and unrelated logic mixed in the same method. An effect keeps setup and cleanup together, one effect per concern.
3. **Classes were confusing.** §this§ binding, constructors, and they are harder for tools to optimise and minify.

**Mapping**
| Class | Function component |
|---|---|
| §this.state§ and §setState§ | §useState§, §useReducer§ |
| §componentDidMount§, §DidUpdate§, §WillUnmount§ | §useEffect§ (and cleanup) |
| §shouldComponentUpdate§ / §PureComponent§ | §React.memo§ |
| Instance fields, refs | §useRef§ |
| Context consumer | §useContext§ |

**Do classes still matter?**
- They still work and are not removed; old code bases have many.
- **Error boundaries must still be classes** (there is no hook for §componentDidCatch§ / §getDerivedStateFromError§).
- New code uses function components; Server Components cannot be classes at all.

**Real-time example (PrepHub)**
The admin tables share one custom hook, §useTableSort§, for click-to-sort. With classes this would have been a higher-order component.

**Common mistakes**
- Saying hooks "replace" classes completely (error boundaries are the exception).
- Stale closures in effects after moving from classes (no more §this§ always reading the latest).
- Calling hooks conditionally.

**One-line answer:** function components with hooks give the same power with less code and shareable logic; classes remain only for error boundaries and legacy code.`,
          ["Which lifecycle method does useEffect with an empty array replace?", "Why can an error boundary not be a function component?", "What is wrapper hell?", "How do hooks reuse logic compared with HOCs?", "Can you mix class and function components?"], ["react-rules-of-hooks", "custom-hooks", "react-lifecycle-to-hooks-uselayouteffect"]),
        iq("1. Rendering and components", "react-synthetic-events", "What are Synthetic Events in React?", "A cross-browser wrapper around the native event, delegated from the root, with the same interface as the browser event.", "MEDIUM", ["Events", "React"],
`A SyntheticEvent is React's cross-browser wrapper around the browser's native event: it has the same properties and methods (preventDefault, stopPropagation, target) and exposes the original through nativeEvent. React attaches one listener per event type at the root container and dispatches to your handlers, which is called event delegation.`,
`**What you get**
§§§jsx
<button onClick={(e) => {
  e.preventDefault();          // same names as the DOM
  e.stopPropagation();
  console.log(e.target, e.nativeEvent);   // nativeEvent is the browser event
}}>Save</button>
§§§

**How it works**
- React does not add a listener to every element. Since **React 17** it adds one per event type to the **root container** (before it was §document§), and finds the right handlers by walking the React tree.
- Handlers run in the **React** tree order (child then parent for bubbling), and §onClickCapture§ exists for the capture phase.
- Names are camelCase (§onClick§, §onChange§); §onChange§ on an input behaves like the native §input§ event (fires on every keystroke).
- React 17 removed **event pooling**: you can read the event object asynchronously.

**Ordering with native listeners (run and verified)**
I rendered a button with a child §onClick§, a parent §onClick§ and a native §document.addEventListener("click")§:
| Handler | Result |
|---|---|
| Order | button handler, parent handler, then the **document** listener |
| With §e.stopPropagation()§ in the button handler | the document listener **did not run** |
So React's handlers run at the root container, before a listener on §document§, and §stopPropagation§ also stops the native event from reaching §document§.

**Practical consequences**
- Mixing native listeners (§document.addEventListener§) and React handlers: a native listener on §document§ runs **after** React's; one on §window§ later still.
- A click-outside-to-close menu usually listens on §document§; be careful that a React §stopPropagation§ hides the click from it.
- §e.target§ is the element clicked; §e.currentTarget§ is the element the handler is attached to.

**Real-time example (PrepHub)**
The admin dialogs close on Escape and on outside click: the Escape handler is a keyboard listener attached while the dialog is open and removed in the effect cleanup.

**Common mistakes**
- Calling a handler instead of passing it: §onClick={save()}§ runs on render; use §onClick={save}§ or §() => save(id)§.
- Forgetting §preventDefault§ on form submit.
- Expecting §onChange§ to fire only on blur (as in plain HTML).
- Adding a native listener and not removing it.

**One-line answer:** a normalised wrapper over native events, delegated from the root, with nativeEvent as the escape hatch.`,
          ["Why does React delegate events from the root?", "What changed about event delegation in React 17?", "Which runs first: a React onClick or a document listener?", "What is the difference between target and currentTarget?", "Why does onClick={save()} run on every render?"], ["useeffect-vs-event-handlers-in-react", "controlled-vs-uncontrolled", "react-rules-of-hooks"]),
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
        iq("2. Hooks", "useeffect-vs-event-handlers-in-react", "What is the difference between useEffect and event handlers?", "Event handlers respond to a specific user action; effects synchronise the component with an outside system because it is on screen.", "MEDIUM", ["Hooks", "useEffect", "Events"],
`An event handler runs because of a specific interaction (a click, a submit) and is where you do the work that interaction caused, such as sending a request. An effect runs because the component rendered and needs to stay synchronised with an external system (a subscription, the document title, a fetch for what is on screen), and it re-runs when its dependencies change.`,
`**The rule of thumb**
- **"Because the user did X"** goes in an **event handler**.
- **"Because this component is showing, keep Y in sync"** goes in an **effect**.

**Example: the same page, done both ways**
§§§jsx
function Save({ draft }) {
  // Event handler: runs once, because the user clicked
  const onSave = async () => { await api.save(draft); toast("Saved"); };

  // Effect: runs because this component is on screen with this id
  useEffect(() => {
    const unsubscribe = socket.subscribe("drafts:" + draft.id, show);
    return unsubscribe;                       // cleanup
  }, [draft.id]);

  return <button onClick={onSave}>Save</button>;
}
§§§

**Comparison**
| | Event handler | useEffect |
|---|---|---|
| Triggered by | A specific event | A render whose dependencies changed |
| Runs | Exactly when the event fires | After the render is committed, and again when dependencies change |
| Cleanup | None | Return a function (runs before the next run and on unmount) |
| Good for | POST, navigation, toast, reset a form | Subscriptions, timers, fetch on screen, DOM sync, analytics page view |
| Can see | The latest state at that moment | The values of the render it belongs to |

**Common wrong uses of useEffect**
1. **Reacting to a click:** §onClick§ sets a flag, an effect watches the flag and sends the POST. Put the POST in the handler.
2. **Deriving data:** an effect that sets state from props. Compute it during render (or §useMemo§).
3. **Resetting state when a prop changes:** use a §key§ on the component instead.
4. **Chains of effects** that set state for the next effect.

**Strict Mode**
In development React runs effects twice (setup, cleanup, setup) to expose missing cleanups. Event handlers are not affected.

**Real-time example (PrepHub)**
The search box saves nothing in an effect: typing updates state, a debounced value changes, and TanStack Query fetches from that key. The Save button in the entry editor is an event handler that calls the API and then invalidates the cache.

**Common mistakes**
- A missing or wrong dependency array.
- No cleanup for subscriptions, timers and fetches.
- Making the effect async directly (§useEffect(async () => ...)§ returns a promise instead of a cleanup).
- Using an effect to fire an analytics event that belongs to a click.

**One-line answer:** handlers answer a user action; effects keep the component in sync with something outside React.`,
          ["Why should a POST on submit be in the handler rather than an effect?", "What does the effect cleanup run before?", "Why is useEffect(async () => {}) wrong?", "What do you use instead of an effect to derive data?", "Why does Strict Mode run effects twice?"], ["useeffect-cleanup", "react-synthetic-events", "react-lifecycle-to-hooks-uselayouteffect"]),
        iq("2. Hooks", "useeffect-dependency-array-pitfalls", "What are the common useEffect dependency pitfalls?", "New object or function dependencies re-run the effect on every render, missing dependencies cause stale closures, and silencing the linter hides both.", "MEDIUM", ["useEffect", "Hooks", "Dependencies"],
`The dependency array must list every reactive value the effect uses. The common pitfalls are objects, arrays and functions created during render (a new reference each time, so the effect runs on every render), missing dependencies (a stale closure that keeps reading old values), effects that set state they depend on (loops), and turning off the lint rule instead of fixing the cause.`,
`**Pitfall 1: an object or function dependency re-runs every render (measured)**
§§§jsx
const optionsBad = { page: 1 };                         // new object each render
const optionsGood = useMemo(() => ({ page: 1 }), []);   // same reference

useEffect(() => { ... }, [optionsBad]);       // runs on EVERY render
useEffect(() => { ... }, [optionsGood]);      // runs once
useEffect(() => { ... }, [optionsBad.page]);  // depend on the primitive instead: runs once
§§§
After 3 renders I counted: §bad: 3§, §good: 1§, §primitive: 1§. If the effect also sets state, the "bad" one becomes an **infinite loop**.

**Pitfall 2: stale closure from a missing dependency (measured)**
§§§jsx
useEffect(() => {
  const id = setInterval(() => { log(count); setCount((c) => c + 1); }, 10);   // count is captured once
  return () => clearInterval(id);
}, []);                                                                        // count is missing
§§§
The interval logged **0** every time while the state kept increasing. The fix depends on intent:
- Use the **functional update** (§setCount((c) => c + 1)§) when you only need the previous value.
- Add the dependency (and accept the effect re-runs).
- Keep the latest value in a **ref** when the effect must not re-run.

**Pitfall list**
| Pitfall | Symptom | Fix |
|---|---|---|
| Object, array or function created in render as a dependency | Effect runs every render, loops | Depend on primitives, §useMemo§ or §useCallback§, or move it inside the effect or outside the component |
| Missing dependency | Stale values, bugs that appear later | Add it; follow §react-hooks/exhaustive-deps§ |
| Silencing the lint rule | Same as above, hidden | Restructure instead |
| Setting state that is also a dependency | Infinite loop | Functional update, or derive instead of storing |
| No cleanup (subscription, timer, fetch) | Leaks, duplicate handlers, race conditions | Return a cleanup |
| §useEffect(async () => ...)§ | A promise is returned as cleanup | Define an async function inside and call it |
| Effect to compute derived data | Extra render and flicker | Compute during render (§useMemo§ if costly) |
| Effect to respond to a click | Hard to follow | Put it in the event handler |
| Depending on a prop callback from the parent | Re-runs when the parent re-renders | Stable callback in the parent, or read it through a ref |

**How I decide**
1. Write what the effect **uses**: that is its dependency list.
2. If a dependency changes too often, **do not remove it**; change what it is (primitive, memoised value, ref, or move the logic).
3. Ask whether it should be an effect at all (handler, render, or key).

**Real-time example (PrepHub)**
The admin query keys are arrays of primitives (§["users", page, status, debounced]§), so TanStack Query's key comparison is stable; building the key from a new object each render would defeat caching in the same way.

**Common mistakes**
- Adding §// eslint-disable-next-line§ to "fix" the warning.
- Passing an inline object to a custom hook and using it as a dependency inside.
- Using an empty array to mean "run once" while reading state inside.
- Forgetting that in Strict Mode effects run twice in development.

**One-line answer:** list everything the effect uses, stabilise or reduce what changes too often, and never silence the rule.`,
          ["Why does an inline object dependency re-run the effect each render?", "What is a stale closure and how do you fix it?", "When is a ref better than adding a dependency?", "Why is an empty dependency array not the same as run once safely?", "What does exhaustive-deps check?"], ["useeffect-cleanup", "useeffect-vs-event-handlers-in-react", "memo-usememo-usecallback"]),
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
        iq("3. State and data", "prop-drilling-and-how-to-avoid-it", "What is prop drilling, and how can you avoid it?", "Passing props through components that do not use them; avoid it with composition, context, or a state library.", "EASY", ["Props", "Context", "State management"],
`Prop drilling is passing data through several intermediate components that do not need it, only so a deeply nested child can receive it. You avoid it by restructuring with composition (pass children or elements), by using Context for values many components read, or by using a state library with selectors for shared client state.`,
`**What it looks like**
§§§jsx
<App user={user}>
  <Layout user={user}>
    <Sidebar user={user}>
      <Avatar user={user} />      // the only component that uses it
§§§
§Layout§ and §Sidebar§ just forward the prop. Changing the shape of §user§ means touching all of them.

**Ways to avoid it (in the order I try them)**
1. **Colocate and restructure:** keep state near where it is used, or move the component closer.
2. **Composition (children or slots):** the parent builds the deep element and passes it down, so middle layers never see the data.
   §§§jsx
   <Layout sidebar={<Sidebar><Avatar user={user} /></Sidebar>} />   // Layout does not know about user
   §§§
3. **Context:** a provider high up, §useContext§ low down. Good for **low-change** values (theme, current user, locale).
4. **A state library** (Zustand, Redux Toolkit, Jotai): components subscribe to just the slice they need, so only they re-render.
5. **Server state tool** (TanStack Query): each component asks for the data it needs by key; the cache de-duplicates the request.

**Trade-offs**
| Option | Gain | Cost |
|---|---|---|
| Props | Explicit, easy to trace | Verbose when deep |
| Composition | No library, no extra render cost | Needs a restructure |
| Context | No drilling | Every consumer re-renders when the value changes; the dependency is hidden |
| State library | Fine-grained updates | Another dependency and concepts |

**Is prop drilling always bad?**
No. Two or three levels of explicit props are clear and fast. It becomes a problem when many layers only forward values or the value changes often.

**Real-time example (PrepHub)**
The current user and permissions live in an auth context (§useAuth()§), so a button deep in a table can call §can("user.manage")§ without the page passing it down. The server data (users, roles) is fetched by the component that shows it, through TanStack Query.

**Common mistakes**
- Putting everything in one big context, so any change re-renders the whole tree.
- Using context for fast-changing values (typing, pointer position).
- Creating an object in the provider's §value§ on every render (new reference each time).

**One-line answer:** composition first, context for low-change shared values, and a store with selectors for hot shared state.`,
          ["Is prop drilling always a problem?", "How does composition avoid drilling?", "Why can context cause extra re-renders?", "When would you pick Zustand or Redux over context?", "How does TanStack Query reduce prop drilling for server data?"], ["context-vs-redux-zustand-react-query", "state-vs-props", "react-find-and-fix-unnecessary-re-renders"]),
        iq("3. State and data", "redux-toolkit-and-managing-global-state-in-large-apps", "What is Redux Toolkit, and how do you manage global state in a large application?", "RTK is the official, opinionated way to write Redux (slices, immer, thunks, RTK Query); in a large app split server state, client state, URL and form state and keep each in the right tool.", "MEDIUM", ["Redux Toolkit", "State management", "React"],
`Redux Toolkit (RTK) is the official, batteries-included way to use Redux: configureStore sets up the store with dev tools, createSlice writes reducers and actions together with immer so you can write 'mutating' code safely, and createAsyncThunk and RTK Query handle async work and server data. In a large application I do not put everything in one store: server state goes to a query cache, URL and form state stay where they are, and only genuinely shared client state goes to a global store.`,
`**What RTK gives you**
| API | What it does |
|---|---|
| §configureStore§ | Creates the store with sensible defaults and Redux DevTools |
| §createSlice§ | Reducer and action creators in one place; immer lets you write §state.items.push(x)§ |
| §createAsyncThunk§ | Standard pending, fulfilled, rejected actions for async work |
| §createSelector§ | Memoised derived data |
| RTK Query (§createApi§) | Data fetching and caching, like TanStack Query, inside Redux |

**A slice (run and verified)**
§§§jsx
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { Provider, useSelector, useDispatch } from "react-redux";

const cart = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    added(state, action) {
      const found = state.items.find((i) => i.id === action.payload.id);
      if (found) found.qty += 1;                       // looks like mutation, immer makes it immutable
      else state.items.push({ ...action.payload, qty: 1 });
    },
  },
});

const store = configureStore({ reducer: { cart: cart.reducer } });

function Count() {
  const n = useSelector((s) => s.cart.items.reduce((t, i) => t + i.qty, 0));   // subscribe to a slice
  const dispatch = useDispatch();
  return <button onClick={() => dispatch(cart.actions.added({ id: 2, name: "tea" }))}>count {n}</button>;
}
// <Provider store={store}><Count /></Provider>
§§§
I checked that two §added§ dispatches give §qty: 2§, that the **previous state object stays unchanged** (immer), and that the component re-rendered with the new count.

**Managing global state in a large app: split by kind**
1. **Server state** (data from an API): TanStack Query or RTK Query. Caching, refetching, loading and error states come for free. Do **not** copy it into a store.
2. **URL state** (page, filters, selected id): the router and search params, so links are shareable.
3. **Form state**: react-hook-form or the component.
4. **Local UI state** (open dialog, hover): §useState§ in the component.
5. **Shared client state** (cart, theme, current user, wizard progress): Context for low-change values, Zustand or RTK for the rest.

**Large-app practices**
- Organise by **feature** (a folder per feature with its slice, components and tests).
- Keep state **normalised** (by id) and derive the rest with selectors.
- Select the **smallest slice** so components re-render only when they must.
- Put side effects in thunks, listeners or Query, not in components.
- Use typed hooks (§useAppSelector§, §useAppDispatch§) with TypeScript.

**Context vs RTK, briefly**
Context is a transport (no update optimisation); RTK is a store with subscriptions, middleware and DevTools. Choose context for a few low-change values; RTK when many components share complex, frequently changing state.

**Real-time example (PrepHub)**
PrepHub does not use Redux: server data is in TanStack Query, the signed-in user is a small context, forms are react-hook-form, and filters are component state. That is the decision above applied to a mid-size app; Redux would be justified if a lot of cross-page client state appeared.

**Common mistakes**
- Storing API responses in Redux by hand and writing loading flags.
- One huge slice that everything subscribes to.
- Mutating state outside a slice reducer.
- Putting non-serialisable values (functions, class instances) in the store.

**One-line answer:** RTK is Redux without the boilerplate; in big apps split server, URL, form and shared client state, and use a store only for the last.`,
          ["Why can you write state.items.push() inside createSlice?", "What is the difference between RTK Query and TanStack Query?", "When is Redux not needed?", "How do selectors prevent unnecessary re-renders?", "What belongs in the URL rather than in global state?"], ["context-vs-redux-zustand-react-query", "react-usereducer-cart", "prop-drilling-and-how-to-avoid-it"]),
        iq("3. State and data", "pagination-in-react-page-based-and-cursor", "How do you implement pagination in React?", "Keep the page in the URL or state, include it in the query key, fetch one page at a time, and use cursors instead of page numbers for large or changing lists.", "MEDIUM", ["Pagination", "React", "Data fetching"],
`I keep the current page in state (better, in the URL), pass it to the API as page and limit, include it in the query key so each page is cached, and keep the previous page on screen while the next loads. For very large or frequently changing lists I use cursor-based pagination, because offsets skip or repeat rows when data changes.`,
`**Page-based (offset) pagination**
The API takes §page§ and §limit§ and returns the rows plus a total:
§§§json
GET /api/v1/management/users?page=2&limit=20
{ "data": { "users": [ ... ] }, "meta": { "page": 2, "limit": 20, "total": 45, "totalPages": 3 } }
§§§
The React side needs little logic. A hook I ran with React Testing Library:
§§§jsx
function usePagination(total, pageSize, initial = 1) {
  const [page, setPage] = useState(initial);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const clamp = (p) => Math.min(Math.max(1, p), pages);
  return {
    page, pages,
    from: (page - 1) * pageSize,                     // offset
    next: () => setPage((p) => clamp(p + 1)),
    prev: () => setPage((p) => clamp(p - 1)),
    go: (p) => setPage(clamp(p)),
  };
}
§§§
Tested: 45 rows with a page size of 20 gives 3 pages; calling §next§ three times stops at page 3 (offset 40); §go(-5)§ clamps to page 1.

**Wiring it to data (TanStack Query)**
§§§jsx
const users = useQuery({
  queryKey: ["users", page, status],                 // each page is its own cache entry
  queryFn: () => apiFetch("/api/v1/management/users?page=" + page + "&limit=20"),
  placeholderData: (previous) => previous,           // keep the old rows visible while the next page loads
});
§§§

**Offset vs cursor**
| | Offset (page and limit) | Cursor (after an id or token) |
|---|---|---|
| UI | Page numbers, jump to page 7 | Next, previous, infinite scroll |
| Cost | Large offsets are slow in the database | Index seek, stays fast |
| Data changes | Rows can repeat or be skipped between pages | Stable |
| Needs total | Yes (§COUNT§) | No |

**Things to do properly**
- Put the page in the **URL** (§?page=2§) so refresh, back and share work.
- **Reset to page 1** when the filter or search changes.
- Show loading without layout jumps; disable Next on the last page.
- Handle an **empty page** after deleting the last row on it.
- Debounce search before it changes the query key.

**Pagination vs infinite scroll**
Pagination suits admin tables and anything people need to navigate back to; infinite scroll suits feeds. Both can use the same cursor API.

**Real-time example (PrepHub)**
The users table calls §GET /api/v1/management/users?page=&limit=20§, which returns §meta: { page, limit, total, totalPages }§; the page uses §placeholderData§ to keep the previous rows while the next page loads, and resets the page to 1 when the search or status filter changes.

**Common mistakes**
- Forgetting to reset the page when a filter changes (landing on page 9 of 2).
- Putting the page only in state, so refresh loses it.
- Using offsets for a feed that is inserted into constantly.
- Fetching all rows and slicing on the client for large data.

**One-line answer:** page and limit in the URL and query key, previous data kept while loading, and cursors for large or live lists.`,
          ["Why do large offsets get slow?", "How do you keep the previous page visible while the next loads?", "Why put the page in the URL?", "Pagination or infinite scroll: how do you choose?", "What do you do when the current page becomes empty after a delete?"], ["react-machine-coding-infinite-scroll", "react-machine-coding-usefetch-custom-hook", "context-vs-redux-zustand-react-query"]),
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

**Why a class, and not a function component with a hook**
- When a component throws while rendering, React unwinds up the tree looking for the nearest component that **declares** §getDerivedStateFromError§ or §componentDidCatch§. A hook leaves no such marker for React to find.
- The fallback has to be chosen **during rendering**, right after the child threw (§getDerivedStateFromError§ returns the new state for the next render). A state setter from §useState§ only schedules a later update.
- There is **no hook** for this in React today (React 19), so write the boundary once as a class (or use §react-error-boundary§) and keep every other component a function. For reporting from the whole app, React 19 also lets you pass §onCaughtError§ and §onUncaughtError§ to §createRoot§.

**Getting errors a boundary cannot see into it**
§§§tsx
const [, setState] = useState();
fetchData().catch((error) => setState(() => { throw error; }));   // the updater runs during render, so the boundary catches it
§§§

**Resetting automatically with §resetKeys§ (a subtle bug)**
A boundary can clear its error when a value such as the user id or the route changes. Do it only if the boundary was **already** showing an error before the update (compare the previous state in §componentDidUpdate§). If you reset whenever the key changes and the new key is itself what makes the child throw, the boundary renders the child again, it fails again, and the same error is reported **twice**. I hit exactly that while testing a boundary with §resetKeys§: the same error was reported twice, until the reset was limited to the case where the boundary was already in the error state.

**Run it:** the ReactExamples app has a small live example at §/examples/error-boundaries§: a component that crashes while rendering inside a boundary (the fallback appears, the rest of the page keeps working, "Try again" recovers), and an error in an event handler that the boundary does not catch (use try/catch).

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
        iq("4. Performance and quality", "react-lazy-loading-and-code-splitting", "What is lazy loading, and how does React.lazy work?", "React.lazy loads a component's code on first render through a dynamic import, and Suspense shows a fallback until the chunk arrives.", "MEDIUM", ["Lazy loading", "Suspense", "Performance", "Code splitting"],
`Lazy loading means downloading code only when it is needed. React.lazy takes a function that returns a dynamic import() of a module whose default export is a component; the bundler splits that module into its own chunk, and the component suspends on first render until the chunk loads, so you wrap it in Suspense with a fallback.`,
`**How to use it (run and verified)**
§§§jsx
import { Suspense, lazy } from "react";

const Heavy = lazy(() => import("./Heavy.jsx"));      // the module must have a default export

function Page() {
  return (
    <Suspense fallback={<p>loading chunk</p>}>
      <Heavy />
    </Suspense>
  );
}
§§§
In the test the fallback "loading chunk" showed first, then the component's text appeared when the import resolved.

**What happens**
1. The bundler sees §import()§ and emits a **separate chunk** for that module.
2. On the first render of §<Heavy />§, §lazy§ calls the loader; the component **suspends**.
3. The nearest §Suspense§ above it renders its **fallback**.
4. When the promise resolves, React renders the real component. Later renders are instant (the module is cached).

**Where to split**
- **Routes** first (each page is a chunk): the biggest win with the least effort.
- Heavy widgets used rarely: charts, rich text editors, maps, PDF viewers, modals.
- **Do not** split tiny components: each chunk costs a request.

**Make it good**
- Put the §Suspense§ boundary **close** to the lazy part so the rest of the page stays visible.
- Add an **error boundary**: a chunk can fail to load (offline, new deploy removed the old file).
- **Prefetch** on hover or when idle (§import("./Heavy.jsx")§ early) to hide the delay.
- Use a skeleton that matches the layout, to avoid layout shift.

**Next.js**
In Next.js the App Router splits per route automatically; for a client widget use §next/dynamic§ (it wraps the same idea, with §ssr: false§ if it needs the browser).

**Real-time example (PrepHub)**
The Markdown editor with live preview is only needed on the entry editor page; it is loaded only there, so the list pages do not pay for it.

**Common mistakes**
- Lazy-loading a named export (it needs a default export, or a small wrapper: §import("./X").then(m => ({ default: m.X }))§).
- No Suspense boundary: React throws an error.
- One Suspense at the top of the app, so the whole page flashes.
- No error boundary for failed chunk loads.
- Splitting everything into tiny chunks.

**One-line answer:** dynamic import plus Suspense: the code is fetched on first use, with a fallback shown meanwhile.`,
          ["Why must the lazy module have a default export?", "What happens if you forget the Suspense boundary?", "How do you handle a chunk that fails to load?", "How would you prefetch a lazy component?", "Where do you split first, and why?"], ["react-performance-optimisation", "error-boundaries", "react-18-19-new-features"]),
        iq("4. Performance and quality", "api-calls-and-race-conditions-in-react", "How do you handle API calls in React and avoid race conditions?", "Cancel or ignore stale responses in the effect cleanup (AbortController or an ignore flag), or let a query library do it for you.", "MEDIUM", ["Race conditions", "Data fetching", "useEffect", "React"],
`A race condition happens when a slower earlier request finishes after a faster newer one and overwrites the newer data. I prevent it by cleaning up the effect: abort the previous request with an AbortController, or set an ignore flag so a stale response is dropped; in production code I prefer a library such as TanStack Query that keys results by their inputs.`,
`**The bug (run and verified)**
The user types "a" then "ab". Two requests start; the "ab" response arrives **first**, then the older "a" response arrives and wins:
§§§jsx
useEffect(() => {
  fetchResults(q).then((r) => setData(r));      // no cleanup: last to ARRIVE wins, not last to START
}, [q]);
§§§
In my test with out-of-order resolution the screen ended on the result for "a", which is wrong for the query "ab".

**Fix 1: ignore the stale response (cleanup flag)**
§§§jsx
useEffect(() => {
  let ignore = false;
  fetchResults(q).then((r) => { if (!ignore) setData(r); });
  return () => { ignore = true; };              // runs before the next effect and on unmount
}, [q]);
§§§
Same test: the screen ended on the result for "ab".

**Fix 2: cancel the request (AbortController)**
§§§jsx
useEffect(() => {
  const controller = new AbortController();
  fetch("/api/search?q=" + q, { signal: controller.signal })
    .then((r) => r.json()).then(setData)
    .catch((err) => { if (err.name !== "AbortError") setError(err); });
  return () => controller.abort();              // the browser also stops the network work
}, [q]);
§§§
Abort saves bandwidth; the flag only ignores. For libraries that cannot abort, use the flag.

**Fix 3: use a data library**
TanStack Query or SWR key the result by §["search", q]§, so a response can never land in the wrong slot, and they add caching, retries, de-duplication and loading and error state.

**Other things around API calls**
- Model **three states**: loading, error, data (and empty).
- Check §res.ok§: §fetch§ does not reject on 404 or 500.
- **Debounce** typing before calling.
- **Disable the button** or use idempotency for writes, so a double click does not post twice.
- Handle **unmount**: no state updates after the component is gone.
- Send credentials and handle 401 centrally (an interceptor or the fetch wrapper).

**Real-time example (PrepHub)**
The admin tables use TanStack Query with the page and filters in the query key, so quickly changing the filter cannot show the previous filter's rows. The login and refresh calls share a single in-flight refresh promise so parallel 401s do not refresh the token several times.

**Common mistakes**
- No cleanup in the effect.
- Treating AbortError as a real error.
- Putting the whole async function in §useEffect§ without handling the unmount.
- Resetting loading to false only on success.

**One-line answer:** make only the latest request count: abort or ignore the old one in cleanup, or use a keyed query library.`,
          ["Why does the last response to arrive not equal the last request sent?", "What is the difference between aborting and ignoring?", "Why must you handle AbortError separately?", "How does TanStack Query avoid this class of bug?", "How would you stop a double-click from posting twice?"], ["react-machine-coding-usefetch-custom-hook", "useeffect-cleanup", "react-machine-coding-autocomplete-debounce"]),
        iq("4. Performance and quality", "react-render-a-large-list-virtualisation", "How would you optimise rendering a large list in React?", "Render only the rows in view (windowing or virtualisation), keep rows cheap and keys stable, and paginate or load in pages when the data is huge.", "MEDIUM", ["Performance", "Lists", "Virtualisation", "React"],
`For a large list I render only what is visible: windowing (virtualisation) with a library such as react-window, react-virtuoso or TanStack Virtual keeps a few dozen DOM nodes no matter how many rows exist. I also keep each row cheap (memo, stable keys and callbacks), and paginate, filter or load in pages on the server when the data set is very large.`,
`**Why a big list is slow**
10,000 rows means 10,000 components and DOM nodes: a slow first render, slow updates (every state change may re-render all rows), high memory, and a slow layout. The cost is the **DOM and layout**, not just React.

**Windowing, measured**
A list of 10,000 items with 40 px rows in a 400 px viewport:
| Approach | DOM rows rendered |
|---|---|
| Naive §items.map§ | **10,000** |
| Windowed (visible rows plus 3 overscan) | **13** |
| After scrolling to row 5000 | 16 rows (§Row 4997§ to §Row 5012§) |

The idea in a few lines:
§§§jsx
function Windowed({ items, rowHeight = 40, height = 400, overscan = 3 }) {
  const [top, setTop] = useState(0);
  const first = Math.max(0, Math.floor(top / rowHeight) - overscan);
  const last = Math.min(items.length, Math.ceil((top + height) / rowHeight) + overscan);
  return (
    <div style={{ height, overflow: "auto" }} onScroll={(e) => setTop(e.currentTarget.scrollTop)}>
      <ul style={{ height: items.length * rowHeight, position: "relative", margin: 0 }}>   {/* full scroll height */}
        {items.slice(first, last).map((it) => (
          <li key={it.id} style={{ position: "absolute", top: it.id * rowHeight, height: rowHeight }}>{it.label}</li>
        ))}
      </ul>
    </div>
  );
}
§§§
In real projects use a library: §react-window§ (fixed or variable size), §react-virtuoso§ (dynamic heights, grouping), §@tanstack/react-virtual§ (headless).

**A checklist, in order**
1. **Do you need all rows at once?** Pagination, server filtering and search are cheaper than any client trick.
2. **Virtualise** if the user really scrolls through thousands of rows.
3. **Cheap rows:** §React.memo§ on the row, stable §key§ (the id, never the index), stable callbacks (§useCallback§ or a single delegated handler), no heavy work in render.
4. **Do not re-render the list on unrelated state:** colocate state, or move the list into its own component.
5. **CSS §content-visibility: auto§** lets the browser skip rendering off-screen blocks (a cheap win for long static pages).
6. **Images:** lazy load and give them dimensions.
7. **Measure** with the React Profiler and the browser performance panel before and after.

**Trade-offs of virtualisation**
- Browser **find-in-page** does not see unrendered rows.
- **Accessibility:** announce the total count and keep focus management working (§aria-rowcount§, §aria-rowindex§).
- **Variable heights** need measurement or estimates.
- **Scroll position restore** needs care; scroll-to-item APIs help.
- More complex than a plain list: do not use it for 50 rows.

**Real-time example (PrepHub)**
The admin tables are **server-paginated** (20 rows per page), which is the first item of the checklist; virtualisation would only be considered for a long unpaginated list such as the full tag list.

**Common mistakes**
- Rendering thousands of rows "because React is fast".
- Index as key in a list that is sorted or filtered.
- Virtualising but also re-creating every row on each scroll event.
- Forgetting a fixed container height (the viewport needs one).

**One-line answer:** render only visible rows (virtualisation), keep rows cheap with stable keys and memo, and paginate on the server when you can.`,
          ["Why is a long list slow even if React is fast?", "What does overscan do?", "Pagination vs virtualisation: how do you choose?", "What accessibility issues come with virtualised lists?", "Why is the index a bad key here?"], ["react-performance-optimisation", "react-find-and-fix-unnecessary-re-renders", "keys-in-lists"]),
        iq("4. Performance and quality", "design-performant-real-time-data-table-react", "How would you design a highly performant web app that renders large data tables with real-time updates?", "Page, sort and filter on the server, virtualise the rows on the client, keep the data in a normalised store so one update touches one row, batch the stream into one render per frame, and keep rows memoised.", "HARD", ["Performance", "System design", "Virtualisation", "WebSocket", "React", "Data tables"],
`I keep the data set small on the client (server-side paging, sorting and filtering), render only the visible rows with virtualisation, store rows by id so an update changes one row, and batch the incoming stream so many messages cause one render per frame. Rows are memoised with stable props, updates are highlighted with CSS instead of state, and I use sequence numbers to recover after a reconnect.`,
`**Clarify first:** how many rows and columns, how many updates per second, which columns update, does the user sort and filter live, do they select or edit rows, what devices? The answer changes with these numbers, so say so.

**The design in layers**
| Layer | Decision | Why |
|---|---|---|
| **Data volume** | Server-side pagination, sorting and filtering; send only the window the user needs (plus a small buffer) | The browser cannot and should not hold millions of rows |
| **Rendering** | **Virtualise** (windowing) with a fixed row height: render only the visible rows plus a few above and below | 100,000 rows must still be about 30 DOM rows |
| **State shape** | Rows in a **normalised store** (a Map or object keyed by id) and an array of ids for the order | An update replaces one entry, not the whole array |
| **Transport** | WebSocket or Server-Sent Events for pushes; REST for the first load | One connection, small messages |
| **Update flow** | **Batch** messages and apply them once per frame; the latest value for a row wins | The stream can be faster than the screen |
| **Row component** | §memo§-ised row, stable props, cell formatters outside the component | Only changed rows re-render |
| **Change feedback** | A CSS animation class for "just changed" | No extra state and no extra render |
| **Main thread** | Parsing, aggregation and sorting of big batches in a **Web Worker** | Keeps scrolling and input smooth |
| **Reconnects** | A snapshot plus ordered deltas with a **sequence number**; on a gap, fetch a new snapshot | Never show silently wrong data |
| **Accessibility** | §aria-rowcount§ and §aria-rowindex§ on virtualised rows; do not announce every tick | Screen readers need the real size, and silence about noise |

**Batching the stream (run and verified)**
§§§js
// Real-time updates: coalesce many messages into one render per frame
function createBatcher(flush, intervalMs = 16) {
  const pending = new Map();                  // row id -> latest row (older updates for the same row are dropped)
  let timer = null;
  return {
    push(row) {
      pending.set(row.id, row);
      timer ??= setTimeout(() => {
        const batch = [...pending.values()];
        pending.clear();
        timer = null;
        flush(batch);
      }, intervalMs);
    },
  };
}

let renders = 0;
let rowsTouched = 0;
const table = new Map();
const batcher = createBatcher((batch) => {
  renders++;                                  // one setState / one render for the whole batch
  rowsTouched += batch.length;
  for (const row of batch) table.set(row.id, row);
});

// 2,000 messages for 200 rows, arriving over about 250 ms
let messages = 0;
await new Promise((resolve) => {
  const start = Date.now();
  const timer = setInterval(() => {
    for (let i = 0; i < 40; i++) { batcher.push({ id: messages % 200, price: messages }); messages++; }
    if (Date.now() - start > 250) { clearInterval(timer); resolve(); }
  }, 5);
});
await new Promise((r) => setTimeout(r, 40));
console.log("messages received:", messages);
console.log("renders with batching:", renders, "(without batching: one per message)");
console.log("rows touched per render, on average:", Math.round(rowsTouched / renders));
console.log("row 7 holds the latest price:", table.get(7).price === Math.max(...[...Array(messages).keys()].filter((m) => m % 200 === 7)));
§§§
In my run 1,800 messages for 200 rows arrived over about 250 ms and caused **15 renders** instead of 1,800, with about 120 rows updated per render, and row 7 held the latest price (an older update for the same row is dropped). In React the §flush§ callback is one §setState§ (or one store update) per frame; React 18 batches state updates from the same event, but a stream of separate messages still needs your own batching if you want fewer than one render per message.

**A store where each row subscribes to its own entry (a sketch, not run)**
§§§tsx
// rows are stored by id; a row component subscribes only to its own id
function useRow(store, id) {
  return useSyncExternalStore(store.subscribe, () => store.get(id));   // re-renders only when this row's object changes
}
const Row = memo(function Row({ id, store }) {
  const row = useRow(store, id);
  return <tr><td>{row.symbol}</td><td>{row.price}</td></tr>;
});
§§§
Because the store replaces only the changed row's object, rows whose data did not change keep the same snapshot and do not re-render.

**Things that keep it smooth**
- **Do not re-sort under the user's cursor.** Freeze the order while they hover or edit, or re-sort on an interval or on demand.
- **Pause updates** when the tab is hidden (§visibilitychange§) and apply a fresh snapshot when it returns.
- **Throttle expensive derived values** (totals, charts) separately from row updates.
- **Fixed heights** make virtualisation cheap; variable heights need measuring and caching.
- **CSS containment** (§contain: strict§ on the scroller, §content-visibility§ for off-screen sections) reduces layout work.
- **Avoid layout thrash**: do not read and write layout properties alternately in one frame.
- **Column virtualisation** for very wide tables.

**How to prove it works**
React Profiler (commits per second, which rows rendered), the Performance panel (long tasks over 50 ms, dropped frames), and INP on a real device. Set a budget (for example "scrolling stays at 60 fps with 20 updates per second") and test with the real data rate, not a small sample.

**Common mistakes**
- Pushing every message into state: hundreds of renders per second.
- One big array in state, so every update copies and re-renders everything.
- Index keys on rows that are sorted or filtered.
- Rendering all rows and "optimising" with §useMemo§.
- Animating with state (a re-render per flash).
- No recovery path after the socket drops.
- Re-sorting the table while the user is reading it.

**One-line answer:** server-side paging and filtering, a virtualised table, a normalised store so an update touches one row, batching so a burst is one render per frame, memoised rows, and sequence numbers to recover from a reconnect.`,
          ["How does virtualisation work and what are its limits?", "How do you keep rows from re-rendering when only one row changes?", "How would you handle the connection dropping and coming back?", "How do you avoid sorting a table under the user while data streams in?", "When would you move work to a Web Worker?"], ["react-render-a-large-list-virtualisation", "websockets-vs-polling-vs-sse", "react-find-and-fix-unnecessary-re-renders", "react-performance-optimisation", "design-real-time-chat-application-websockets-socket-io"]),
        iq("4. Performance and quality", "reduce-react-initial-page-load-time-by-40-percent", "How would you reduce the initial page load time of a React application by 40%?", "Measure first and pick the metric, find what dominates (network, JavaScript, images, server), ship less JavaScript with code splitting and lighter dependencies, optimise the LCP image and fonts, use caching and a CDN or server rendering, and verify with before and after numbers.", "HARD", ["Performance", "Web Vitals", "Code splitting", "Bundle size", "React", "Next.js"],
`I would not start by changing code. I measure a baseline with lab and field data, choose the metric that matters (usually LCP and the JavaScript that must run before the page is usable), find what dominates the load, then fix the biggest items first: ship less JavaScript (code splitting, lighter dependencies), optimise the main image and fonts, cache and serve from a CDN or render on the server, and remove blocking third-party scripts. Then I measure again under the same conditions to prove the 40%.`,
`**Step 0: make "40%" measurable**
Pick the metric ("LCP from 4.0 s to 2.4 s", or "JavaScript before interaction from 800 KB to 480 KB"), the device and network (a mid-range phone on a slow connection), and where you read it from. Use **lab data** (Lighthouse, WebPageTest, the DevTools Performance panel) to find causes and **field data** (real users: CrUX, a RUM tool, the §web-vitals§ library) to confirm. A target without a baseline is a guess.

**Step 1: find where the time goes**
| Phase | Question | Tool |
|---|---|---|
| Server | Is the first byte slow (TTFB)? | Network panel, server timing, CDN logs |
| Download | How many bytes of HTML, CSS, JavaScript, fonts and images, and in what order? | Network panel (waterfall), Lighthouse |
| Parse and run | How much JavaScript runs before the page is usable? Long tasks? | Performance panel, Coverage tab (unused code), bundle analyser |
| Render | What is the LCP element, and what delays it? | Lighthouse "LCP breakdown" |
| Hydration | How long does the page look ready but ignore clicks? | Performance panel, INP |
| Third parties | Which scripts block or take the main thread? | Network panel, "Third-party summary" |

**Step 2: the levers, roughly in order of payoff**
| Lever | What to do | Moves |
|---|---|---|
| **Ship less JavaScript** | Bundle analyser, remove or replace heavy libraries (date, charts, icons), import only what you use, avoid barrel-file imports, modern build target | LCP, TBT, INP |
| **Code splitting** | Split by route; §React.lazy§ plus §Suspense§ for heavy components and below-the-fold parts; load on interaction or when visible; prefetch the next route on hover | LCP, TBT |
| **Server rendering or static generation** | SSR, SSG or ISR so HTML arrives with content; streaming; Server Components keep their code off the client | FCP, LCP |
| **The LCP image** | Right size and format (AVIF or WebP), §srcset§ and §sizes§, not lazy-loaded, §fetchpriority="high"§, width and height set | LCP, CLS |
| **Other images** | Lazy-load below the fold, responsive sizes, a CDN image service | Bytes, LCP |
| **Fonts** | Subset, self-host, §preload§ the critical font, §font-display: swap§, fewer weights | FCP, CLS |
| **Critical CSS** | Inline the CSS for the first screen, load the rest later, remove unused CSS | FCP |
| **Network** | CDN, HTTP/2 or 3, Brotli, long-lived immutable cache headers for hashed files, §preconnect§ to required origins | TTFB, all |
| **Data** | No request waterfalls: fetch in parallel or on the server; cache and prefetch | LCP |
| **Third-party scripts** | Remove, §async§ or §defer§, load after interaction, replace with a facade | TBT, INP |
| **Hydration cost** | Less client JavaScript, hydrate only interactive parts (islands, Server Components), defer non-critical widgets | INP |

**A few concrete snippets (illustrations; not run here)**
§§§tsx
// split a heavy, rarely used part and load it only when needed
const Chart = lazy(() => import("./Chart"));
function Report({ show }) {
  return show ? <Suspense fallback={<Skeleton />}><Chart /></Suspense> : null;
}
§§§
§§§html
<link rel="preconnect" href="https://cdn.example.com" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/fonts/inter-latin.woff2" crossorigin>
<img src="/hero.avif" width="1200" height="600" fetchpriority="high" alt="..." >   <!-- the LCP image: not lazy -->
§§§

**Verify and protect the result**
- Compare the same page, device profile and network before and after, several runs, and watch the **field** numbers over a few days.
- Add a **performance budget** to CI (bundle size limit, Lighthouse CI thresholds) so it does not regress.
- Report the result as a metric and a user effect, not as a list of tasks.

**How to answer in the interview**
1. Say what you would measure, and why the target is only meaningful with a baseline.
2. Name the typical biggest wins: less JavaScript, the LCP image, server rendering and caching.
3. Mention one trade-off (SSR adds server cost, a CDN adds cache invalidation).
4. Finish with how you would prove it and keep it.

**Common mistakes**
- Optimising before measuring (memoising components when the page is slow because of a 2 MB image).
- Lazy-loading the LCP image.
- Code splitting so much that it creates a waterfall of small requests.
- Trusting only a lab score on a fast laptop.
- Third-party tags added with no owner.
- Promising a percentage before seeing the baseline.

**One-line answer:** set a baseline and a metric, find what dominates, ship less JavaScript and optimise the LCP image and fonts, add caching and server rendering where they help, and verify with before and after field data.`,
          ["How do you decide what to optimise first?", "What is the difference between lab data and field data?", "How does code splitting help, and when can it hurt?", "How would you keep the improvement from regressing?", "What would you do if the biggest problem is a third-party script?"], ["react-performance-optimisation", "react-lazy-loading-and-code-splitting", "application-is-slow-find-the-cause", "explain-web-performance-metrics-to-non-technical-stakeholders", "design-architecture-for-a-large-scale-web-application"]),
        iq("4. Performance and quality", "dashboard-lagging-when-filters-change-profile-and-optimise", "A complex dashboard lags when users apply filters. How do you profile and optimise it?", "Profile first to see whether the time goes to filtering, React rendering, layout or the network; then keep filter state close, memoise derived data and rows, mark the list update as non-urgent with useDeferredValue or useTransition, virtualise, and move heavy filtering to the server or a worker.", "HARD", ["Performance", "Profiling", "useDeferredValue", "memo", "React", "Dashboards"],
`I record the interaction in the browser Performance panel and the React Profiler to see where the time goes: the filtering code, React re-rendering many components, layout and paint, or a slow request. Then I fix the largest cost: keep filter state close to where it is used, memoise derived data and rows, keep the input responsive by treating the list update as non-urgent (useDeferredValue or useTransition), virtualise large lists and charts, and move heavy filtering to the server or a Web Worker.`,
`**Step 1: reproduce and measure**
1. Reproduce with realistic data (the real number of rows and charts) and a throttled CPU (4x or 6x) to match a normal laptop or phone.
2. **Performance panel:** record one filter change. Look for a long task (red corner, over 50 ms) and what it contains: scripting (your filter code or React), rendering (style and layout), painting.
3. **React Profiler** (DevTools): record the same interaction. For every commit see which components rendered and why ("props changed", "parent rendered", "state changed"), and their render time.
4. **Network panel:** is each filter change a request, and how long does it take?
5. Write down the baseline (for example "filter change takes X ms, N components render") so you can prove the change.

**Step 2: what the profile usually shows, and the fix**
| What you see | Likely cause | Fix |
|---|---|---|
| A long scripting task in your own function | Filtering or sorting a huge array on every keystroke | §useMemo§ for derived data, filter on the server or in a Web Worker, debounce the **request** (not the input) |
| Hundreds of components render, most with unchanged props | State is too high, or children are not memoised | Move the state down (the filter bar owns its input), §memo§ the rows and charts, pass stable props |
| The input feels stuck | The big list render blocks the keystroke | §useDeferredValue§ or §useTransition§ so the keystroke updates first |
| Many DOM nodes, slow layout | Rendering thousands of rows | Virtualise, paginate |
| A chart library re-renders on every filter | New data objects or options every render | Memoise the data and options, or update the chart through its own API |
| One request per keystroke | No debounce, no cancel | Debounce, §AbortController§ or latest-wins, cache by filter key |
| Slow only the first time | Cold cache, large payload | Prefetch, smaller payloads, server-side aggregation |

**What I measured (3,000 orders, the first 200 rows rendered, 12 keystrokes typing "customer 123")**
§§§tsx
import { memo, useDeferredValue, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";

interface Order { id: number; customer: string; city: string; total: number }
const CITIES = ["Pune", "Delhi", "Mumbai", "Chennai", "Kolkata"];
const ORDERS: Order[] = Array.from({ length: 3000 }, (_, i) => ({ id: i, customer: "customer " + i, city: CITIES[i % CITIES.length]!, total: (i * 37) % 1000 }));

const w = window as unknown as { __rowRenders: Record<string, number> };
w.__rowRenders = { naive: 0, optimised: 0 };

// 1) Naive: every keystroke re-renders the parent and so every row
function NaiveRow({ order }: { order: Order }) {
  w.__rowRenders.naive++;
  return <li>{order.customer} | {order.city} | {order.total}</li>;
}
function NaiveDashboard() {
  const [query, setQuery] = useState("");
  const rows = ORDERS.filter((o) => (o.customer + o.city).toLowerCase().includes(query.toLowerCase()));
  return (
    <section id="naive">
      <input id="naive-input" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p id="naive-count">{rows.length}</p>
      <ul>{rows.slice(0, 200).map((o) => <NaiveRow key={o.id} order={o} />)}</ul>
    </section>
  );
}

// 2) Optimised: memoised rows, memoised filtering, and the list follows a deferred copy of the query
const Row = memo(function Row({ order }: { order: Order }) {
  w.__rowRenders.optimised++;
  return <li>{order.customer} | {order.city} | {order.total}</li>;
});
function OptimisedDashboard() {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const rows = useMemo(() => ORDERS.filter((o) => (o.customer + o.city).toLowerCase().includes(deferred.toLowerCase())), [deferred]);
  return (
    <section id="optimised">
      <input id="opt-input" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p id="opt-count">{rows.length}</p>
      <ul>{rows.slice(0, 200).map((o) => <Row key={o.id} order={o} />)}</ul>
    </section>
  );
}
createRoot(document.getElementById("root")!).render(<><NaiveDashboard /><OptimisedDashboard /></>);
§§§
| Version | Row renders over the 12 keystrokes |
|---|---|
| Naive: filter in the render body, plain rows | **2,122** (every visible row re-rendered on every keystroke) |
| Optimised: §useMemo§ for the filter, §memo§ rows, §useDeferredValue§ for the list | **189** (only rows that actually changed rendered) |
The counts show how much React work is avoided. They are **not** milliseconds: §useDeferredValue§ also keeps typing responsive by letting React render the urgent input first and the list afterwards (it can be interrupted by the next keystroke), which a count does not show. Always confirm with the Profiler on real hardware.

**The two ways to keep the input responsive**
- **§useDeferredValue(query)§:** the list follows a "lagging" copy of the value, so the input updates immediately and the expensive render happens at lower priority.
- **§useTransition§:** wrap the §setState§ that causes the heavy render in §startTransition§; React treats it as interruptible and gives you §isPending§ for a loading hint.
- Neither makes the work cheaper. Combine them with memoisation and virtualisation.

**Other techniques**
- **Debounce the request, not the keystroke:** the input updates at once, the fetch waits 200 to 300 ms.
- **Apply on submit** for expensive multi-filter dashboards (an "Apply" button) instead of live filtering.
- **Normalise data once** and compute aggregates with a selector or in the backend.
- **Split context:** a dashboard that keeps everything in one context re-renders everything.
- **Lazy-load** charts that are below the fold.
- **Skeletons or placeholders** so the screen stays stable while data loads.

**Step 3: verify and keep it**
Repeat the same recording, compare commits and long tasks, and add a performance test or a budget for the interaction if it matters to users.

**Common mistakes**
- Adding §useMemo§ and §useCallback§ everywhere without profiling.
- Memoising a component but passing it a new object or function every render.
- Debouncing the input itself (it feels broken) instead of the work.
- Profiling in development mode only (the production build is faster and behaves differently).
- Fixing React rendering when the real cost is layout or the network.
- Treating a lower render count as proof of a faster screen.

**One-line answer:** profile the interaction to find the dominant cost, then keep state local, memoise derived data and rows, defer the list update so typing stays responsive, virtualise large lists, and move heavy filtering to the server or a worker, verifying each change with the Profiler.`,
          ["How do you find out whether the cost is React or the browser?", "What is the difference between useDeferredValue and debouncing?", "Why can memo fail to help even when you wrap a component?", "When would you filter on the server instead of the client?", "How do you profile a production build?"], ["react-find-and-fix-unnecessary-re-renders", "react-performance-optimisation", "react-render-a-large-list-virtualisation", "suspense-and-concurrent-rendering-in-react", "design-performant-real-time-data-table-react"]),
        iq("4. Performance and quality", "explain-web-performance-metrics-to-non-technical-stakeholders", "What are TTFB, FCP, LCP, TTI, INP and CLS, and how do you explain them to non-technical stakeholders?", "Each metric answers a plain question: when did the server answer, when did anything appear, when did the main content appear, when can I interact, how fast does it react, and does it jump around; explain them with one analogy each, one number and a trend, tied to a user outcome.", "MEDIUM", ["Web Vitals", "Performance", "Communication", "LCP", "CLS", "INP"],
`Each metric answers one plain question: how quickly the server responded (TTFB), when anything first appeared (FCP), when the main content appeared (LCP), how quickly the page reacts when you tap or click (INP), whether things jump around (CLS), and, in lab tests, when the page is reliably usable (TTI and blocking time). To a non-technical audience I give an analogy, one number against a target, the trend, and what it means for users, avoiding the acronyms.`,
`**The metrics, in plain language**
| Metric | Plain question | Analogy (a shop) | Commonly used "good" target |
|---|---|---|---|
| **TTFB** (time to first byte) | How fast did the server start answering? | The shop opens its door | up to about 0.8 s |
| **FCP** (first contentful paint) | When did the user first see something? | The first lights come on and something is on the shelves | up to about 1.8 s |
| **LCP** (largest contentful paint) | When was the main content visible? | The main display is ready to look at | up to about 2.5 s |
| **INP** (interaction to next paint) | When I tap or click, how soon does the screen respond? | The cashier reacts when you speak | up to about 200 ms |
| **CLS** (cumulative layout shift) | Does the page jump while I use it? | Shelves moving as you reach for a product | up to about 0.1 |
| **TTI** (time to interactive, lab only) | When can the page reliably be used? | Everything is stocked and the tills work | no longer a Core Web Vital |
| **TBT** (total blocking time, lab only) | How long was the page too busy to respond while loading? | The cashier is busy stocking and ignores you | a lab stand-in for INP |
**Core Web Vitals** are LCP, INP and CLS (INP replaced FID in 2024). These targets are the ones Google publishes on web.dev as of my knowledge; they can change, so check the current values.

**Lab data and field data**
- **Lab** (Lighthouse, WebPageTest): a controlled test on one device and network. Good for finding causes and for comparing a change. It cannot see real users.
- **Field** (CrUX, real user monitoring): measurements from real visitors, summarised at the **75th percentile** (so most users have this experience or better). It decides whether you "pass".
- Always say which one a number comes from.

**How to explain it to a non-technical stakeholder**
1. **Start with the user, not the metric:** "On a mid-range phone the main picture on the product page takes about X seconds to appear."
2. **One analogy, one number, one target:** "It is X now, the target is Y."
3. **Show the trend** (a simple before and after or a line over weeks), not a table of acronyms.
4. **Tie it to an outcome you can verify:** bounce rate, conversion, support complaints, search ranking. Use your own data; do not quote someone else's percentages.
5. **Say what you will do and what it costs:** "We will shrink the images and load less script; it takes N days; we expect to move LCP by about Z."
6. **Offer a one-line summary:** "Loading and responsiveness are okay; the page still jumps while it loads, and that is what we fix next."

**A short script you can adapt (fill in your own numbers)**
"Three things matter to a visitor: how fast they see the main content, how fast the page reacts when they tap, and whether things stay still. Today, 75 percent of visitors see the main content within **[X] s** (the target is 2.5 s), the page reacts within **[Y] ms** (target 200 ms), and the layout shift score is **[Z]** (target 0.1). The weak point is **[one metric]**, which is caused by **[one cause in plain words]**. Fixing it should take **[effort]** and we will check it again in **[time]**."

**How the numbers are collected (a sketch, not run here)**
§§§js
import { onLCP, onINP, onCLS } from "web-vitals";   // Google's small library
const send = (metric) => navigator.sendBeacon("/analytics", JSON.stringify({ name: metric.name, value: metric.value, id: metric.id }));
onLCP(send); onINP(send); onCLS(send);
§§§

**What moves each one**
| Metric | Typical causes | Typical fixes |
|---|---|---|
| TTFB | Slow server or database, no CDN, redirects | Caching, CDN, faster queries, fewer redirects |
| FCP and LCP | Big images, render-blocking CSS and JavaScript, slow fonts, data waterfalls | Optimise the LCP image, inline critical CSS, less script, server rendering |
| INP and TBT | Long JavaScript tasks, heavy hydration, expensive handlers | Split work, defer scripts, memoise, yield to the browser |
| CLS | Images and ads without dimensions, late-loading fonts, content inserted above existing content | Set width and height, reserve space, avoid inserting above |

**Common mistakes**
- Quoting a lab score as if it described real users.
- Using the average instead of the 75th percentile.
- Explaining with acronyms and no user effect.
- Promising a business result (such as a conversion increase) you have not measured.
- Optimising one metric (FCP) while the user-visible one (LCP or INP) is worse.

**One-line answer:** TTFB is server response, FCP the first thing seen, LCP the main content, INP how fast the page reacts, CLS visual stability, and TTI and TBT are lab stand-ins for interactivity; explain them as one plain question each, with a number against a target, the trend and the user effect.`,
          ["What is the difference between lab and field data?", "Why is the 75th percentile used?", "What replaced FID and why?", "How would you convince a product manager to invest in performance work?", "Which metric would you fix first on a slow product page?"], ["reduce-react-initial-page-load-time-by-40-percent", "react-performance-optimisation", "application-is-slow-find-the-cause", "monitoring-and-logging-production-prometheus-elk"]),
        iq("4. Performance and quality", "cross-browser-and-device-consistency-frontend", "How do you ensure consistent rendering and layout across different browsers and devices?", "Define a support matrix, build with progressive enhancement and feature detection, use standard CSS with a reset and responsive units, let tooling (Browserslist, autoprefixer, a build target) handle syntax, and test on real browsers and devices in CI.", "MEDIUM", ["Cross-browser", "Responsive design", "CSS", "Testing", "Progressive enhancement", "Frontend"],
`I start with a support matrix based on real analytics, build with standards-based HTML and CSS and progressive enhancement, detect features instead of browsers, and let tooling (Browserslist, autoprefixer, the build target and only the polyfills I need) handle syntax differences. Then I test on real engines and devices in CI, with Chromium, WebKit and Firefox and visual regression checks, because "works in my browser" is not a test.`,
`**1. Decide what you support**
- Use **analytics** (browsers, versions, devices) and the audience to write a **support matrix**: for example "last 2 versions of Chrome, Edge, Firefox and Safari, iOS Safari 15 and later, Android Chrome". Put it in §browserslist§ so build tools read it.
- Decide what "supported" means: **identical** pixels is not the goal; the same function and a good layout is.

**2. Build so differences matter less**
| Practice | Why |
|---|---|
| **Semantic HTML** and standard APIs first | Browsers agree on the basics; custom hacks are where they differ |
| **CSS reset or normalise**, box-sizing: border-box | Removes default style differences |
| **Flexbox and Grid** with sensible fallbacks | Modern layout, widely supported |
| **Relative units** (§rem§, §%§, §clamp()§) and **mobile-first** breakpoints | Layout adapts to any width |
| **Progressive enhancement** | Core content and function work everywhere; enhancements are layered on |
| **Feature detection, never user-agent sniffing** | §@supports§, §CSS.supports()§, §"IntersectionObserver" in window§ |
| **Design tokens** (colours, spacing) | One source of truth, fewer one-off values |

**3. Let tooling handle syntax**
- **Browserslist** feeds **autoprefixer** (vendor prefixes), **Babel or SWC** (JavaScript syntax down-levelling) and the CSS minifier.
- **Polyfills only for what your matrix lacks** (for example from §core-js§ with usage-based injection), not a blanket bundle.
- **Linting:** §eslint-plugin-compat§ and §stylelint§ rules warn about features outside your matrix.

**4. Known trouble spots (check these on purpose)**
| Area | Typical issue | Mitigation |
|---|---|---|
| iOS Safari | §100vh§ includes the address bar | Use §dvh§ / §svh§ units or a JavaScript fallback; mind §env(safe-area-inset-*)§ |
| iOS Safari | Zooms into inputs with a font size under 16px | Use at least 16px for inputs |
| Form controls | Date, select and file inputs look and behave differently | Style carefully or use an accessible component library |
| Scrollbars | Different widths and overlay behaviour | Do not depend on scrollbar width; use §scrollbar-gutter§ |
| Newer CSS (§:has()§, container queries, subgrid) | Missing in older versions | §@supports§ with a fallback layout |
| Fonts | Different rendering and fallback metrics cause layout shifts | Subset, §font-display§, matching fallback metrics |
| Touch vs mouse | Hover does not exist on touch | Do not hide essential actions behind hover; use §@media (hover: hover)§ |
| Time and number formats | Locale differences | §Intl§ APIs, not manual formatting |

**5. Test where users are**
- **Automated, multi-engine:** Playwright (Chromium, WebKit, Firefox) running the same tests in CI; WebKit is the usual stand-in for Safari.
- **Visual regression** (Playwright screenshots, Chromatic or Percy) on key pages and components, ideally from Storybook.
- **Real devices or a device cloud** (BrowserStack, Sauce Labs) for the top devices in your matrix; throttle CPU and network.
- **Manual smoke test** before major releases: keyboard, zoom 200 percent, dark mode, landscape, reduced motion.
- **Monitor in production:** error tracking by browser and version, and RUM metrics by device class.

**Illustrations (not run here)**
§§§
# .browserslistrc
last 2 Chrome versions
last 2 Edge versions
last 2 Firefox versions
last 2 Safari versions
iOS >= 15
not dead
§§§
§§§css
/* feature detection with a fallback */
.cards { display: flex; flex-wrap: wrap; gap: 1rem; }
@supports (display: grid) {
  .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); }
}
.hero { min-height: 100vh; }
@supports (height: 100dvh) { .hero { min-height: 100dvh; } }
§§§

**In a React app**
- Server rendering and hydration must produce the same HTML in every browser: avoid reading browser-only values during render.
- React's synthetic events smooth over many event differences, but not CSS or API availability.
- Test the **production build**, which is what users get (minification, CSS purging and polyfills differ from dev).

**Common mistakes**
- Testing only in Chrome on a fast laptop.
- User-agent sniffing instead of feature detection.
- Shipping every polyfill to every user.
- Expecting pixel-identical rendering, or ignoring older iOS Safari.
- Hover-only controls.
- Not setting the viewport meta tag.

**One-line answer:** define a support matrix, build with standards and progressive enhancement, use feature detection and tooling (Browserslist, autoprefixer, targeted polyfills), and verify on Chromium, WebKit and Firefox and on real devices in CI.`,
          ["How do you decide which browsers to support?", "What is the difference between feature detection and user-agent sniffing?", "Why does 100vh behave oddly on mobile Safari?", "How do you test Safari when you do not have a Mac?", "How do you avoid shipping unnecessary polyfills?"], ["react-synthetic-events", "react-performance-optimisation", "what-would-you-change-about-our-app-product-critique", "dynamic-theming-light-dark-mode-react"]),
        iq("4. Performance and quality", "structure-and-scale-a-large-react-codebase", "How would you structure and optimise a large-scale React codebase for scalability and readability?", "Organise by feature with a clear public API per feature, keep dependencies pointing one way (shared, then features, then app), put each kind of state where it belongs, enforce the rules with tooling, and keep performance work measured and lazy-loaded by route.", "HARD", ["Architecture", "Project structure", "Scalability", "Code quality", "React", "Teams"],
`I organise the code by feature (each feature owns its components, hooks, API calls, types and tests behind a small public index), keep a shared layer for the design system and utilities, and make dependencies point one way (shared, then features, then the app shell). Server state lives in a data library, local state stays local, and global state is minimal; lint rules, TypeScript, tests and CI gates enforce this, code ownership keeps teams from colliding, and performance work (route-level code splitting, memoisation only where measured) is driven by profiling.`,
`**A feature-based structure**
§§§
src/
  app/                  # app shell: routing, providers, layouts, global error boundary
  features/
    orders/
      components/       # UI used only by this feature
      hooks/            # useOrders, useOrderFilters
      api/              # fetchers and query keys for orders
      types.ts
      index.ts          # the PUBLIC API of the feature (what others may import)
      orders.test.tsx
    checkout/
    profile/
  shared/
    ui/                 # design system: Button, Modal, Table (no business logic)
    hooks/              # generic hooks: useDebounce, useMediaQuery
    lib/                # utilities, API client, formatting
    config/
§§§
This is a layout, not a law: the point is that **things that change together live together**, and that other code reaches a feature only through its §index.ts§.

**The rules that make it scale**
| Rule | Why | How it is enforced |
|---|---|---|
| **Dependencies point one way:** shared, then features, then app | Prevents cycles and a "big ball of mud" | ESLint import rules (no cross-feature deep imports), dependency-cruiser |
| **Features do not import each other's internals** | A team can change a feature without breaking others | Public §index.ts§, path restrictions |
| **The design system has no business logic** | Reusable, testable, themeable | Separate folder or package, Storybook |
| **Server state is not copied into global state** | Avoids stale duplicates | A data library (TanStack Query) owns fetching, caching and invalidation |
| **State lives at the lowest level that needs it** | Fewer re-renders, simpler reasoning | Local state first, context for a subtree, a store only for truly global data |
| **TypeScript strict, shared types at the boundary** | Catches integration mistakes | §tsc§ in CI, Zod schemas for API data |
| **Small components, logic in hooks** | Readable and testable | Review guidelines, complexity lint rules |
| **Consistent naming and absolute imports** | Fewer surprises | Lint, path aliases |

**Scaling with many teams**
- **Code ownership:** a §CODEOWNERS§ file so each feature has owners who review changes to it.
- **Quality gates in CI:** lint, type check, unit and component tests, end-to-end smoke tests, bundle-size budget, accessibility checks.
- **Shared design system** versioned and documented, so teams do not each build their own button.
- **Monorepo tooling** (Turborepo, Nx, pnpm or Yarn workspaces) when there are several apps and shared packages, with caching for builds and tests.
- **Micro-frontends only if teams truly need independent deployment** (they cost complexity, duplicated dependencies and consistency problems).
- **Architecture decision records** (short written ADRs) so decisions are not lost.

**Readability practices**
- Prefer composition and hooks over deep prop drilling; keep components under a screen of code.
- Co-locate tests, styles and stories with the code they cover.
- Avoid clever abstractions until three places need them.
- Document the public API of each feature and shared component (props, examples).
- Delete dead code; keep a short README for the structure.

**Optimising the codebase**
- **Route-level code splitting** (§React.lazy§ or the framework's routes) so each page loads its own code.
- **Measure before memoising:** §memo§, §useMemo§ and §useCallback§ only where the Profiler shows a problem.
- **Watch barrel files:** large §index.ts§ re-exports can defeat tree-shaking and slow builds; the feature public API should stay small.
- **A bundle analyser and a size budget** in CI.
- **Lint for hooks and accessibility** (§eslint-plugin-react-hooks§, §jsx-a11y§).
- **Testing pyramid:** many fast unit and component tests (React Testing Library), fewer end-to-end tests (Playwright) on critical journeys.
- **Error boundaries** per feature region and a global one, with monitoring.

**Migrating an existing mess**
Do not rewrite. Pick one feature, move it into the new shape, add the lint rule that protects the boundary, then repeat. Keep the old code working and delete as you go (the strangler approach).

**Common mistakes**
- Grouping by technical type only (all components in one folder, all hooks in another) in a big app: changes touch five folders.
- Features importing each other's internals, creating cycles.
- A global store for server data.
- A "shared" folder that becomes a dumping ground with business logic.
- Premature micro-frontends or a custom framework.
- Optimising without profiling.

**One-line answer:** organise by feature with a public API, keep dependencies one-way, put each kind of state in its proper place, enforce it with lint, types, tests and CI, split code by route, and optimise only what the profiler shows.`,
          ["How do you stop teams from importing each other's internals?", "Where does server state live, and where does client state live?", "When would you consider micro-frontends?", "How do you migrate a messy codebase gradually?", "What are the downsides of barrel files?"], ["structure-a-production-ready-mern-application", "context-vs-redux-zustand-react-query", "redux-toolkit-and-managing-global-state-in-large-apps", "react-performance-optimisation", "monolith-vs-microservices-how-do-you-decide"]),
        iq("4. Performance and quality", "dynamic-theming-light-dark-mode-react", "How would you implement dynamic theming (light and dark mode) in a large web application without performance issues?", "Define colours as CSS variables (design tokens), switch themes by changing one attribute on the html element, set it with an inline script before first paint to avoid a flash, follow the system preference unless the user chose, and keep the theme out of React state so toggling re-renders nothing.", "MEDIUM", ["Theming", "Dark mode", "CSS variables", "Performance", "React", "Next.js"],
`I define every colour as a CSS variable (a design token) and switch themes by changing one attribute on the html element, so the browser repaints with no React re-render. A tiny inline script in the head applies the saved or system preference before the first paint to avoid a flash, the preference has three states (light, dark, system) stored in localStorage, and React only renders the toggle itself.`,
`**The design**
1. **Design tokens as CSS variables** for each theme, on the root element, switched by an attribute (§data-theme§) or a class:
§§§css
:root{--bg:#ffffff;--fg:#111827;--accent:#4f46e5}
:root[data-theme="dark"]{--bg:#0b1020;--fg:#e5e7eb;--accent:#818cf8}
body{background:var(--bg);color:var(--fg)}
§§§
2. **Apply the theme before the first paint** with a small blocking script in the §head§ (it must run before the body renders):
§§§js
(function () {
  try {
    var saved = localStorage.getItem("theme");
    var dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch (e) {}
})();
§§§
3. **A toggle** that changes the attribute and saves the choice, and components that only use variables (the React file I ran, which also contains the context-based version for comparison):
§§§tsx
import { createContext, memo, useContext, useState } from "react";
import { createRoot } from "react-dom/client";

const w = window as unknown as { __r: Record<string, number> };
w.__r = { heavyCss: 0, heavyContext: 0, toggleCss: 0 };

function setTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("theme", theme); } catch {}
}
const HeavyCss = memo(function HeavyCss() { w.__r.heavyCss++; return <p style={{ color: "var(--accent)" }}>themed with CSS variables</p>; });
function ToggleCss() {
  w.__r.toggleCss++;
  return <button id="toggle-css" onClick={() => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}>toggle (attribute)</button>;
}

const ThemeContext = createContext<{ theme: string; toggle: () => void }>({ theme: "light", toggle() {} });
function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState("light");
  return <ThemeContext.Provider value={{ theme, toggle: () => setThemeState((t) => (t === "dark" ? "light" : "dark")) }}>{children}</ThemeContext.Provider>;
}
function HeavyContext() {
  const { theme } = useContext(ThemeContext);
  w.__r.heavyContext++;
  return <p>themed with context: {theme}</p>;
}
function ToggleContext() { const { toggle } = useContext(ThemeContext); return <button id="toggle-ctx" onClick={toggle}>toggle (context)</button>; }

createRoot(document.getElementById("root")!).render(
  <>
    <ToggleCss />
    <HeavyCss />
    <ThemeProvider><ToggleContext /><HeavyContext /></ThemeProvider>
  </>,
);
§§§

**What I measured in a browser**
| Check | Result |
|---|---|
| The page loaded with the system in dark mode | §data-theme="dark"§ was already set by the inline script, and the computed colours were the dark ones (background §rgb(11, 16, 32)§) before React ran |
| Toggle by changing the attribute | Background changed to white and the accent colour changed with it; **React render counts stayed at 1, 1, 1** (even after five toggles) |
| Toggle with the theme in React context | The consuming component re-rendered **5 times for 5 toggles**; the component using only CSS variables rendered 0 extra times |
So the attribute approach repaints the whole page by the browser's style engine, and React does not run at all.

**Handling the preference properly**
| Concern | Approach |
|---|---|
| **Three states** | "Light", "Dark" and "System"; store only an explicit choice, and remove the key for System |
| **Follow the system** | §matchMedia("(prefers-color-scheme: dark)")§ and listen for its §change§ event while the choice is System |
| **No flash (FOUC)** | The inline head script above, before any CSS-dependent paint |
| **Persist** | §localStorage§ inside §try/catch§ (it can throw in private mode) |
| **Native controls and scrollbars** | §color-scheme: light dark§ on the root so form controls and scrollbars match |
| **Images and icons** | SVG with §currentColor§, or separate assets with the §picture§ element and a media query |
| **Charts and canvas** | Read the CSS variables with §getComputedStyle§ when drawing, and redraw on theme change |
| **Tailwind** | Use the §dark:§ variant with the attribute or class strategy, and keep tokens as variables |
| **Transitions** | Avoid transitioning every property on theme change; it causes a visible, janky fade |

**Server rendering (Next.js and similar)**
- The server does not know the saved preference if it lives only in §localStorage§. Either use the inline script (and put §suppressHydrationWarning§ on the §html§ element because the attribute differs from the server HTML), or store the choice in a **cookie** so the server can render the correct attribute from the start (no flash and no mismatch, but the page becomes dynamic).
- **Never read §localStorage§ during render** in a component that is server-rendered: the server and client output differ and hydration warns.

**Why not React context for the theme**
A context value that changes re-renders every consumer on every toggle (measured above). It is fine for something that React really needs (for example choosing a different component), but for colours the browser can do the work.

**In this site (PrepHub)**
The theme toggle sets §data-theme§ on the §html§ element, and the code editor view reads that attribute (and watches it with a MutationObserver) to switch its own colours.

**Common mistakes**
- Colours hard-coded in components, so each needs a dark variant.
- Applying the theme in a React effect: a flash of the wrong theme on load.
- Reading §localStorage§ during render (hydration mismatch).
- The theme in context, re-rendering the whole tree on toggle.
- Ignoring the system setting and its changes.
- Forgetting native controls, third-party widgets and screenshots or images.
- Low contrast in one of the themes (check both).

**One-line answer:** colours as CSS variables, theme switched by an attribute on the html element, applied by an inline script before first paint, a light, dark or system preference stored in localStorage or a cookie, and no React state involved in repainting.`,
          ["Why does an inline script in the head prevent the flash?", "How do you support a System option and react to OS changes?", "How do you avoid a hydration mismatch with a stored theme?", "Why not keep the theme in React context?", "How do you theme a chart or a canvas?"], ["react-performance-optimisation", "cross-browser-and-device-consistency-frontend", "accessibility-wcag-compliance-react-frontend", "react-find-and-fix-unnecessary-re-renders"]),
        iq("4. Performance and quality", "client-side-caching-api-retries-and-error-boundaries-design", "How would you design client-side caching, API retries and error boundaries so the app fails gracefully?", "Cache server state by key with a freshness window, retry only transient failures with exponential backoff and jitter (never 4xx or unsafe writes), show errors at the right level with inline messages, query error states with retry, and error boundaries that can reset, and report everything to monitoring.", "HARD", ["Caching", "Retries", "Error boundaries", "Resilience", "TanStack Query", "React"],
`I treat it as three layers. A client cache (a data library such as TanStack Query) stores server responses by key with a freshness window, deduplicates requests and revalidates in the background. Retries are limited to transient failures (network errors, 408, 429, 5xx), use exponential backoff with jitter and honour cancellation, and are never applied blindly to writes. Errors are handled where they happen (inline message and retry), at the route (an error boundary that can reset), and globally, with monitoring behind all of them.`,
`**Layer 1: client-side caching**
| Concept | Meaning | Typical setting |
|---|---|---|
| **Query key** | The identity of the data (§["orders", { status, page }]§) | Includes every input that changes the result |
| **Fresh vs stale** | Fresh data is served without a request; stale data is shown and refetched | §staleTime§ per kind of data (seconds for a feed, minutes for a profile) |
| **Garbage collection** | Unused cache entries are dropped after a time | §gcTime§ (a few minutes) |
| **Deduplication** | Many components asking for the same key share one request | Built in |
| **Background refetch** | On window focus, reconnect or interval | On for live-ish data |
| **Invalidation** | After a mutation, mark related keys stale | §invalidateQueries§ |
| **Optimistic updates** | Show the result first, roll back on failure | For quick, likely-to-succeed actions |
| **Persistence** | Keep the cache in storage for offline start | A persister plugin, with a max age |
Also use **HTTP caching** (§Cache-Control§, §ETag§) for what the browser and CDN can serve, and **never cache** private data in shared caches.

**Layer 2: retries done right**
| Question | Answer |
|---|---|
| **What to retry?** | Network errors, §408§, §429§, §5xx§ (transient) |
| **What not to retry?** | §400§, §401§ (refresh the token instead), §403§, §404§, §422§ (the same request fails again) |
| **How long to wait?** | Exponential backoff (for example 200, 400, 800 ms) with a cap, plus **jitter** (a random wait) so many clients do not retry at the same moment |
| **How many?** | A small number (2 or 3); then show the error |
| **Writes?** | Retry only if the request is idempotent or carries an **idempotency key** |
| **Server hints** | Honour §Retry-After§ on §429§ and §503§ |
| **Cancellation** | Stop retrying when the component unmounts or the user navigates (§AbortSignal§) |
A retry helper (run and verified, with the waits scaled down):
§§§js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// retry only what can succeed later: network errors, 408, 429 and 5xx. Never 4xx like 400, 401, 403, 404.
const defaultShouldRetry = (err) => err.name === "TypeError" || [408, 429].includes(err.status) || err.status >= 500;

async function withRetry(fn, { retries = 3, baseMs = 200, maxMs = 5000, shouldRetry = defaultShouldRetry, signal, onRetry } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      signal?.throwIfAborted();
      return await fn({ attempt, signal });
    } catch (err) {
      if (attempt >= retries || !shouldRetry(err) || signal?.aborted) throw err;
      const cap = Math.min(maxMs, baseMs * 2 ** attempt);           // exponential: 200, 400, 800 ...
      const delay = Math.random() * cap;                           // "full jitter": a random wait up to the cap
      onRetry?.({ attempt: attempt + 1, delay: Math.round(delay), error: err });
      await sleep(delay);
    }
  }
}

const httpError = (status) => Object.assign(new Error("HTTP " + status), { status });
const run = async (label, fn, opts) => {
  let calls = 0; const delays = [];
  try {
    const value = await withRetry(() => fn(++calls), { baseMs: 20, ...opts, onRetry: (r) => delays.push(r.delay) });
    console.log(label.padEnd(30), "-> ok:", value, "| calls:", calls, "| waits (ms):", delays.join(", ") || "none");
  } catch (err) {
    console.log(label.padEnd(30), "-> failed:", err.message, "| calls:", calls, "| waits (ms):", delays.join(", ") || "none");
  }
};

await run("503 twice, then success", (n) => (n < 3 ? Promise.reject(httpError(503)) : Promise.resolve("data")));
await run("404 (not retried)", () => Promise.reject(httpError(404)));
await run("401 (not retried)", () => Promise.reject(httpError(401)));
await run("429 once, then success", (n) => (n < 2 ? Promise.reject(httpError(429)) : Promise.resolve("data")));
await run("always 500 (gives up after 3)", () => Promise.reject(httpError(500)));
await run("network error then success", (n) => (n < 2 ? Promise.reject(new TypeError("fetch failed")) : Promise.resolve("data")));

// the jitter bound: every wait is below the cap for its attempt
let ok = true;
for (let i = 0; i < 1000; i++) for (let attempt = 0; attempt < 4; attempt++) { const cap = Math.min(5000, 200 * 2 ** attempt); const d = Math.random() * cap; if (d >= cap) ok = false; }
console.log("1000 random waits stay under their caps:", ok);

// cancelling stops the retries
const c = new AbortController(); setTimeout(() => c.abort(), 30);
let calls = 0;
await withRetry(() => { calls++; return Promise.reject(httpError(503)); }, { baseMs: 40, retries: 10, signal: c.signal }).catch((e) => console.log("aborted during backoff:", e.name, "| calls before stopping:", calls));
§§§
What it printed: a request that failed with 503 twice succeeded on the third call after two waits; 404 and 401 were **not retried** (one call); a 429 succeeded on the second call; an endpoint that always returned 500 made **4 calls** (the first plus 3 retries) and then failed; a network error succeeded on the retry; 1,000 random waits stayed under their caps; and aborting during the backoff stopped the retries.

**Configuring a data library (a sketch for TanStack Query, not run here)**
§§§tsx
const client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => failureCount < 3 && !(error.status >= 400 && error.status < 500),
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000) * Math.random(),   // backoff with jitter
    },
    mutations: { retry: false },    // do not repeat writes unless they are idempotent
  },
});
§§§

**Layer 3: errors at the right level**
| Level | What it handles | Example |
|---|---|---|
| **Inline** | One field or one widget | "Could not load comments" with a Retry button; the rest of the page works |
| **Query state** | A single request | §isError§, show the message, §refetch§ |
| **Route or section error boundary** | Rendering errors and errors thrown to the boundary | A fallback for that part of the screen, reset when the user navigates or presses "Try again" |
| **Global boundary** | Anything unexpected | A friendly page, the error reported to monitoring |
- **An error boundary catches errors during rendering, in lifecycle methods and in constructors of its children.** It does **not** catch errors in event handlers, asynchronous code (promises, timers) or the boundary itself; handle those with §try/catch§ or by setting state (or by throwing from state so the boundary sees it).
- **Reset:** give the fallback a "Try again" that resets the boundary (and the failed query) instead of requiring a reload; reset automatically when a key such as the route changes.
- **Report:** send the error and component stack to monitoring (Sentry or similar) with the request id.
- **Messages:** say what happened and what the user can do, without technical details; keep the details for the logs.

**Putting them together**
A page requests data through the cache. A transient failure is retried quietly with backoff; if it still fails, the widget shows an error and a Retry button; a rendering bug is caught by the nearest boundary, which shows a fallback and reports the error; stale cached data can still be shown with a "could not refresh" notice when the network is down.

**Common mistakes**
- Retrying everything, including 4xx and non-idempotent POSTs (duplicate orders).
- Retry storms: no backoff, no jitter, no cap.
- Retrying a request the user has already cancelled.
- One global error boundary for the whole app, so one failed widget blanks the page.
- Expecting an error boundary to catch an error in an event handler or a promise.
- Caching an error as if it were data, or caching private data in a shared cache.
- A cache with no invalidation after writes.

**One-line answer:** a keyed client cache with freshness windows and invalidation, retries only for transient failures with backoff, jitter and cancellation (writes only when idempotent), and layered error handling (inline retry, resettable error boundaries, a global fallback) with monitoring.`,
          ["Which errors should you retry and which not?", "Why add jitter to the backoff?", "What does an error boundary not catch?", "How do you keep a retried POST from creating two orders?", "How do you decide the staleTime for a query?"], ["error-boundaries", "api-calls-and-race-conditions-in-react", "react-axios-interceptor-token-refresh", "abortcontroller-cancel-requests-and-async-race-conditions", "context-vs-redux-zustand-react-query"]),
        iq("4. Performance and quality", "accessibility-wcag-compliance-react-frontend", "How would you ensure accessibility (a11y) and WCAG compliance in your frontend application?", "Target WCAG 2.2 level AA: start from semantic HTML, make everything keyboard-operable with visible focus and managed focus, label and describe controls (ARIA only when needed), meet contrast and zoom rules, and check with automated tools, manual keyboard and screen reader testing, and a CI gate.", "HARD", ["Accessibility", "WCAG", "ARIA", "React", "Keyboard", "Testing"],
`I target WCAG 2.2 level AA and build it in from the start: semantic HTML first, everything reachable and operable with a keyboard with a visible focus and sensible focus management, every control labelled, ARIA only where HTML cannot express the meaning, enough contrast and support for zoom and reduced motion. I verify with automated checks in the editor and CI (eslint jsx-a11y, axe), manual keyboard and screen reader testing, and an accessibility review in design and pull requests.`,
`**The four principles (POUR)**
| Principle | Meaning | Examples |
|---|---|---|
| **Perceivable** | Users can perceive the content | Text alternatives for images, captions, enough contrast, content that does not rely on colour alone |
| **Operable** | Users can operate the interface | Everything works with a keyboard, no keyboard traps, enough time, no seizure-causing flashes, visible focus, big enough targets |
| **Understandable** | Content and behaviour are clear | Labels and instructions, clear error messages, consistent navigation, language set |
| **Robust** | Works with assistive technology | Valid, semantic markup; names, roles and states exposed correctly |
WCAG has levels A, AA and AAA. **AA** is the normal legal and contractual target; 2.2 adds rules such as a minimum target size and visible focus that is not obscured.

**What to build into every component**
| Area | Do this |
|---|---|
| **Semantics** | Use §button§ for actions, §a§ for navigation, §label§ with inputs, headings in order, landmarks (§header§, §nav§, §main§, §footer§), lists for lists. A §div§ with §onClick§ is not a button |
| **Keyboard** | Tab reaches every interactive element in a logical order; Enter and Space activate buttons; Escape closes dialogs; arrow keys inside composite widgets; no traps; a "skip to content" link |
| **Focus** | A clearly visible focus indicator (do not remove outlines without a replacement); move focus into a dialog when it opens and back to the trigger when it closes; on a route change move focus to the new page heading |
| **Names and labels** | Every control has an accessible name (§label§, §aria-label§, §aria-labelledby§); icon-only buttons need one; images have §alt§ (empty for decorative) |
| **ARIA** | Only when native HTML cannot do it; the first rule of ARIA is "do not use ARIA if a native element works"; keep roles, states and properties in sync (§aria-expanded§, §aria-invalid§, §aria-describedby§) |
| **Forms** | Visible labels, errors tied to inputs (§aria-describedby§ and §aria-invalid§), error summary, correct §type§ and §autocomplete§ values, no placeholder-only labels |
| **Live updates** | §role="status"§ or §aria-live="polite"§ for non-urgent messages (toasts, results count), §role="alert"§ for urgent errors; do not announce every tick of fast data |
| **Colour and contrast** | At least 4.5:1 for normal text, 3:1 for large text and for UI components and focus indicators; never colour alone (add an icon or text) |
| **Zoom and reflow** | Works at 200 percent zoom and reflows at a 320 CSS pixel width without horizontal scrolling; use relative units |
| **Motion** | Respect §prefers-reduced-motion§; allow pausing of moving content |
| **Target size** | Touch targets of at least 24 by 24 CSS pixels (WCAG 2.2), larger is better |
| **Media** | Captions for video, transcripts for audio |

**React-specific practices**
- **§eslint-plugin-jsx-a11y§** catches missing alt text, invalid ARIA, click handlers on non-interactive elements.
- **§useId§** to connect a label, a hint and an error message to an input.
- **Refs and §focus()§** for focus management; the native §dialog§ element with §showModal()§ (or a well-tested library such as Radix or React Aria) gives focus trapping, Escape handling and inert background.
- **Route announcements** in single-page apps: update §document.title§ and move focus (or use a live region) so screen reader users know the page changed.
- **Fragments and semantic wrappers**, not extra §div§ layers that break lists and tables.
- **Component library:** build accessible primitives once (button, dialog, menu, tabs, combobox) and reuse them.
- Examples in this list: the OTP input uses a labelled group and per-box labels, the star rating is a §role="slider"§ with arrow keys, and the toast uses §role="status"§ and §role="alert"§.

**An accessible field and a dialog trigger (illustrations, not run here)**
§§§tsx
function EmailField({ error }: { error?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>Email</label>
      <input id={id} type="email" autoComplete="email" aria-invalid={!!error} aria-describedby={error ? id + "-error" : undefined} />
      {error && <p id={id + "-error"} role="alert">{error}</p>}
    </div>
  );
}
§§§

**How to verify (a process, not a one-off)**
| Check | What it finds | Notes |
|---|---|---|
| **Linting** (§jsx-a11y§) | Missing labels and invalid ARIA while coding | Cheap and early |
| **Automated tests** (axe-core with Jest, Playwright, Storybook, Lighthouse) | Many structural and contrast problems | Catches only part of the issues: it cannot judge whether alt text makes sense or focus order is logical |
| **Keyboard-only pass** | Missing focus styles, traps, wrong order | Unplug the mouse for ten minutes per feature |
| **Screen reader pass** (NVDA, VoiceOver, TalkBack) | Wrong names, missing announcements | Test key flows, not every page |
| **Zoom and reflow, high contrast, reduced motion** | Layout and contrast failures | Use browser settings |
| **Design review** | Contrast, target size and states before code exists | Put it in the definition of done |
| **CI gate and an accessibility statement** | Regressions; accountability | Fail the build on new critical violations |
| **Users with disabilities** | What tools cannot | The best source of truth |

**Common mistakes**
- Clickable §div§ elements and missing keyboard support.
- Removing the focus outline.
- Placeholder text used as the only label.
- ARIA that contradicts the native semantics, or §aria-hidden§ on focusable content.
- Colour as the only signal (red text for an error).
- Modals that do not trap or restore focus.
- Announcing every update with a live region.
- Relying on an automated score alone.

**One-line answer:** aim for WCAG 2.2 AA by using semantic HTML, full keyboard operation with visible and managed focus, labelled controls with ARIA only where needed, sufficient contrast and zoom support, and verify with jsx-a11y, axe in CI, manual keyboard and screen reader testing.`,
          ["What is the first rule of ARIA?", "How do you manage focus when a modal opens and closes?", "What can automated accessibility tools not catch?", "How would you make a custom dropdown accessible?", "How do you announce a route change in a single-page app?"], ["react-machine-coding-otp-input-paste-keyboard", "react-machine-coding-star-rating-half-star", "react-machine-coding-toast-notification-system", "dynamic-theming-light-dark-mode-react", "controlled-vs-uncontrolled"]),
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
        iq("5. Routing, auth and framework", "react-router-basics-routes-links-params", "What is React Router, and how do you use it?", "A client-side routing library: you map URL paths to components, navigate with Link without a page reload, and read params and nested routes with hooks.", "EASY", ["React Router", "Routing", "React"],
`React Router is the standard client-side routing library for React: you declare which component renders for which URL path, navigate with Link or useNavigate without a full page reload, and read dynamic parts of the URL with useParams. Nested routes render children inside a parent layout through Outlet, and protected routes are a layout route that redirects when the user is not signed in.`,
`**The pieces (run and verified with React Router 7 and a memory router)**
§§§jsx
import { MemoryRouter, Routes, Route, Navigate, Outlet, useParams, Link } from "react-router";

function Protected({ user }) {
  return user ? <Outlet /> : <Navigate to="/login" replace />;   // layout route: gate its children
}
const Post = () => <h1>post {useParams().id}</h1>;

<MemoryRouter initialEntries={["/posts/7"]}>     // BrowserRouter in a real app
  <Routes>
    <Route path="/login" element={<p>login page</p>} />
    <Route element={<Protected user={user} />}>
      <Route path="/posts/:id" element={<Post />} />
    </Route>
    <Route path="*" element={<p>not found</p>} />
  </Routes>
</MemoryRouter>
§§§
Results: signed out, §/posts/7§ rendered the login page; signed in, it rendered "post 7".

**Core concepts**
| Concept | What it is |
|---|---|
| Router (§BrowserRouter§, §createBrowserRouter§) | Listens to the History API and provides routing context |
| §Routes§ and §Route§ | Path to element mapping; the best match wins |
| §Link§ and §NavLink§ | Navigate without a reload; NavLink knows when it is active |
| §useNavigate§ | Navigate from code (after a form submit) |
| §useParams§, §useSearchParams§ | Read §:id§ and §?page=2§ |
| §Outlet§ | Where a child route renders inside a parent layout |
| §*§ route | Not found page |
| Data APIs (loaders and actions) | Fetch before render and handle mutations in the route definition (data routers) |

**How it works**
The browser URL changes through the **History API** (§pushState§), no document request is made, and the router re-renders the matching tree. For a refresh or direct link to §/posts/7§, **the server must return the app's HTML** for any path (a fallback to §index.html§), otherwise you get a 404.

**Protected routes**
A layout route that checks authentication and renders §<Outlet />§ or §<Navigate to="/login" />§, and passes the original location so you can return after login. The real security is the **API**; the route guard only hides screens.

**React Router vs Next.js routing**
React Router is configuration in code and client-side; Next.js App Router is the **file system** and also covers server rendering, layouts, loading and error files. In PrepHub the router is Next.js; React Router is what you meet in plain React (Vite) projects.

**Common mistakes**
- Using §<a href>§ for internal links (full page reload).
- Forgetting the server fallback, so a refresh gives 404.
- Treating the client route guard as security.
- Not resetting scroll or focus on navigation.
- Reading §useParams§ values as numbers (they are strings).

**One-line answer:** declare path to component, navigate with Link, read params with hooks, nest layouts with Outlet, and gate with a layout route.`,
          ["Why must the server return index.html for deep links in a single-page app?", "What is the difference between Link and a normal anchor?", "How do you implement a protected route and return the user after login?", "What does Outlet do?", "How is React Router different from Next.js routing?"], ["react-protected-routes-rbac", "react-axios-interceptor-token-refresh", "react-18-19-new-features"]),
        iq("5. Routing, auth and framework", "suspense-and-concurrent-rendering-in-react", "What are Suspense and concurrent rendering?", "Suspense declares a loading boundary for code or data that is not ready; concurrent rendering lets React prepare updates in the background so urgent ones, such as typing, are not blocked.", "HARD", ["Suspense", "Concurrent rendering", "useTransition", "React 18"],
`Suspense lets a component say 'I am not ready' (lazy code, or data through a Suspense-enabled library or framework) and shows a fallback from the nearest boundary until it is ready. Concurrent rendering is React's ability to work on an update without blocking the screen and to interrupt it for something more urgent; useTransition and useDeferredValue mark updates as non-urgent so typing stays responsive while a heavy result renders.`,
`**Suspense**
§§§jsx
<Suspense fallback={<Skeleton />}>
  <Comments />          // may suspend: lazy(), a data library, or a Server Component stream
</Suspense>
§§§
- A component that is **not ready** suspends; React shows the fallback of the **nearest** boundary above it and keeps the rest of the page.
- Boundaries can be **nested** to reveal parts as they arrive (a shell first, details later).
- With **streaming SSR** (Next.js) the server sends the shell and streams the suspended parts when they resolve.
- It is a mechanism, not a fetching library: data must come from something that supports it (TanStack Query with suspense, Relay, Server Components, the §use§ API).

**Concurrent rendering**
Before React 18 a render was one uninterrupted job. Now React can **start rendering, pause, throw it away and restart** with newer input, because render is pure. It enables:
| Feature | What it does |
|---|---|
| §useTransition§ | Marks a state update as non-urgent and gives you an §isPending§ flag |
| §useDeferredValue§ | Gives you a lagging copy of a value for the heavy part |
| Automatic batching | Several updates in one event or promise become one render |
| Suspense for transitions | Keeps the old UI while the new one loads, instead of the fallback |

**A transition, measured**
§§§jsx
const [input, setInput] = useState("");
const [q, setQ] = useState("");
const [pending, start] = useTransition();

<input value={input} onChange={(e) => {
  setInput(e.target.value);                  // urgent: the input updates at once
  start(() => setQ(e.target.value));         // non-urgent: the list may lag
}} />
§§§
I logged each render while typing "a": §{input: "", q: "", pending: false}§, then §{input: "a", q: "", pending: true}§ (the input already shows the letter while the list still has the old query), then §{input: "a", q: "a", pending: false}§.

**Transition vs debounce**
Debounce delays the work by time; a transition starts it immediately but lets urgent updates go first and can **interrupt** it. They solve different problems and can be combined.

**Gotchas**
- Rendering must stay **pure** (Strict Mode renders twice in development to check).
- A transition does not make a slow render faster; it keeps input responsive.
- If an update inside a transition suspends, React keeps the old UI instead of the fallback (that is the point).
- Do not put a controlled input's own state in a transition; the input must stay urgent.

**Real-time example (PrepHub)**
Public pages use Suspense boundaries so the static shell appears instantly and the personalised part (the signed-in staff edit link) streams in behind a §<Suspense fallback={null}>§. In an admin table with a big search list, typing would use §useTransition§ for the filtered result.

**Common mistakes**
- Wrapping the whole app in one Suspense (everything flashes).
- Expecting Suspense to fetch data by itself.
- Using a transition for an update the user must see immediately.
- Side effects during render, which break under interruption.

**One-line answer:** Suspense is where React waits; concurrent rendering is how React stays responsive while it works, with transitions marking what can wait.`,
          ["What happens to a component that suspends?", "What is the difference between useTransition and useDeferredValue?", "How is a transition different from debouncing?", "Why must render be pure for concurrent rendering?", "How does Suspense work with streaming server rendering?"], ["react-18-19-new-features", "react-lazy-loading-and-code-splitting", "react-find-and-fix-unnecessary-re-renders"]),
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

import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started";
const G2 = "2. Building the UI";
const G3 = "3. State and events";
const G4 = "4. Hooks";
const G5 = "5. Data, forms and errors";
const G6 = "6. Structuring an app";
const G7 = "7. Quality and performance";
const G8 = "8. React in PrepHub";

/** React from zero, in learning order. The list order is the reading order; `group` is the stage heading. */
export const reactBasics: CategoryDef[] = [
  {
    slug: "react",
    name: "React",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn React from the basics, in order, then see how the PrepHub web app uses it.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "what-is-react", "What is React?", "A JavaScript library for building user interfaces from components.", ["Basics"],
`**React** is a JavaScript library for building user interfaces. You describe **what the screen should look like for the current data**, and React works out how to update the page when that data changes.

Three ideas run through everything:
- **Components**: the UI is built from small, reusable pieces (a button, a card, a whole page), each a function that returns what to show.
- **Declarative**: you do not write "find this element and change its text". You write "given this data, the UI is this", and React does the updating.
- **One-way data flow**: data flows **down** from parent to child as props; changes flow **up** through functions.

React is only the view layer. Routing, data fetching and bundling come from other tools; a framework such as **Next.js** bundles those choices for you.`, 3),
          lesson(G1, "setting-up-a-react-project", "Setting up a React project", "Vite for a client-side app, or Next.js for a full framework.", ["Basics", "Tooling"],
`You need Node.js, then a starter:

§§§bash
npm create vite@latest my-app -- --template react-ts   # a fast client-side app
cd my-app && npm install && npm run dev
§§§

Or choose **Next.js** (§npx create-next-app@latest§) when you want routing, server rendering and an API in one framework. For learning the core ideas, Vite is the simplest.

A Vite project: §index.html§ (one page), §src/main.tsx§ (starts React), §src/App.tsx§ (your first component). The starter's entry file mounts the app:

§§§tsx
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);
§§§

Prefer **TypeScript** (§react-ts§): props and state get checked, which catches mistakes early.`, 3),
          lesson(G1, "jsx-basics", "JSX: HTML-like syntax in JavaScript", "What JSX is and the rules that trip beginners up.", ["Basics", "JSX"],
`**JSX** lets you write markup inside JavaScript. It is not HTML: a build tool turns it into plain JavaScript calls.

§§§tsx
const name = "Ada";
const element = (
  <section className="card">
    <h1>Hello, {name}!</h1>
    <p>2 + 2 = {2 + 2}</p>
    <img src={photoUrl} alt="Profile" />
  </section>
);
§§§

The rules:
- Put JavaScript in **curly braces**: §{name}§, §{items.length}§.
- A component returns **one root** element; wrap siblings in a **fragment** (§<>…</>§).
- Use **§className§** (not §class§) and **§htmlFor§** (not §for§); attributes are camelCase (§onClick§, §tabIndex§).
- **Every tag must be closed**: §<img />§, §<br />§.
- Components start with a **capital letter** (§<Card />§); lowercase means a built-in HTML tag.
- JSX **escapes** values by default, which protects against XSS.`, 4),
          lesson(G1, "components-and-props", "Components and props", "Functions that return UI, configured by their inputs.", ["Components", "Props"],
`A **component** is a function that returns JSX. **Props** are its inputs, passed like HTML attributes.

§§§tsx
type GreetingProps = { name: string; excited?: boolean };

function Greeting({ name, excited = false }: GreetingProps) {
  return <p>Hello, {name}{excited ? "!" : "."}</p>;
}

export default function App() {
  return (
    <>
      <Greeting name="Ada" excited />
      <Greeting name="Linus" />
    </>
  );
}
§§§

Props are **read-only**: a component must never change its own props. To show something different, the parent passes different props.

Keep components **small and single-purpose**, and name them clearly. If a component is hard to name, it probably does too much.`, 4, ["state-vs-props"]),

          // ------------------------------------------------------------------ 2. Building the UI
          lesson(G2, "children-and-composition", "Children and composition", "Build bigger pieces by nesting components, not by inheritance.", ["Components", "Props"],
`Whatever you put between a component's tags arrives as the special prop **§children§**. This lets you build **wrappers**.

§§§tsx
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

<Card title="Profile"><p>Name: Ada</p></Card>
§§§

React favours **composition** over inheritance: combine small components, pass content through §children§ or props (a §footer§ prop can even receive JSX). This keeps layout components (Card, Modal, Page) separate from the content they hold.`, 3),
          lesson(G2, "conditional-rendering", "Conditional rendering", "Showing different UI depending on data.", ["Components", "JSX"],
`In JSX you use ordinary JavaScript to decide what appears:

§§§tsx
function Inbox({ messages, loading }: { messages: string[]; loading: boolean }) {
  if (loading) return <p>Loading…</p>;                       // early return
  return (
    <div>
      {messages.length === 0 ? <p>No messages</p> : <List items={messages} />}   {/* ternary */}
      {messages.length > 10 && <p>You have a lot of mail</p>}                    {/* && */}
    </div>
  );
}
§§§

Gotcha: §{count && <X />}§ renders a literal **0** when §count§ is 0, because 0 is a valid thing to render. Write §{count > 0 && <X />}§ instead.

§null§, §undefined§, §false§ and §true§ render nothing, which is why returning §null§ hides a component.`, 3),
          lesson(G2, "react-keys-and-lists", "Rendering lists and keys", "map() over data, with a stable key for each item.", ["Components", "Lists"],
`Render a list by mapping data to elements:

§§§tsx
function TodoList({ todos }: { todos: { id: number; text: string }[] }) {
  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
§§§

The **§key§** tells React which item is which between renders, so it can reorder, add and remove items without rebuilding everything or mixing up their state.

Rules for keys: **unique among siblings**, **stable** (the same item keeps the same key) and taken from the data (an id). **Do not use the array index** when the list can be reordered, filtered or edited: state would stick to the wrong rows. Keys are not passed as a prop.`, 4, ["keys-in-lists"]),
          lesson(G2, "handling-events", "Handling events", "onClick, onChange and onSubmit.", ["Events"],
`Attach handlers with camelCase props and **pass a function**, do not call it.

§§§tsx
function SaveButton() {
  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    console.log("clicked", event.currentTarget);
  }
  return <button onClick={handleClick}>Save</button>;     // handleClick, not handleClick()
}
§§§

- §onChange§ on inputs, §onSubmit§ on forms (call §event.preventDefault()§ to stop the page reloading), §onKeyDown§, §onFocus§ and so on.
- To pass arguments, wrap it: §onClick={() => remove(item.id)}§.
- React's events are **synthetic**: the same API in every browser, attached efficiently near the root.

Handlers run **after** rendering, in response to the user. They are where you change state.`, 3),
          lesson(G2, "styling-react", "Styling components", "CSS files, CSS modules, Tailwind and inline styles.", ["Styling"],
`Common ways to style React:

- **Plain CSS** with §className§: simple, but class names are global.
- **CSS Modules** (§Button.module.css§): class names are scoped to the component automatically.
- **Utility CSS (Tailwind)**: small classes in the markup (§className="rounded-lg px-3"§), built into plain CSS at build time, which works well with server rendering.
- **CSS-in-JS** (styled-components, Emotion): styles written in JavaScript; powerful, but adds run-time work and needs extra setup with Server Components.
- **Inline §style§** objects: fine for values computed in JavaScript (§style={{ width: percent + "%" }}§), not for general styling.

Whatever you choose, centralise colours and spacing as **design tokens** (CSS variables) so a theme change happens in one place.`, 3),

          // ------------------------------------------------------------------ 3. State and events
          lesson(G3, "usestate-basics", "State with useState", "Data that changes over time and re-renders the component.", ["State", "Hooks"],
`Props come from outside; **state** is data a component remembers itself. §useState§ gives you the current value and a setter.

§§§tsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);        // initial value: 0
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
§§§

Calling the setter **schedules a re-render** with the new value. Ordinary variables do not work, because they reset on every render and changing them does not trigger one.

Each component instance has its **own** state: two §<Counter />§ count separately. State is **private** to the component, and it resets when the component is removed from the screen.`, 4, ["state-vs-props"]),
          lesson(G3, "state-updates-and-immutability", "Updating state correctly", "Snapshots, functional updates and never mutating.", ["State"],
`**State is a snapshot.** Inside one render, the value never changes, even after you call the setter:

§§§tsx
function handleClick() {
  setCount(count + 1);
  setCount(count + 1);   // still uses the same old count: the result is +1, not +2
}
§§§

When the new value depends on the old one, pass a **function**:

§§§tsx
setCount((c) => c + 1);   // always based on the latest value
setCount((c) => c + 1);   // now it really is +2
§§§

**Never mutate** objects or arrays in state. Create new ones:

§§§tsx
setTodos([...todos, newTodo]);                              // add
setTodos(todos.filter((t) => t.id !== id));                 // remove
setTodos(todos.map((t) => (t.id === id ? { ...t, done: true } : t)));   // change one
setUser({ ...user, name: "Ada" });                          // object update
§§§

React compares by reference; a mutated array is "the same array", so nothing re-renders.`, 5),
          lesson(G3, "how-react-renders", "How rendering works: render, commit, re-render", "What triggers an update and what React does about it.", ["Rendering", "State"],
`Every visible update goes through the same steps:

1. **Trigger**: the first render, or a **state change** (also: a parent re-rendered).
2. **Render**: React **calls your component function** to find out what the UI should be. This must be a **pure** calculation: same props and state in, same JSX out, no side effects.
3. **Commit**: React compares the new result with the previous one (**reconciliation**) and updates only the real DOM nodes that differ.

Consequences you will rely on:
- A re-render just means "call the function again". It is usually cheap, and it is not the same as touching the DOM.
- When a component re-renders, its **children re-render too** (unless memoised).
- State updates are **batched**: several setter calls in one event cause one re-render.
- In development, **Strict Mode** renders twice on purpose to expose impure code.`, 5, ["virtual-dom-reconciliation"]),
          lesson(G3, "lifting-state-up", "Lifting state up", "When two components need the same data, move it to their parent.", ["State"],
`If two sibling components must stay in sync, **do not copy** the data into both. Move it to their **closest common parent**, which passes it down as props, with a function to change it.

§§§tsx
function Parent() {
  const [query, setQuery] = useState("");
  return (
    <>
      <SearchBox value={query} onChange={setQuery} />
      <Results query={query} />
    </>
  );
}
§§§

Principles:
- Keep **one source of truth** for each piece of data.
- Keep state **as low as possible**, only as high as the components that need it.
- **Do not store what you can calculate**: derive it while rendering (§const visible = items.filter(...)§) instead of keeping a second state that can drift out of sync.

If lifting means passing props through many layers, consider Context (stage 4) or composition.`, 4),
          lesson(G3, "controlled-forms-basics", "Forms and controlled inputs", "Keep the input's value in state.", ["Forms", "State"],
`A **controlled input** takes its value from state and reports changes, so React is the single source of truth.

§§§tsx
function SignupForm() {
  const [email, setEmail] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();                     // stop the browser reloading the page
    console.log("submit", email);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit">Join</button>
    </form>
  );
}
§§§

Always pair a label with its input (§htmlFor§ and §id§) for accessibility. Validate on the client for a good experience, but **always validate on the server** too. For forms with many fields, a library such as **react-hook-form** avoids writing state for each input (stage 5).`, 4, ["controlled-vs-uncontrolled"]),

          // ------------------------------------------------------------------ 4. Hooks
          lesson(G4, "rules-of-hooks", "What hooks are, and the two rules", "Functions that let components use React features.", ["Hooks"],
`**Hooks** are functions whose names start with §use§ (§useState§, §useEffect§, §useRef§…). They let a function component use state, side effects, context and more.

Two rules, enforced by the ESLint plugin:
1. **Only call hooks at the top level** of a component or custom hook: never inside conditions, loops or nested functions. React identifies hooks by the **order** they are called in, so the order must be the same on every render.
2. **Only call hooks from React functions**: components and other hooks, not ordinary functions.

If you want a hook "sometimes", call it always and **branch inside it**, or split the conditional part into its own component.`, 3),
          lesson(G4, "useeffect-basics", "Side effects with useEffect", "Run code that reaches outside React, after rendering.", ["Hooks", "Effects"],
`Rendering must be pure, but apps also need **side effects**: subscribe to something, start a timer, change the page title, talk to a server. Put them in **§useEffect§**, which runs **after** the component appears on screen.

§§§tsx
import { useEffect, useState } from "react";

function Clock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);   // start
    return () => clearInterval(id);                           // cleanup
  }, []);                                                      // dependencies

  return <p>{now.toLocaleTimeString()}</p>;
}
§§§

- The **dependency array** says when to re-run: §[]§ = once after the first render, §[a, b]§ = when §a§ or §b§ changed, no array = after every render.
- The returned **cleanup** function runs before the next run and when the component disappears. Always clean up subscriptions, timers and listeners.
- Do not use effects for things you can compute while rendering or do in an event handler.`, 5, ["useeffect-cleanup"]),
          lesson(G4, "effect-dependencies", "Effect dependencies and common mistakes", "Why the array matters, and how infinite loops happen.", ["Hooks", "Effects"],
`The rule: **list every reactive value the effect uses** (props, state, values derived from them). The linter (§react-hooks/exhaustive-deps§) checks this for you. Leaving something out causes **stale values**.

Typical bugs:
- **Infinite loop**: the effect sets state that is in its own dependencies, or depends on an **object or function created during render** (a new one every time).
- **Stale closure**: the effect captured an old value because the dependency was missing.
- **Race condition** when fetching: a slow earlier request finishes after a later one. Cancel or ignore it in the cleanup:

§§§tsx
useEffect(() => {
  let ignore = false;
  fetch("/api/user/" + id)
    .then((r) => r.json())
    .then((user) => { if (!ignore) setUser(user); });
  return () => { ignore = true; };      // a newer id arrived: drop the old answer
}, [id]);
§§§

Fixes: move the object or function **inside** the effect, memoise it, or reconsider whether you need an effect at all.`, 5),
          lesson(G4, "useref-basics", "useRef: values that do not re-render, and DOM access", "A box that keeps its value between renders.", ["Hooks", "Refs"],
`§useRef§ returns an object with a **§.current§** property that React keeps between renders. Changing it does **not** re-render.

Two uses:

§§§tsx
// 1. Reach a DOM element
const inputRef = useRef<HTMLInputElement>(null);
<input ref={inputRef} />
<button onClick={() => inputRef.current?.focus()}>Focus</button>

// 2. Remember something without re-rendering (a timer id, the previous value)
const timerId = useRef<number | null>(null);
§§§

Rule: **do not read or write §ref.current§ while rendering**; do it in event handlers and effects. If the screen should change when the value changes, use state, not a ref.`, 3),
          lesson(G4, "usereducer-basics", "useReducer for complex state", "One function describes every way the state can change.", ["Hooks", "State"],
`When state has several related fields or many kinds of updates, §useReducer§ keeps the logic in one place.

§§§tsx
type Action = { type: "add"; text: string } | { type: "toggle"; id: number } | { type: "clear" };

function reducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case "add":    return [...state, { id: Date.now(), text: action.text, done: false }];
    case "toggle": return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "clear":  return [];
  }
}

const [todos, dispatch] = useReducer(reducer, []);
dispatch({ type: "add", text: "Learn React" });
§§§

The reducer is a **pure function** (old state + action = new state), easy to test and to reason about. Use §useState§ for simple values and §useReducer§ when updates get tangled. It is the same idea as Redux, at component scale.`, 4),
          lesson(G4, "usecontext-basics", "Context: sharing data without prop drilling", "Make a value available to a whole subtree.", ["Hooks", "Context"],
`Passing a prop through five layers just to reach one component is **prop drilling**. **Context** makes a value available to everything below a Provider.

§§§tsx
const ThemeContext = createContext<"light" | "dark">("light");

function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Page />
    </ThemeContext.Provider>
  );
}

function Button() {
  const theme = useContext(ThemeContext);       // reads the nearest Provider's value
  return <button className={theme}>OK</button>;
}
§§§

Good for **rarely-changing, widely-needed** data: the signed-in user, the theme, the language. Every consumer re-renders when the value changes, so do not put fast-changing state in one big context (split contexts or memoise the value).

Wrap §useContext§ in a small custom hook (§useAuth()§) that also throws a clear error if used outside the Provider.`, 4, ["context-vs-redux-zustand-react-query"]),
          lesson(G4, "memoization-basics", "memo, useMemo and useCallback", "Skip work only when it is measurably slow.", ["Hooks", "Performance"],
`- **§React.memo(Component)§**: skip re-rendering when its props are **shallowly equal** to last time.
- **§useMemo(() => compute(a), [a])§**: remember an **expensive calculation** until its inputs change.
- **§useCallback(fn, [deps])§**: remember a **function** so its identity stays the same (useful when passing it to a memoised child or an effect's dependencies).

Do **not** wrap everything. Memoising costs memory and comparison time, and most renders are cheap. The order is: measure with the React Profiler, find the slow part, then memoise it. A few cases where it matters: expensive calculations, long lists of memoised rows, and stable references needed by effects.

(The React Compiler, a build-time tool, can add much of this automatically.)`, 4, ["memo-usememo-usecallback"]),
          lesson(G4, "custom-hooks-basics", "Writing your own hooks", "Reuse stateful logic between components.", ["Hooks"],
`When two components repeat the same state-plus-effect pattern, extract a **custom hook**: a function whose name starts with §use§ that calls other hooks.

§§§tsx
function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

const query = useDebouncedValue(searchText);   // use it like any hook
§§§

A custom hook shares **logic**, not state: each component that calls it gets its **own** copy of the state. Typical hooks: §useLocalStorage§, §useOnlineStatus§, §useMediaQuery§, §useDebouncedValue§.`, 4, ["custom-hooks"]),

          // ------------------------------------------------------------------ 5. Data, forms and errors
          lesson(G5, "fetching-data-in-react", "Fetching data", "Loading, error and success states, and the traps of fetching in effects.", ["Data fetching", "Effects"],
`Fetching on the client usually follows one pattern:

§§§tsx
function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/users", { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(setUsers)
      .catch((e) => { if (e.name !== "AbortError") setError(e.message); })
      .finally(() => setLoading(false));
    return () => controller.abort();          // cancel when the component goes away
  }, []);

  if (loading) return <p>Loading…</p>;
  if (error) return <p role="alert">{error}</p>;
  return <ul>{users.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;
}
§§§

Every request has **three states**: loading, error, data. Handling all three, plus cancelling and caching, is a lot of code to repeat, which is why most apps use a data library (next lesson) or fetch on the **server** (stage 6).`, 5),
          lesson(G5, "tanstack-query", "Server state with TanStack Query", "Caching, refetching and invalidation done for you.", ["Data fetching", "TanStack Query"],
`**Server state** (data that lives on the server and you borrow) is different from **UI state** (is this menu open?). **TanStack Query** manages server state: caching, de-duplication, background refetching, retries and loading/error flags.

§§§tsx
const { data, isLoading, error } = useQuery({
  queryKey: ["users", page],                    // the cache key: change it, get new data
  queryFn: () => fetch("/api/users?page=" + page).then((r) => r.json()),
});

const queryClient = useQueryClient();
const rename = useMutation({
  mutationFn: (v: { id: string; name: string }) => api.patch("/users/" + v.id, v),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),   // refetch the list
});
§§§

The mental model: **queries read, mutations write, and a successful mutation invalidates the queries it affected**, so every screen showing that data refreshes. For long feeds use §useInfiniteQuery§ (page by page, with a cursor).`, 5),
          lesson(G5, "forms-with-react-hook-form", "Forms with react-hook-form and Zod", "Less code, fewer re-renders, one schema for validation.", ["Forms", "Validation"],
`**react-hook-form** registers inputs as **uncontrolled**, so typing does not re-render the whole form, and it tracks errors and the submitting state for you. Pair it with **Zod** to describe the rules once.

§§§tsx
const schema = z.object({ email: z.string().email("Enter a valid email"), age: z.coerce.number().min(18) });
type Values = z.infer<typeof schema>;

function SignupForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  return (
    <form onSubmit={handleSubmit(async (values) => { await api.post("/signup", values); })}>
      <input {...register("email")} />
      {errors.email && <p role="alert">{errors.email.message}</p>}
      <button disabled={isSubmitting}>Sign up</button>
    </form>
  );
}
§§§

Use §Controller§ for components that are not plain inputs (custom selects, tag pickers). Map errors returned by the server onto fields with §setError§.`, 5),
          lesson(G5, "error-boundaries-in-practice", "Handling errors in the UI", "Error boundaries for rendering errors, try/catch for the rest.", ["Errors"],
`Where each kind of error is handled:

- **Errors in event handlers and async code**: ordinary §try/catch§ (or the §error§ state from your data library). React does not catch these for you.
- **Errors while rendering**: an **error boundary** catches them below it and shows a fallback instead of a blank page.

§§§tsx
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { logToService(error); }
  render() { return this.state.failed ? <p>Something went wrong.</p> : this.props.children; }
}
§§§

Boundaries must be class components (or come from a library such as §react-error-boundary§). Place several: one around the app, others around risky widgets, so one failure does not take down the page. In Next.js, an §error.tsx§ file is a boundary for its route.`, 4, ["error-boundaries"]),
          lesson(G5, "suspense-and-lazy-loading", "Suspense and code splitting", "Show a fallback while something loads.", ["Performance", "Suspense"],
`**Suspense** lets a part of the tree **wait** (for code or data) and show a fallback meanwhile.

§§§tsx
const Chart = lazy(() => import("./Chart"));     // downloaded only when first rendered

function Dashboard() {
  return (
    <Suspense fallback={<p>Loading chart…</p>}>
      <Chart />
    </Suspense>
  );
}
§§§

§React.lazy§ plus dynamic §import()§ is **code splitting**: heavy, rarely-used screens are not in the first download, so the first load is faster. Frameworks (Next.js, Remix) split code per route automatically and use Suspense to **stream** server-rendered content as it becomes ready.`, 4),

          // ------------------------------------------------------------------ 6. Structuring an app
          lesson(G6, "client-side-routing", "Routing", "Pages and URLs in a single-page app.", ["Routing"],
`A **single-page app** loads once and swaps views without full page loads. A **router** maps URLs to components and updates the address bar.

§§§tsx
// React Router
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/users/:id" element={<UserPage />} />     {/* useParams() reads :id */}
  <Route path="*" element={<NotFound />} />
</Routes>

<Link to="/users/42">Ada</Link>                           {/* navigates without reloading */}
§§§

Use **§Link§** (not a plain §<a>§) for internal navigation. Keep state worth sharing **in the URL** (§?page=2&q=react§) so a page can be bookmarked and the back button works. In **Next.js** the folder structure *is* the router (§app/users/[id]/page.tsx§).`, 4),
          lesson(G6, "organising-a-react-project", "Organising a React project", "Folders and boundaries that scale.", ["Architecture"],
`Start simple and split when it hurts. A common structure:

§§§text
src/
  components/ui/       small generic pieces (Button, Modal, Input)
  components/<feature> pieces that belong to one feature
  hooks/               reusable hooks
  lib/                 API client, helpers, types
  app or pages/        routes
§§§

Guidelines:
- **One component per file**, named after the component.
- Keep **business logic out of JSX**: move it into hooks or plain functions you can test.
- Prefer **composition** and small props over giant components with many flags.
- Co-locate: keep a feature's component, hook and test **together**.
- Avoid premature abstraction: copy twice, abstract on the third time.`, 3),
          lesson(G6, "state-management-options", "Where should state live?", "Local, lifted, context, server cache, URL, or a store.", ["State", "Architecture"],
`Choose the **simplest** place that works:

1. **Local state** (§useState§): used by one component.
2. **Lifted state**: shared by a few nearby components.
3. **URL**: filters, pages, selected tab: anything shareable.
4. **Server cache** (TanStack Query): data from the API. This replaces most "global state".
5. **Context**: app-wide, rarely-changing values (user, theme).
6. **A store** (Zustand, Redux Toolkit): complex client state that many distant parts read and write, with fine-grained updates.

Most apps need far less global state than people expect once the server data lives in a query cache. Reach for a store when Context becomes awkward, not before.`, 4),
          lesson(G6, "server-vs-client-components-when-to-use", "Server Components and Client Components", "Run React on the server to send less JavaScript.", ["Server Components", "Next.js"],
`**Server Components** (the default in the Next.js App Router) render **only on the server**: they can read a database or call an API directly, and their code is **never sent to the browser**. They cannot use state, effects or event handlers.

**Client Components** (a file starting with §"use client"§) are also sent to the browser and hydrated, so they can be interactive.

The rule of thumb: keep as much as possible on the **server** (pages, data fetching, static content) and push §"use client"§ **down** to the small interactive parts (a search box, a menu, a form). Props passed from server to client must be **serializable** (no functions).

Result: less JavaScript to download, faster first paint, and secrets stay on the server.`, 5, ["server-vs-client-components"]),

          // ------------------------------------------------------------------ 7. Quality and performance
          lesson(G7, "react-performance", "Making React apps fast", "Measure, then fix the real cause.", ["Performance"],
`Common causes of a slow React app, and the fix:

- **Re-rendering too much**: find it with the **React DevTools Profiler**; split components, **move state down**, or memoise the expensive part.
- **Huge lists**: render only what is visible (**virtualisation**: react-window, TanStack Virtual).
- **Big bundles**: split code by route and lazily load heavy components; analyse the bundle.
- **Expensive calculations in render**: §useMemo§, or move the work to the server.
- **Too many network requests / refetching**: a query cache, pagination, debouncing search input.
- **Unoptimised images**: sized, lazy-loaded, modern formats.

Do not optimise before measuring. And remember that **a re-render is not slow by itself**: it only matters when the calculation or the DOM update is expensive.`, 4, ["memo-usememo-usecallback"]),
          lesson(G7, "testing-react-components", "Testing React components", "Test what the user sees, not the implementation.", ["Testing"],
`With **React Testing Library** (plus Vitest or Jest) you render a component and interact with it like a user:

§§§tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("increments the counter", async () => {
  render(<Counter />);
  await userEvent.click(screen.getByRole("button", { name: /clicked 0 times/i }));
  expect(screen.getByRole("button", { name: /clicked 1 times/i })).toBeInTheDocument();
});
§§§

Query by **role and accessible name** (§getByRole§, §getByLabelText§): it tests accessibility at the same time. Avoid testing internal state or implementation details; test **behaviour**. Mock the network (MSW) rather than your own components, and keep a few end-to-end tests (Playwright) for the main journeys.`, 4),
          lesson(G7, "accessibility-in-react", "Accessibility basics", "Build UI everyone can use.", ["Accessibility"],
`Most accessibility comes from using the right HTML:

- Use **real elements**: §<button>§ for actions, §<a>§ for navigation, headings in order. A clickable §<div>§ has no keyboard support.
- Every input needs a **label** (§htmlFor§ / §aria-label§); every image meaningful **alt** text (empty §alt=""§ if decorative).
- Everything must work with the **keyboard**, with a visible **focus** style; manage focus in dialogs and menus.
- Do not rely on **colour alone**, and keep enough contrast.
- Announce changes: §role="alert"§ for errors, §aria-live§ regions for updates.
- Use well-tested primitives (Radix UI, React Aria) for menus, dialogs and selects instead of building them from scratch.

Test with the keyboard only, a screen reader, and the eslint-plugin-jsx-a11y rules.`, 4),
          lesson(G7, "react-with-typescript", "React with TypeScript", "Typed props, state, events and hooks.", ["TypeScript"],
`TypeScript catches wrong props and missing cases before you run the app.

§§§tsx
type ButtonProps = { label: string; onClick: () => void; variant?: "primary" | "ghost" };
function Button({ label, onClick, variant = "primary" }: ButtonProps) { /* … */ }

const [user, setUser] = useState<User | null>(null);          // state that may be empty
const ref = useRef<HTMLInputElement>(null);
function onChange(e: React.ChangeEvent<HTMLInputElement>) { setText(e.target.value); }
§§§

Tips: type **props** with a plain §type§; use **unions** (§"primary" | "ghost"§) instead of free strings; let TypeScript **infer** where it can; type API responses and **validate them at run time** (Zod), because types disappear after compiling. Prefer §React.ReactNode§ for §children§.`, 4),

          // ------------------------------------------------------------------ 8. React in PrepHub
          lesson(G8, "prephub-server-and-client-split", "PrepHub: what runs on the server and what in the browser", "How this website draws the line.", ["Server Components", "Next.js"],
`The PrepHub website follows the rule from the Server Components lesson:

- **Public pages** (home, topics, entries, search) are **Server Components**. They fetch from the API on the server, are cached for 60 seconds, and send almost no JavaScript, which is good for SEO and speed.
- **The admin console** is **Client Components** with TanStack Query: it is a logged-in tool full of forms and tables, so interactivity matters more than first-load size.
- Small interactive islands inside server pages (the live search box, the topics menu, the theme toggle) are Client Components, kept tiny.
- The "edit this entry" icon is a Server Component that checks the visitor's cookies on the server, so a guest never receives it.`, 4, ["server-vs-client-components", "ssr-ssg-isr"]),
          lesson(G8, "prephub-state-and-queries", "PrepHub: server state with TanStack Query", "Queries, mutations and invalidation in the admin console.", ["TanStack Query", "State"],
`Every admin screen reads with a **query** (§["entries", sectionId]§) and writes with a **mutation**. A shared helper (§useAdminMutation§) does the same three things after any save: **invalidate** the affected query keys so screens refetch, **purge the cached public pages** through a server action, and show a **toast**.

The audit log uses §useInfiniteQuery§ with a **cursor** for "Load more". Lists keep the previous page visible while the next loads (§placeholderData§) so tables do not flicker.

The login state is a query too (§["session"]§): components ask a small §useAuth()§ hook "can this user do X?" to decide what to show.`, 4),
          lesson(G8, "prephub-forms-and-modals", "PrepHub: forms, selects and dialogs", "react-hook-form + Zod, Radix primitives and the native dialog.", ["Forms", "Accessibility"],
`- Forms use **react-hook-form** with **Zod** schemas; server validation errors (422) are mapped back onto the fields.
- Dropdowns are built on **Radix UI** primitives (Select, DropdownMenu): keyboard support, focus handling and screen-reader roles come for free. Because Radix selects are not native inputs, they connect to the form through §Controller§.
- Dialogs use the native **§<dialog>§** element: it traps focus, closes on Escape and dims the page without extra code. Popups inside a dialog render **inside** it, or they would appear behind it.
- The tags box is a small **combobox**: a controlled input plus a list of suggestions, with arrow-key navigation.`, 4),
          lesson(G8, "prephub-theme-and-hooks", "PrepHub: theme toggle and custom hooks", "useSyncExternalStore and a debounced search.", ["Hooks", "Performance"],
`- The **theme** (light or dark) lives in an attribute on the page (§data-theme§), set by a tiny inline script **before first paint** to avoid a flash. The toggle button reads it with **§useSyncExternalStore§**, the hook for state that lives outside React, and saves the choice in §localStorage§.
- **§useDebouncedValue§** waits until the visitor stops typing before the search page updates, so the server is not called on every keystroke. The query lives in the **URL**, so results are shareable and the back button works.
- The sortable tables use a **custom hook** (§useTableSort§) that wraps §useState§ and §useMemo§ and gives every table the same click-to-sort behaviour.`, 4, ["custom-hooks-basics"]),
        ],
      },
    ],
  },
];

import type { ComponentType } from "react";
import { ComplexForm } from "./examples/ComplexForm";
import { ComplexFormImmer } from "./examples/ComplexFormImmer";
import { ContextApi } from "./examples/context-api";
import { Counter } from "./examples/Counter";
import { PlaceOrder } from "./examples/PlaceOrder";
import { QuestionsTablePage } from "./examples/questions-table";
import { Products } from "./examples/Products";
import { RaceConditions } from "./examples/RaceConditions";
import { Debounce } from "./examples/Debounce";
import { DebounceSteps } from "./examples/DebounceSteps";
import { ErrorBoundaries } from "./examples/ErrorBoundaries";
import { InpDemo } from "./examples/InpDemo";
import { MixedForm } from "./examples/MixedForm";
import { MixedFormRefs } from "./examples/MixedFormRefs";
import { HigherOrderComponent } from "./examples/HigherOrderComponent";
import { InfiniteScroll } from "./examples/infinite-scroll";
import { InfiniteScrollSteps } from "./examples/InfiniteScrollSteps";
import { ListKeys } from "./examples/ListKeys";
import { RulesOfHooks } from "./examples/RulesOfHooks";
import { SlowTableDeferred, SlowTableMemo, SlowTableProblem, SlowTableVirtual } from "./examples/slow-table";
import { TimerControls } from "./examples/TimerControls";
import { TrafficLight } from "./examples/TrafficLight";
import { UseCallback } from "./examples/UseCallback";
import { UseFetch } from "./examples/UseFetch";
import { UseCallbackMemo } from "./examples/UseCallbackMemo";
import { UseDeferredValue } from "./examples/UseDeferredValue";
import { UseCallback1 } from "./examples/UseCallback1";
import { UseEffect } from "./examples/UseEffect";
import { UseMemo } from "./examples/UseMemo";
import { UseRef } from "./examples/UseRef";
import { UseState } from "./examples/UseState";
import { UseStateStaleClosure } from "./examples/UseStateStaleClosure";
import { UseSyncExternalStore } from "./examples/UseSyncExternalStore";

export type Level = "Easy" | "Medium" | "Hard";
export const LEVELS: Level[] = ["Easy", "Medium", "Hard"];

export interface ReactExample {
  /** Used in the URL: /examples/<id> */
  id: string;
  title: string;
  summary: string;
  level: Level;
  Component: ComponentType;
}

// Add a new example: create src/examples/X.tsx and register it here with its level.
export const REACT_EXAMPLES: ReactExample[] = [
  { id: "counter", title: "Counter", summary: "useState: state kept in the component, changed by events.", level: "Easy", Component: Counter },
  { id: "list-keys", title: "List keys: index vs id", summary: "Remove the first row: with index keys the typed text and instance stay at the position (the wrong row), with id keys they leave with the person.", level: "Medium", Component: ListKeys },
  { id: "traffic-light", title: "Traffic light (exercise)", summary: "Exercise: the dummy shows a traffic light with the red light always on. Make it cycle red, green, yellow by itself, and clean up when you leave the page.", level: "Medium", Component: TrafficLight },
  { id: "timer-controls", title: "Timer with Start, Pause, Resume and Stop", summary: "A counter that ticks every second: useEffect with setInterval, cleaned up on pause, stop and unmount.", level: "Medium", Component: TimerControls },
  { id: "context-api", title: "Context API", summary: "Steps 1 and 2: theme and auth contexts in their own folder: createContext, a Provider, a custom hook each, composed in AppProviders, and render counters that show only the components that read a context render again.", level: "Easy", Component: ContextApi },
  { id: "use-state", title: "useState", summary: "Updater functions, copying objects, lazy initial state and the same-value bail-out.", level: "Easy", Component: UseState },
  { id: "use-state-stale-closure", title: "useState: stale closure in a timer", summary: "setCount(count + 1) inside setInterval is stuck at 1 because the timer reads an old snapshot; fix it with an updater function, or with count in the dependency array.", level: "Medium", Component: UseStateStaleClosure },
  { id: "debounce", title: "Debounce: search box", summary: "Typing \"react\" sends five requests without debounce and one with it: a debounced value (useDebouncedValue) and a debounced callback (useDebouncedCallback), with the timer cleaned up on every keystroke.", level: "Medium", Component: Debounce },
  { id: "debounce-steps", title: "Debounce (exercise)", summary: "Exercise: a search box calls search() on every keystroke. Make it call once, 500 ms after the user stops typing, and clean up the timer.", level: "Medium", Component: DebounceSteps },
  { id: "rules-of-hooks", title: "Rules of Hooks: hook inside an if", summary: "Call a hook inside an if and React throws \"Rendered fewer hooks than expected\": hooks are matched by call order. The broken component sits next to the fixed one.", level: "Easy", Component: RulesOfHooks },
  { id: "use-ref", title: "useRef", summary: "A box that survives re-renders without causing one: get a DOM element, compare a plain variable, a ref and state, and remember the previous value.", level: "Easy", Component: UseRef },
  { id: "use-callback-memo", title: "useCallback with and without React.memo", summary: "A 2 by 2 grid: memo yes or no, useCallback yes or no. Only memo together with useCallback skips the child; each alone changes nothing you can see.", level: "Easy", Component: UseCallbackMemo },
  { id: "mixed-form", title: "Form: controlled and uncontrolled fields", summary: "A form with 10 fields: 4 controlled (live validation, password strength, character counter, a dependent select) and 6 uncontrolled (read with FormData on submit). A render counter shows that only the controlled ones re-render the page. Submit prints all 10 values to the console.", level: "Medium", Component: MixedForm },
  { id: "mixed-form-refs", title: "Form without a form tag: refs and a Save button", summary: "The same 10 fields with no <form> element: 4 controlled (state) and 6 uncontrolled, each read with a ref when the Save button is clicked. Save prints all 10 values to the console.", level: "Medium", Component: MixedFormRefs },
  { id: "inp-demo", title: "INP: typing and clicking, without and with useTransition", summary: "Interaction to Next Paint: a text box that prints what you type, above a slow list of 200 rows. Without a transition every key press renders the whole list first, so the box lags. With useTransition the typed text appears at once and the list catches up. Measure both in Chrome DevTools (Performance tab, Interactions track).", level: "Medium", Component: InpDemo },
  { id: "complex-form", title: "Complex form with nested addresses", summary: "Immutable updates without Immer: objects with spread, a nested array of addresses with map, filter and append. Submissions persist in localStorage; edit loads a row back into the form.", level: "Hard", Component: ComplexForm },
  { id: "complex-form-immer", title: "Complex form with Immer", summary: "The same form, but state is updated with Immer's produce: write mutating-style code (assign, push, splice) and get a new immutable state. Compare with the plain spread/map/filter version.", level: "Hard", Component: ComplexFormImmer },
  { id: "use-effect", title: "useEffect", summary: "Dependency arrays and cleanup, fetch race conditions, subscriptions, timers and stale closures, Strict Mode double run, derived state, and effect order.", level: "Medium", Component: UseEffect },
  { id: "error-boundaries", title: "Error boundaries", summary: "A component crashes while rendering, the boundary shows a fallback and the rest of the page keeps working; and what a boundary does not catch (event handlers).", level: "Easy", Component: ErrorBoundaries },
  { id: "use-sync-external-store", title: "useSyncExternalStore", summary: "A variable outside React changes: without the hook the screen does not update, with useSyncExternalStore it does.", level: "Easy", Component: UseSyncExternalStore },
  { id: "race-conditions", title: "Race conditions in API calls", summary: "Click post 1 (slow), then post 2: the slow answer for post 1 arrives last and overwrites post 2. The bug and the fix with AbortController, using the JSONPlaceholder API.", level: "Easy", Component: RaceConditions },
  { id: "place-order", title: "Place an order: a race condition on the server", summary: "Five buyers click buy for ONE item at the same moment. The page sends the requests together and protects nothing; the PrepHub API sells it once with an atomic update, a row lock or an optimistic version, while the naive version sells it five times. Needs the API (yarn api:dev).", level: "Hard", Component: PlaceOrder },
  { id: "slow-table-problem", title: "Slow table 1: the problem", summary: "A long list of products and a search box. Every keystroke renders every row again: the last column shows how many times each row rendered.", level: "Medium", Component: SlowTableProblem },
  { id: "slow-table-memo", title: "Slow table 2: React.memo", summary: "The same table with each row wrapped in React.memo: rows whose props did not change are skipped, so typing a letter renders no rows.", level: "Medium", Component: SlowTableMemo },
  { id: "slow-table-deferred", title: "Slow table 3: useDeferredValue", summary: "The input updates at once and the table follows with a deferred copy of the text, so typing stays smooth while the table catches up.", level: "Medium", Component: SlowTableDeferred },
  { id: "slow-table-virtual", title: "Slow table 4: render only the visible rows", summary: "Only the rows in view (about 10 of thousands) are in the DOM, with spacer rows for the scroll height.", level: "Medium", Component: SlowTableVirtual },
  { id: "products", title: "Products table: search, filter and an inline add row", summary: "A product table (ID, name, price, category) with a search, a category filter and an inline row to add a product. The API is plain Node with no Express (apps/NodeExamples/products-api, yarn products-api:dev); the data starts from a JSON file.", level: "Medium", Component: Products },
  { id: "questions-table", title: "Data table page: search, filters and pagination", summary: "One page with a search box, two filters, a table and Previous/Next pagination, built from small components (SearchBox, Filters, QuestionsTable, Pagination) that only get props. The page owns the state, resets to page 1 when the search or a filter changes, debounces the search and ignores old answers. Uses the PrepHub questions API (yarn api:dev).", level: "Medium", Component: QuestionsTablePage },
  { id: "use-fetch", title: "Custom hook: useFetch", summary: "The same three states (data, loading, error) and the same effect copied into every component, moved into one useFetch(url) hook: error handling for a 404, cancelling the old request when the url changes, and taking only the first item.", level: "Easy", Component: UseFetch },
  { id: "infinite-scroll-steps", title: "Infinite scroll, step by step (exercise)", summary: "Exercise: a table that loads 20 posts from an API and loads the next 20 when you scroll to the bottom (IntersectionObserver). You write it one step at a time; the file is only the dummy to start from.", level: "Medium", Component: InfiniteScrollSteps },
  { id: "infinite-scroll", title: "Infinite scroll with IntersectionObserver", summary: "A reusable useInfiniteScroll({ url, page, limit, parse, ref }) hook in its own folder: it loads the first page when the component opens, then loads the next page and calls parse again every time the sentinel element scrolls into view (IntersectionObserver).", level: "Medium", Component: InfiniteScroll },
  { id: "higher-order-component", title: "Higher-order component: withLoading", summary: "A function that takes a component and returns a new one with extra behaviour: withLoading(UserList) shows Loading... while isLoading is true. The original and the enhanced component side by side, and why the HOC is created outside the component.", level: "Easy", Component: HigherOrderComponent },
  { id: "use-callback", title: "useCallback", summary: "A new function is created on every render: without useCallback a memo child re-renders on every keystroke, with it the child is skipped.", level: "Easy", Component: UseCallback },
  { id: "use-callback-theme", title: "useCallback: slow theme switch", summary: "Switching a theme re-runs heavy logic in an effect because getData is a new function each render; with useCallback it runs once.", level: "Medium", Component: UseCallback1 },
  { id: "use-deferred-value", title: "useDeferredValue", summary: "The simplest case, with nothing slow: type a letter and see on the screen (and in the console) that React runs the component twice, first with the old deferred copy and then with the new one.", level: "Easy", Component: UseDeferredValue },
  { id: "use-memo", title: "useMemo: slow theme switch", summary: "Switching a theme re-runs an unrelated 200 ms calculation on every render; with useMemo the result is remembered and the switch is instant.", level: "Medium", Component: UseMemo },
];

export function findExample(id: string | undefined) {
  return REACT_EXAMPLES.find((e) => e.id === id);
}

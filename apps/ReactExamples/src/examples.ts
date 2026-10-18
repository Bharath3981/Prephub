import type { ComponentType } from "react";
import { ComplexForm } from "./examples/ComplexForm";
import { ComplexFormImmer } from "./examples/ComplexFormImmer";
import { Counter } from "./examples/Counter";
import { ErrorBoundaries } from "./examples/ErrorBoundaries";
import { ListKeys } from "./examples/ListKeys";
import { TimerControls } from "./examples/TimerControls";
import { UseEffect } from "./examples/UseEffect";
import { UseState } from "./examples/UseState";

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
  { id: "timer-controls", title: "Timer with Start, Pause, Resume and Stop", summary: "A counter that ticks every second: useEffect with setInterval, cleaned up on pause, stop and unmount.", level: "Medium", Component: TimerControls },
  { id: "use-state", title: "useState", summary: "Updater functions, copying objects, lazy initial state and the same-value bail-out.", level: "Easy", Component: UseState },
  { id: "complex-form", title: "Complex form with nested addresses", summary: "Immutable updates without Immer: objects with spread, a nested array of addresses with map, filter and append. Submissions persist in localStorage; edit loads a row back into the form.", level: "Hard", Component: ComplexForm },
  { id: "complex-form-immer", title: "Complex form with Immer", summary: "The same form, but state is updated with Immer's produce: write mutating-style code (assign, push, splice) and get a new immutable state. Compare with the plain spread/map/filter version.", level: "Hard", Component: ComplexFormImmer },
  { id: "use-effect", title: "useEffect", summary: "Dependency arrays and cleanup, fetch race conditions, subscriptions, timers and stale closures, Strict Mode double run, derived state, and effect order.", level: "Medium", Component: UseEffect },
  { id: "error-boundaries", title: "Error boundaries", summary: "A live dashboard with one boundary per widget, what a boundary does not catch (event handlers, timers, promises) and how to send those errors in, resetKeys, and why the boundary has to be a class.", level: "Medium", Component: ErrorBoundaries },
];

export function findExample(id: string | undefined) {
  return REACT_EXAMPLES.find((e) => e.id === id);
}

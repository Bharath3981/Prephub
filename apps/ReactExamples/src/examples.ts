import type { ComponentType } from "react";
import { Counter } from "./examples/Counter";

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
];

export function findExample(id: string | undefined) {
  return REACT_EXAMPLES.find((e) => e.id === id);
}

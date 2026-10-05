import { useMemo, useState } from "react";

export type SortDir = "asc" | "desc";
export interface SortState {
  key: string;
  dir: SortDir;
}
type Value = string | number | boolean | null | undefined;

const compare = (a: Value, b: Value): number => {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
};

/**
 * Click-to-sort for a table whose rows are already loaded. First click sorts ascending, second
 * descending, third clears the sort (back to the server's own order). Empty values always go last.
 * Only the rows that are loaded are sorted: on a paged table that means the current page.
 */
export function useTableSort<T>(rows: T[], accessors: Record<string, (row: T) => Value>) {
  const [sort, setSort] = useState<SortState | null>(null);

  const toggle = (key: string) =>
    setSort((current) => (!current || current.key !== key ? { key, dir: "asc" } : current.dir === "asc" ? { key, dir: "desc" } : null));

  const sorted = useMemo(() => {
    const get = sort ? accessors[sort.key] : undefined;
    if (!sort || !get) return rows;
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((x, y) => {
      const a = get(x);
      const b = get(y);
      const aEmpty = a === null || a === undefined || a === "";
      const bEmpty = b === null || b === undefined || b === "";
      if (aEmpty || bEmpty) return aEmpty === bEmpty ? 0 : aEmpty ? 1 : -1;
      return compare(a, b) * factor;
    });
    // accessors are a fresh object each render; the rows and the sort state are what matter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, sort]);

  return { rows: sorted, sort, toggle };
}

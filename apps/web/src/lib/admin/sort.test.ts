import { act, renderHook } from "@testing-library/react";
import { useTableSort } from "./sort";

interface Row { name: string; count: number | null; active: boolean }
const rows: Row[] = [
  { name: "item 10", count: 5, active: true },
  { name: "Item 2", count: null, active: false },
  { name: "item 1", count: 30, active: true },
];
const accessors = { name: (r: Row) => r.name, count: (r: Row) => r.count, active: (r: Row) => r.active };

const setup = () => renderHook(() => useTableSort(rows, accessors));
const names = (r: { current: { rows: Row[] } }) => r.current.rows.map((x) => x.name);

describe("useTableSort", () => {
  it("keeps the server order until a column is chosen", () => {
    const { result } = setup();
    expect(result.current.sort).toBeNull();
    expect(names(result)).toEqual(["item 10", "Item 2", "item 1"]);
  });

  it("cycles ascending, descending, off", () => {
    const { result } = setup();

    act(() => result.current.toggle("name"));
    expect(names(result)).toEqual(["item 1", "Item 2", "item 10"]); // 2 before 10, case ignored

    act(() => result.current.toggle("name"));
    expect(names(result)).toEqual(["item 10", "Item 2", "item 1"]);

    act(() => result.current.toggle("name"));
    expect(result.current.sort).toBeNull();
  });

  it.each([1, 2])("puts empty values last in both directions (%i clicks)", (clicks) => {
    const { result } = setup();
    for (let i = 0; i < clicks; i++) act(() => result.current.toggle("count"));
    expect(result.current.rows.at(-1)?.count).toBeNull();
  });

  it("sorts true after false, and starts ascending on a new column", () => {
    const { result } = setup();
    act(() => result.current.toggle("name"));
    act(() => result.current.toggle("active"));
    expect(result.current.sort).toEqual({ key: "active", dir: "asc" });
    expect(result.current.rows[0]?.active).toBe(false);
  });

  it("leaves the rows alone for a column it does not know", () => {
    const { result } = setup();
    act(() => result.current.toggle("missing"));
    expect(result.current.rows).toBe(rows);
  });
});

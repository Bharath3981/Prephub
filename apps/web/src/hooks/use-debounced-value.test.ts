import { act, renderHook } from "@testing-library/react";
import { useDebouncedValue } from "./use-debounced-value";

describe("useDebouncedValue", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));

  it("changes only after the value has stopped changing", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), { initialProps: { value: "c" } });
    expect(result.current).toBe("c");

    rerender({ value: "cl" });
    wait(299);
    rerender({ value: "clo" }); // a new keystroke restarts the wait
    wait(299);
    expect(result.current).toBe("c");

    wait(1);
    expect(result.current).toBe("clo");
  });

  it("waits 300 ms unless told otherwise", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value), { initialProps: { value: 1 } });
    rerender({ value: 2 });
    wait(300);
    expect(result.current).toBe(2);
  });
});

// The test cases for "Remove element". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js.
//
// solve(nums, val) changes the array in place and returns k, the number of items that are not equal to val. A case passes when
//   - the returned k equals the number of items that are not val, and
//   - the first k items of the array (read AFTER the call) are exactly those items, in any order (the judge sorts them first).
// What is after the first k items does not matter.

export const mutates = true; // solve is meant to change its array, so the panel does not complain about that

const range = (length) => Array.from({ length }, (_, i) => i);
const byValue = (a, b) => a - b;
const startOf = (numbers, k) => JSON.stringify(numbers.slice(0, Math.min(k, 12))) + (k > 12 ? ` ... (${k} items)` : "");

/** One case: `input` is changed by solve(input, val); its first k items must be the items that are not val, in any order. */
const removeCase = (name, input, val) => {
  const kept = input.filter((value) => value !== val).sort(byValue);
  return {
    name,
    args: [input, val],
    expected: kept,
    expectedLabel: `k = ${kept.length}, starts with ${startOf(kept, kept.length)} (any order)`,
    compare: (k, expected, args) => {
      if (!Number.isInteger(k) || k !== expected.length) return false;
      const head = args[0].slice(0, k).sort(byValue);
      return head.every((value, i) => value === expected[i]);
    },
    display: (k, args) => (Number.isInteger(k) && k >= 0 ? `k = ${k}, starts with ${startOf(args[0], k)}` : `returned ${String(k)}  (it must return the number k)`),
  };
};

export const tests = [
  // the examples from the description
  removeCase("[3, 2, 2, 3], val 3", [3, 2, 2, 3], 3),
  removeCase("[0, 1, 2, 2, 3, 0, 4, 2], val 2", [0, 1, 2, 2, 3, 0, 4, 2], 2),

  removeCase("[3, 3, 3, 2, 1, 0, 4, 3], val 3", [3, 3, 3, 2, 1, 0, 4, 3], 3),

  // too few items
  removeCase("empty array", [], 1),
  removeCase("one item, equal to val", [4], 4),
  removeCase("one item, not val", [4], 5),

  // val is not there, or is everything
  removeCase("val is not in the array", [1, 2, 3, 4], 9),
  removeCase("every item is val", [7, 7, 7, 7], 7),
  removeCase("two items, both val", [2, 2], 2),
  removeCase("two items, none is val", [1, 2], 3),

  // where val is
  removeCase("val at the start", [3, 3, 1, 2], 3),
  removeCase("val at the end", [1, 2, 3, 3], 3),
  removeCase("val in the middle", [1, 3, 3, 2], 3),
  removeCase("only the first item is val", [5, 1, 2, 3], 5),
  removeCase("only the last item is val", [1, 2, 3, 5], 5),
  removeCase("val between every other item", [3, 1, 3, 2, 3, 4, 3], 3),
  removeCase("val and other items alternate", [1, 2, 1, 2, 1, 2], 1),
  removeCase("two items, first is val", [2, 3], 2),
  removeCase("two items, last is val", [3, 2], 2),

  // the array is not sorted, and has repeated values that are not val
  removeCase("unsorted with repeats that are not val", [4, 1, 4, 2, 4, 1, 9, 2], 4),
  removeCase("many repeats of another value", [1, 1, 1, 2, 1, 1], 2),
  removeCase("descending order", [5, 4, 3, 2, 1], 3),

  // negatives, zero
  removeCase("val is zero", [0, 1, 0, 2, 0], 0),
  removeCase("all zeros, val is zero", [0, 0, 0], 0),
  removeCase("all zeros, val is not zero", [0, 0, 0], 1),
  removeCase("negative val", [-1, 2, -1, -3, 4], -1),
  removeCase("negatives and positives, val positive", [-2, 2, -2, 2], 2),

  // big values
  removeCase("big numbers", [Number.MAX_SAFE_INTEGER, 1, Number.MAX_SAFE_INTEGER, 2], Number.MAX_SAFE_INTEGER),
  removeCase("values far apart", [-100, 100, -100, 50], -100),

  // long arrays
  removeCase("10000 items, every other item is val", Array.from({ length: 10000 }, (_, i) => (i % 2 === 0 ? 7 : i)), 7),
  removeCase("10000 items, all are val", Array(10000).fill(7), 7),
  removeCase("10000 items, none is val", range(10000), -1),
  removeCase("10000 items, only the last is val", [...range(9999), 42424242], 42424242),
  removeCase("10000 items, one item in ten is val", range(10000).map((i) => i % 10), 3),
];

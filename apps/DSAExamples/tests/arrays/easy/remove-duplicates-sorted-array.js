// The test cases for "Remove duplicates from a sorted array". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js.
//
// solve(numbers) changes the array in place and returns k, the number of unique values. A case passes when
//   - the returned k equals the number of unique values, and
//   - the first k items of the array (read AFTER the call) are the unique values in their original order.
// What is after the first k items does not matter. The input is always sorted from small to large.

export const mutates = true; // solve is meant to change its array, so the panel does not complain about that

const range = (length) => Array.from({ length }, (_, i) => i);

/** A short text for an array: its first items, and its length when it is longer. */
const startOf = (numbers, k) => JSON.stringify(numbers.slice(0, Math.min(k, 12))) + (k > 12 ? ` ... (${k} items)` : "");

/** One case: the array `input` is changed by solve, and its first k items must be `unique`. */
const inPlace = (name, input, unique) => ({
  name,
  args: [input],
  expected: unique,
  expectedLabel: `k = ${unique.length}, starts with ${startOf(unique, unique.length)}`,
  compare: (k, expected, args) => Number.isInteger(k) && k === expected.length && expected.every((value, i) => args[0][i] === value),
  display: (k, args) => (Number.isInteger(k) && k >= 0 ? `k = ${k}, starts with ${startOf(args[0], k)}` : `returned ${String(k)}  (it must return the number k)`),
});

export const tests = [
  // the examples from the description
  inPlace("[1, 1, 2]", [1, 1, 2], [1, 2]),
  inPlace("[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]", [0, 0, 1, 1, 1, 2, 2, 3, 3, 4], [0, 1, 2, 3, 4]),

  // too few items
  inPlace("empty array", [], []),
  inPlace("one item", [5], [5]),
  inPlace("one item, zero", [0], [0]),

  // two or three items
  inPlace("two equal items", [2, 2], [2]),
  inPlace("two different items", [1, 2], [1, 2]),
  inPlace("three equal items", [4, 4, 4], [4]),
  inPlace("three different items", [1, 2, 3], [1, 2, 3]),

  // no duplicates, or only duplicates
  inPlace("all different", [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]),
  inPlace("all equal", [7, 7, 7, 7, 7, 7], [7]),

  // where the duplicates are
  inPlace("duplicates at the start", [1, 1, 1, 2, 3], [1, 2, 3]),
  inPlace("duplicates at the end", [1, 2, 3, 3, 3], [1, 2, 3]),
  inPlace("duplicates in the middle", [1, 2, 2, 2, 3], [1, 2, 3]),
  inPlace("only the first two are equal", [1, 1, 2, 3, 4], [1, 2, 3, 4]),
  inPlace("only the last two are equal", [1, 2, 3, 4, 4], [1, 2, 3, 4]),

  // patterns of repeats
  inPlace("every value twice", [1, 1, 2, 2, 3, 3], [1, 2, 3]),
  inPlace("runs of growing length", [1, 2, 2, 3, 3, 3, 4, 4, 4, 4], [1, 2, 3, 4]),
  inPlace("pairs and singles mixed", [1, 1, 2, 3, 3, 4, 5, 5], [1, 2, 3, 4, 5]),

  // negatives, zero, decimals
  inPlace("negatives, zero and positives", [-3, -3, -1, 0, 0, 2], [-3, -1, 0, 2]),
  inPlace("all negative", [-5, -5, -4, -4, -4], [-5, -4]),
  inPlace("minus one, zero, one, each twice", [-1, -1, 0, 0, 1, 1], [-1, 0, 1]),
  inPlace("all zeros", [0, 0, 0], [0]),
  inPlace("decimals", [0.5, 0.5, 1.5, 1.5, 2.5], [0.5, 1.5, 2.5]),
  inPlace("decimals that are close together", [0.1, 0.1, 0.2], [0.1, 0.2]),

  // big values
  inPlace("big numbers", [Number.MAX_SAFE_INTEGER - 2, Number.MAX_SAFE_INTEGER - 2, Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER], [Number.MAX_SAFE_INTEGER - 2, Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER]),
  inPlace("values far apart", [-100, -100, 100, 100], [-100, 100]),

  // long arrays
  inPlace("10000 items, every value twice", Array.from({ length: 10000 }, (_, i) => Math.floor(i / 2)), range(5000)),
  inPlace("10000 items, all equal", Array(10000).fill(7), [7]),
  inPlace("10000 items, all different", range(10000), range(10000)),
  inPlace("100 values, each repeated 1 to 5 times", range(100).flatMap((v) => Array(v % 5 + 1).fill(v)), range(100)),
];

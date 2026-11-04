// The test cases for "Second largest number". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case is { args, expected }: args is the list of arguments passed to solve(...).

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const tests = [
  // the examples from the description
  { name: "[3, 1, 4, 1, 5]", args: [[3, 1, 4, 1, 5]], expected: 4 },
  { name: "[5, 5, 3]  equal values count once", args: [[5, 5, 3]], expected: 3 },
  { name: "[7, 7]  only one distinct value", args: [[7, 7]], expected: null },

  // too few values
  { name: "empty array", args: [[]], expected: null },
  { name: "one item", args: [[1]], expected: null },
  { name: "one item, zero", args: [[0]], expected: null },
  { name: "all items equal", args: [[3, 3, 3, 3]], expected: null },
  { name: "all items equal, negative", args: [[-1, -1, -1]], expected: null },
  { name: "all zeros", args: [[0, 0]], expected: null },

  // two items, both orders
  { name: "two items, largest first", args: [[2, 1]], expected: 1 },
  { name: "two items, largest last", args: [[1, 2]], expected: 1 },
  { name: "two items, opposite signs", args: [[100, -100]], expected: -100 },

  // where the largest and the second sit
  { name: "sorted ascending", args: [[1, 2, 3, 4, 5]], expected: 4 },
  { name: "sorted descending", args: [[5, 4, 3, 2, 1]], expected: 4 },
  { name: "largest in the middle", args: [[1, 9, 3, 2]], expected: 3 },
  { name: "second is the first item", args: [[8, 9, 1, 2]], expected: 8 },
  { name: "second is the last item", args: [[1, 2, 9, 8]], expected: 8 },

  // duplicates
  { name: "largest repeated at the end", args: [[1, 2, 3, 3, 3]], expected: 2 },
  { name: "largest repeated at the start", args: [[9, 9, 9, 8, 8, 7]], expected: 8 },
  { name: "second repeated", args: [[7, 3, 7, 5, 5]], expected: 5 },
  { name: "a repeat between the two", args: [[1, 2, 2, 3]], expected: 2 },
  { name: "many repeats", args: [[5, 1, 5, 1, 5]], expected: 1 },
  { name: "all but one equal", args: [[1, 1, 1, 2]], expected: 1 },

  // negatives, zero, decimals
  { name: "all negative", args: [[-5, -1, -3]], expected: -3 },
  { name: "zero is the second", args: [[0, 0, -1, 1]], expected: 0 },
  { name: "negative second", args: [[-3, 0, -2]], expected: -2 },
  { name: "decimals", args: [[1.5, 2.5, 2.5, 0.5]], expected: 1.5 },
  { name: "very large numbers", args: [[Number.MAX_SAFE_INTEGER, 1, Number.MAX_SAFE_INTEGER - 1]], expected: Number.MAX_SAFE_INTEGER - 1 },

  // bigger inputs (the input must stay unchanged and the answer must still be right)
  { name: "1000 numbers, ascending", args: [range(1, 1000)], expected: 999 },
  { name: "1000 numbers, descending", args: [range(1, 1000).reverse()], expected: 999 },
  { name: "10000 numbers, all equal except one", args: [[...Array(9999).fill(4), 5]], expected: 4 },
];

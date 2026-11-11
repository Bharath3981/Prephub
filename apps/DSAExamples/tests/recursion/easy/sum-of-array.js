// The test cases for "Sum of an array". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [nums], expected = the sum of all items (0 for an empty array).
// The panel also checks that solve did not change the array. The longest array has 5000 items: a recursive solution makes that
// many nested calls, which fits in the call stack of the browser and of Node.

const sumOf = (items) => items.reduce((total, value) => total + value, 0);
const sumCase = (nums, name) => ({ name, args: [nums], expected: sumOf(nums) });
const long = (length, at) => Array.from({ length }, (_, i) => at(i));

export const tests = [
  // the examples from the description
  { args: [[1, 2, 3, 4]], expected: 10 },
  { args: [[5]], expected: 5 },
  { name: "empty array (the base case)", args: [[]], expected: 0 },

  // one or two items
  { name: "one item, 0", args: [[0]], expected: 0 },
  { name: "one item, negative", args: [[-7]], expected: -7 },
  { name: "two items", args: [[3, 4]], expected: 7 },
  { name: "two items, one negative", args: [[3, -4]], expected: -1 },

  // zeros and signs
  { name: "all zeros", args: [[0, 0, 0, 0]], expected: 0 },
  { name: "all positive", args: [[1, 2, 3, 4, 5, 6]], expected: 21 },
  { name: "all negative", args: [[-1, -2, -3, -4]], expected: -10 },
  { name: "positives and negatives that cancel to 0", args: [[5, -5, 3, -3]], expected: 0 },
  { name: "negatives and positives, the total is negative", args: [[-10, 4, 3]], expected: -3 },
  { name: "zero first", args: [[0, 6, 7]], expected: 13 },
  { name: "zero last", args: [[6, 7, 0]], expected: 13 },
  { name: "zero in the middle", args: [[6, 0, 7]], expected: 13 },

  // the position of the items (the first and the last items must be counted)
  { name: "only the first item is not zero", args: [[9, 0, 0, 0]], expected: 9 },
  { name: "only the last item is not zero", args: [[0, 0, 0, 9]], expected: 9 },
  { name: "only the middle item is not zero", args: [[0, 9, 0]], expected: 9 },
  { name: "the same number repeated", args: [[4, 4, 4, 4, 4]], expected: 20 },
  { name: "decreasing numbers", args: [[5, 4, 3, 2, 1]], expected: 15 },
  { name: "not sorted", args: [[8, -2, 11, 0, 5, -9]], expected: 13 },

  // big values
  { name: "big numbers", args: [[1000000, 1000000, 1000000]], expected: 3000000 },
  { name: "the smallest values", args: [[-1000000, -1000000, -1000000]], expected: -3000000 },
  { name: "the smallest and the biggest value", args: [[-1000000, 1000000]], expected: 0 },
  { name: "decimals that add exactly", args: [[0.5, 0.25, 0.25]], expected: 1 },

  // long arrays (deep recursion)
  sumCase(long(100, (i) => i + 1), "100 items, 1 to 100"),
  sumCase(long(1000, (i) => i - 500), "1000 items, -500 to 499"),
  sumCase(long(2500, () => 2), "2500 items, all 2"),
  sumCase(long(4999, (i) => (i % 2 === 0 ? i : -i)), "4999 items, alternating signs"),
  sumCase(long(5000, (i) => i + 1), "5000 items, 1 to 5000 (the longest)"),
  sumCase(long(5000, () => 1000000), "5000 items, all 1000000 (the biggest total)"),
  sumCase(long(5000, () => 0), "5000 zeros"),
];

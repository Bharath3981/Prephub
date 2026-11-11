// The test cases for "Sum of odd numbers in an array". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [nums], expected = the sum of the odd items (0 when there are none).
// Negative numbers count: -3 is odd (in JavaScript -3 % 2 is -1, so a check like `% 2 === 1` misses it). 0 is even.
// The panel also checks that solve did not change the array. The longest array has 5000 items (5000 nested calls for a recursive solution).

const isOdd = (value) => Math.abs(value) % 2 === 1;
const sumOfOdd = (items) => items.filter(isOdd).reduce((total, value) => total + value, 0);
const oddCase = (nums, name) => ({ name, args: [nums], expected: sumOfOdd(nums) });
const long = (length, at) => Array.from({ length }, (_, i) => at(i));

export const tests = [
  // the examples from the description
  { args: [[1, 2, 3, 4, 5]], expected: 9 },
  { name: "no odd numbers", args: [[2, 4, 6]], expected: 0 },
  { name: "empty array (the base case)", args: [[]], expected: 0 },

  // one or two items
  { name: "one odd item", args: [[7]], expected: 7 },
  { name: "one even item", args: [[8]], expected: 0 },
  { name: "one item, 0", args: [[0]], expected: 0 },
  { name: "one item, 1", args: [[1]], expected: 1 },
  { name: "one item, negative odd", args: [[-7]], expected: -7 },
  { name: "one item, negative even", args: [[-8]], expected: 0 },
  { name: "two odd items", args: [[3, 5]], expected: 8 },
  { name: "an even item then an odd item", args: [[2, 5]], expected: 5 },
  { name: "an odd item then an even item", args: [[5, 2]], expected: 5 },

  // all odd, all even
  { name: "all odd", args: [[1, 3, 5, 7, 9]], expected: 25 },
  { name: "all even", args: [[2, 4, 6, 8, 10]], expected: 0 },
  { name: "all zeros", args: [[0, 0, 0]], expected: 0 },
  { name: "the same odd number repeated", args: [[3, 3, 3, 3]], expected: 12 },

  // negative numbers (-3 % 2 is -1 in JavaScript)
  { name: "negative odd numbers", args: [[-1, -3, -5]], expected: -9 },
  { name: "negative even numbers", args: [[-2, -4, -6]], expected: 0 },
  { name: "negative and positive odd numbers cancel", args: [[-3, 3, -5, 5]], expected: 0 },
  { name: "mixed signs, odd and even", args: [[-3, 4, 5, -6, 7]], expected: 9 },
  { name: "-1 and 1", args: [[-1, 1]], expected: 0 },

  // where the odd numbers are
  { name: "the odd number is first", args: [[3, 2, 4, 6]], expected: 3 },
  { name: "the odd number is last", args: [[2, 4, 6, 3]], expected: 3 },
  { name: "the odd number is in the middle", args: [[2, 3, 4]], expected: 3 },
  { name: "odd and even alternate", args: [[1, 2, 3, 4, 5, 6, 7]], expected: 16 },
  { name: "not sorted", args: [[8, 5, -2, 11, 0, 7, -9]], expected: 14 },

  // big values
  { name: "the biggest odd value", args: [[999999, 1000000]], expected: 999999 },
  { name: "the smallest odd value", args: [[-999999, -1000000]], expected: -999999 },
  { name: "big odd numbers add up", args: [[999999, 999999, 999999]], expected: 2999997 },

  // long arrays (deep recursion)
  oddCase(long(100, (i) => i + 1), "100 items, 1 to 100"),
  oddCase(long(1000, (i) => i - 500), "1000 items, -500 to 499"),
  oddCase(long(2500, () => 3), "2500 items, all 3"),
  oddCase(long(5000, (i) => i + 1), "5000 items, 1 to 5000 (the longest)"),
  oddCase(long(5000, (i) => (i % 2 === 0 ? -(i + 1) : i + 1)), "5000 items, odd numbers with alternating signs"),
  oddCase(long(5000, () => 1000000), "5000 even items"),
  oddCase(long(5000, () => 999999), "5000 items, all 999999 (the biggest total)"),
];

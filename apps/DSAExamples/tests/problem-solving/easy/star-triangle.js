// The test cases for "Star triangle". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case is { args, expected }: args is the list of arguments passed to solve(n).

const triangle = (n) => Array.from({ length: n }, (_, i) => "*".repeat(i + 1));

export const tests = [
  // the examples from the description
  { name: "n = 3", args: [3], expected: ["*", "**", "***"] },
  { name: "n = 1  one line, one star", args: [1], expected: ["*"] },
  { name: "n = 2", args: [2], expected: ["*", "**"] },

  // small sizes
  { name: "n = 4", args: [4], expected: ["*", "**", "***", "****"] },
  { name: "n = 5", args: [5], expected: ["*", "**", "***", "****", "*****"] },

  // nothing to print
  { name: "n = 0  no lines", args: [0], expected: [] },
  { name: "n = -3  a negative n gives no lines", args: [-3], expected: [] },

  // bigger sizes: each line is one star longer than the line before
  { name: "n = 10", args: [10], expected: triangle(10) },
  { name: "n = 50", args: [50], expected: triangle(50) },
  { name: "n = 200  the last line has 200 stars", args: [200], expected: triangle(200) },
];

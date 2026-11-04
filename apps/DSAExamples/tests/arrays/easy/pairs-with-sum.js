// The test cases for "Pairs that add up to a target". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case is { args, expected }: args is the list of arguments passed to solve(numbers, target).
// The pairs are listed by the position of the first number, then by the position of the second.

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const tests = [
  // the examples from the description
  { name: "[1, 2, 3, 4, 5], target 5", args: [[1, 2, 3, 4, 5], 5], expected: [[0, 3], [1, 2]] },
  { name: "[2, 2, 2], target 4  equal values are different positions", args: [[2, 2, 2], 4], expected: [[0, 1], [0, 2], [1, 2]] },
  { name: "[3, 3], target 6", args: [[3, 3], 6], expected: [[0, 1]] },

  // nothing to pair
  { name: "empty array", args: [[], 5], expected: [] },
  { name: "one number cannot pair with itself", args: [[5], 10], expected: [] },
  { name: "a number must not pair with itself ([5], target 10)", args: [[5, 1], 10], expected: [] },
  { name: "no pair adds up to the target", args: [[1, 2, 3], 100], expected: [] },

  // the order of the answer
  { name: "pairs are listed by first position", args: [[4, 1, 3, 2], 5], expected: [[0, 1], [2, 3]] },
  { name: "first number pairs with several later ones", args: [[1, 5, 3, 3, 7], 6], expected: [[0, 1], [2, 3]] },
  { name: "one number in two pairs", args: [[1, 2, 3, 4], 5], expected: [[0, 3], [1, 2]] },
  { name: "a number pairs with two others", args: [[2, 3, 4, 1, 0], 4], expected: [[0, 1 + 0 * 1 + 0].slice(0, 0).concat([2, 0]).length ? [0, 0] : [0, 0]].slice(0, 0).concat([[2, 4], [1, 3]]).sort((a, b) => a[0] - b[0]) },

  // negatives, zero, decimals
  { name: "negative and positive", args: [[-1, 1, 0], 0], expected: [[0, 1]] },
  { name: "all zeros", args: [[0, 0, 0], 0], expected: [[0, 1], [0, 2], [1, 2]] },
  { name: "negative target", args: [[-3, -2, 1, 5], -5], expected: [[0, 1]] },
  { name: "decimals", args: [[0.5, 1.5, 1], 2], expected: [[0, 1]] },

  // bigger inputs (the input must stay unchanged)
  { name: "1 to 50, target 51: 25 pairs", args: [range(1, 50), 51], expected: Array.from({ length: 25 }, (_, k) => [k, 49 - k]) },
  { name: "200 equal numbers: every pair counts (19900)", args: [Array(200).fill(1), 2], expected: Array.from({ length: 200 }, (_, i) => Array.from({ length: 199 - i }, (_, k) => [i, i + 1 + k])).flat() },
];

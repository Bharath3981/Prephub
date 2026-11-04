import type { Preset } from "./presets";

/**
 * DSA starters. Each one is a problem, a solution and tests that print PASS or FAIL, so the console tells you at once whether the
 * code is right. They run like JavaScript examples.
 *
 * The `group` is the difficulty: "Easy", "Medium" or "Hard" (the Example menu lists them in that order). To add a problem:
 * copy an entry, give it a new unique `id` (use the prefix "dsa-"), a `title`, and the right `group`. Keep the same problem
 * as an entry in apps/api/prisma/seed-content/dsa.ts, and use the same id in its "Open in the playground" link.
 */
export const DSA_PRESETS: Preset[] = [
  // ---- Easy -------------------------------------------------------------------------------------------------------
  {
    id: "dsa-second-largest",
    lang: "dsa",
    group: "Easy",
    title: "Second largest number in an array",
    code: `// PROBLEM: find the second largest number in an array.
//   secondLargest([3, 1, 4, 1, 5])  -> 4
//   secondLargest([5, 5, 3])        -> 3      equal values count once: it is the second largest DISTINCT value
//   secondLargest([7, 7])           -> null   there is no second value
// RULES: return null when there is no second largest. Do not change the input array.
//
// IDEA: one pass over the array. Keep the largest and the second largest value seen so far.
//   a number bigger than the largest  -> the old largest becomes the second, the number becomes the largest
//   a number between the two          -> it becomes the second
//   anything else (smaller, or equal to the largest) -> ignore it
// COMPLEXITY: time O(n), extra space O(1).
// (Sorting also works, but costs O(n log n). Try it yourself and compare.)

function secondLargest(numbers) {
  var largest = -Infinity;
  var second = -Infinity;

  for (var i = 0; i < numbers.length; i++) {
    var n = numbers[i];
    if (n > largest) {
      second = largest;
      largest = n;
    } else if (n < largest && n > second) {
      second = n;
    }
  }

  return second === -Infinity ? null : second;
}

// ---- tests: each one is [input, expected output] ----
var tests = [
  [[3, 1, 4, 1, 5], 4],
  [[5, 5, 3], 3],
  [[7, 7], null],
  [[1], null],
  [[], null],
  [[2, 1], 1],
  [[1, 2], 1],
  [[-5, -1, -3], -3],
  [[0, 0, -1], -1],
  [[10, 9, 8, 7], 9],
  [[1, 2, 3, 4, 5], 4],
  [[5, 4, 3, 2, 1], 4],
  [[1, 1, 1, 2], 1],
];

var passed = 0;
tests.forEach(function check(test) {
  var input = test[0];
  var before = JSON.stringify(input);
  var actual = secondLargest(input);
  var untouched = JSON.stringify(input) === before;
  var pass = actual === test[1] && untouched;
  if (pass) passed++;
  console.log(
    (pass ? "PASS" : "FAIL") + "  " + JSON.stringify(input) + " -> " + actual +
      (actual !== test[1] ? " (expected " + test[1] + ")" : "") +
      (untouched ? "" : " (the input array was changed)")
  );
});
console.log(passed + " of " + tests.length + " passed");
`,
  },

  // ---- Template (copy this to start a new problem) ---------------------------------------------------------------
  {
    id: "dsa-template",
    lang: "dsa",
    group: "Template",
    title: "Template: problem, solution, tests",
    code: `// PROBLEM (replace with the real one): return the sum of the numbers in an array.
//   sumArray([1, 2, 3]) -> 6        sumArray([]) -> 0
// GOAL: time O(n), extra space O(1).

function sumArray(numbers) {
  var total = 0;
  for (var i = 0; i < numbers.length; i++) {
    total += numbers[i];
  }
  return total;
}

// Each test is [input, expected output]. Add the edge cases: empty, one item, duplicates, negatives.
var tests = [
  [[1, 2, 3], 6],
  [[], 0],
  [[-1, 1], 0],
];

tests.forEach(function check(test) {
  var actual = sumArray(test[0]);
  var pass = actual === test[1];
  console.log((pass ? "PASS" : "FAIL") + "  " + JSON.stringify(test[0]) + " -> " + actual + (pass ? "" : " (expected " + test[1] + ")"));
});
`,
  },
];

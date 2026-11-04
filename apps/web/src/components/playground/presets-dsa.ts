import type { Preset } from "./presets";

/**
 * DSA starters. Each one is a problem, a solution and a few tests that print PASS or FAIL, so the console tells you at once
 * whether the code is right. They run like JavaScript examples.
 *
 * To add one: copy an entry, give it a new unique `id`, a `title` like "Two Sum" and a `group` like "Arrays and hashing".
 * Examples of the same group are listed together in the Example menu.
 */
export const DSA_PRESETS: Preset[] = [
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

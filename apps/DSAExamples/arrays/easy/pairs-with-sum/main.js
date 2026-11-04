// Pairs that add up to a target
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// A loop inside a loop:
//   the outer loop picks the first number (position i)
//   the inner loop looks at every number AFTER it (position j, starting at i + 1)
// Starting j at i + 1 means a number is never paired with itself and each pair is looked at once ([0, 1] but not also [1, 0]).
// Cost: for n numbers the inner loop runs about n * (n - 1) / 2 times, so time is O(n²) and extra space is O(1) besides the answer.
// (To do it in O(n), remember the numbers you have seen in a Map instead of the inner loop.)

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(numbers, target) {
  const pairs = [];

  for (let i = 0; i < numbers.length; i++) {
    // outer loop: the first number of the pair
    for (let j = i + 1; j < numbers.length; j++) {
      // inner loop: every number after it
      if (numbers[i] + numbers[j] === target) {
        pairs.push([i, j]);
      }
    }
  }

  return pairs;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(solve([1, 2, 3, 4, 5], 5)); // [[0, 3], [1, 2]]
  console.log(solve([2, 2, 2], 4)); // [[0, 1], [0, 2], [1, 2]]
  console.log(solve([5], 10)); // []
}

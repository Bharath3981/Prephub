// Missing number
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(n) time and O(1) space (every item must be looked at once; a running total or an XOR needs no extra storage).
// This solution: O(n) time (one loop over the array) and O(1) space (only n, totalSum and partialSum). It reaches the best possible.
function solve(nums) {
  // your code
  const n = nums.length;
  const totalSum = n * (n + 1)/2; // This is to find the sum of n numbers
  let partialSum = nums[0];
  for(let i=1; i < nums.length; i++) {
    partialSum+=nums[i];
  }
  return totalSum - partialSum;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(solve([3, 0, 1])); // 2
  console.log(solve([0, 1])); // 2
  console.log(solve([9, 6, 4, 2, 3, 5, 7, 0, 1])); // 8
}

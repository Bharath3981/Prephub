// Single number
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(n) time and O(1) space (every item must be looked at once; an XOR of all items cancels the pairs, no extra storage).
// This solution: to be added after the solution is written.
function solve(nums) {
  // your code
  let missingNumber = nums[0];
  for(let i=1; i < nums.length; i++) {
    missingNumber = missingNumber ^ nums[i];
  }
  return missingNumber;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(solve([2, 2, 1])); // 1
  console.log(solve([4, 1, 2, 1, 2])); // 4
  console.log(solve([1])); // 1
}

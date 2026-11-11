// Sum of an array (recursion)
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Use recursion (no loop, no reduce) and do not change the array. A recursive function needs a base case (where it stops calling
// itself) and a recursive case (a smaller version of the same problem). You may add a second parameter, such as an index.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(n) time and O(1) space with a loop. Recursive: O(n) time (n calls) and O(n) space (the call stack); with slice on every call: O(n^2).
// This solution: O(n^2) time (n calls, and each call copies the rest of the array with slice: n + (n - 1) + ... + 1 items copied) and O(n^2) space (n calls wait on the call stack, and each one holds its own copy of the rest of the array).
// With an index instead of slice it would be O(n) time and O(n) space (only the call stack).
function sumOfArray(nums) {
  // your code
  if(nums.length === 0) return 0;
  let sum=0;
  sum = nums[0] + sumOfArray(nums.slice(1));
  return sum;
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return sumOfArray(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(sumOfArray([1, 2, 3, 4])); // 10
  console.log(sumOfArray([5])); // 5
  console.log(sumOfArray([])); // 0
}

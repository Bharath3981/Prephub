// Sum of n numbers (recursion)
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Use recursion: sumOfN calls itself with a smaller n, and has a base case where it stops calling itself.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = false;

// Best possible: O(1) time and O(1) space with the formula n * (n + 1) / 2. The recursive way: O(n) time (n calls) and O(n) space (the call stack).
// This solution: O(n) time (n calls, each doing one addition) and O(n) space (n calls wait on the call stack at the deepest point; nothing else grows).
function sumOfN(n) {
  let sum = 0;
  if(n===0)return 0;
  
  sum = sumOfN(n-1);
  sum += n;
  return sum;
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return sumOfN(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(sumOfN(5)); // 15
  //console.log(sumOfN(1)); // 1
  //console.log(sumOfN(0)); // 0
}

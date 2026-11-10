// Sum of n numbers (recursion)
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Use recursion: solve calls itself with a smaller n, and has a base case where it stops calling itself.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = false;

// Best possible: O(1) time and O(1) space with the formula n * (n + 1) / 2. The recursive way: O(n) time (n calls) and O(n) space (the call stack).
// This solution: to be added after the solution is written.
function solve(n) {
  let sum = 0;
  if(n===0)return;
  sum += n;
  solve(n-1);
  
  return sum;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(solve(5)); // 15
  //console.log(solve(1)); // 1
  //console.log(solve(0)); // 0
}

// Factorial (recursion)
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Use recursion (no loop): factorial calls itself with a smaller n, and has a base case where it stops calling itself.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(n) time and O(1) space with a loop. Recursive: O(n) time (n calls) and O(n) space (the call stack).
// This solution: to be added after the solution is written.
function factorial(n) {
  // your code
  if(n === 1 || n === 0) return 1;
  let fact = 1;
  fact = n * factorial(n-1);
  return fact;
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return factorial(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(factorial(5)); // 120
  console.log(factorial(1)); // 1
  console.log(factorial(0)); // 1
}

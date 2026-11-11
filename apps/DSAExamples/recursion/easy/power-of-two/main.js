// Power of two (recursion)
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Use recursion (no loop): isPowerOfTwo calls itself with a smaller number, and has base cases where it stops calling itself.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = false;

// Best possible: O(1) time and O(1) space with a bit check. Recursive (divide by 2 on every call): O(log n) time and O(log n) space (the call stack).
// This solution: to be added after the solution is written.
function isPowerOfTwo(n) {
  // your code
  if(n/2 === 1) return true;
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return isPowerOfTwo(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(isPowerOfTwo(1)); // true
  console.log(isPowerOfTwo(16)); // true
  console.log(isPowerOfTwo(3)); // false
}

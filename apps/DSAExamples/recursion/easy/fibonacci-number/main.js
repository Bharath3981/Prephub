// Fibonacci number (recursion)
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Use recursion (no loop): fibonacci calls itself with smaller numbers, and has base cases where it stops calling itself.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(n) time and O(1) space with a loop (O(log n) time with fast doubling).
// Plain recursion with two calls: O(2^n) time and O(n) space (the call stack). With memoization: O(n) time and O(n) space.
// fibonacci (loop): O(n) time (n - 1 passes through the loop) and O(1) space (only fib1, fib2, fib and i). It reaches the best possible for a loop.
function fibonacci(n) {
  // your code
  if (n == 0 || n == 1) return n;
  let fib1 = 0;
  let fib2 = 1;
  let fib = fib1 + fib2;
  for (i = 1; i < n; i++) {
    fib = fib1 + fib2;
    //console.log(fib)
    fib1 = fib2;
    fib2 = fib;
  }
  return fib;
}

// fib (recursion, the one the tests run): O(2^n) time (to be exact O(1.618^n): every call makes two more calls, and the same values are calculated again and again)
// and O(n) space (the deepest chain of calls is n long, and those calls wait on the call stack).
var fib = function (n) {
  let fibMap = new Map();
  const fibRec = (n) => {
    if (n == 0) return 0;
    if (n == 1) return 1;
    let currValue = fibMap.get(n);
    if (currValue === undefined) {
      currValue = fibRec(n - 1) + fibRec(n - 2);
      fibMap.set(n, currValue);
    }
    return currValue;
  };
  return fibRec(n);
};

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return fib(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(fib(8)); // 21
  console.log(fib(3)); // 2
  console.log(fib(4)); // 3
}

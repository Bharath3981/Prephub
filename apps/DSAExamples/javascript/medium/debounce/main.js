// Debounce
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// solve(fn, t) returns the debounced version of fn. The tests use a fake clock (setTimeout and clearTimeout are replaced while a case
// runs), so use the global setTimeout and clearTimeout, and the tests finish instantly instead of waiting.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(fn, t) {
  // your code
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const start = Date.now();
  const dlog = solve((...inputs) => console.log(Date.now() - start, inputs), 50);
  setTimeout(() => dlog(1), 50);
  setTimeout(() => dlog(2), 75); // only this one runs, at about 125 ms, with [2]
}

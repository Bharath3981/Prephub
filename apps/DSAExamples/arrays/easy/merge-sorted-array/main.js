// Merge sorted array
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// The merged result is stored inside nums1 (nothing is returned): the tests read nums1 after your function runs.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(nums1, m, nums2, n) {
  // your code
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const nums1 = [1, 2, 3, 0, 0, 0];
  solve(nums1, 3, [2, 5, 6], 3);
  console.log(nums1); // [1, 2, 2, 3, 5, 6]
}

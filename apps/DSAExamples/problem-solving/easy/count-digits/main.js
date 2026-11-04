// Count digits
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(number) {
  let num = Math.abs(number);
  if(number == 0) {
    return 1;
  }
  let count = 0;
  while(num > 0) {
    num = parseInt(num/10);
    count++;
  }
  return count;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(solve(13)); // 4
  console.log(solve(1000)); // 1
  console.log(solve(-13)); // 4
}

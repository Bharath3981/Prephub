// Palindrome number
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(number) {
  if(number == 0) {
    return true;
  }
  if(number < 0) {
    return false;
  }
  let num = number;
  let resultNumber = "";
  while( num > 0) {
    const reminder = num%10;
    num = parseInt(num/10);
    resultNumber = resultNumber+reminder;
  }
  return parseInt(resultNumber) === number? true: false;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(solve(121)); // true
  console.log(solve(123)); // false
  console.log(solve(-121)); // false
}

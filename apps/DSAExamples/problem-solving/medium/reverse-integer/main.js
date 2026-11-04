// Reverse an integer
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = false;

function solve(number) {
  // your code
  let numberCopy = Math.abs(number);
  let num = numberCopy;
  let rev = 0;
  while(numberCopy > 0) {
    let last = numberCopy % 10;
    rev = (10*rev)+last;
    numberCopy = Math.floor(numberCopy/10);
  }
  const limit = Math.pow(2, 31);
    if(rev < -limit || rev >  limit - 1) return 0;
  return number < 0? -rev: rev;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  //console.log(solve(123)); // 321
  //console.log(solve(-123)); // -321
  //console.log(solve(120)); // 21
  console.log(solve(1534236469)); // 0  (9646324351 does not fit in 32 bits)
}

// Reverse string
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// The array of characters is reversed in place, with O(1) extra memory. Nothing needs to be returned: the tests read the array after
// your function runs. Do not build and return a new array.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(s) {
  // your code
  let temp = "";
  for(i=0; i < s.length/2; i++) {
    temp = s[i];
    s[i] = s[s.length - 1 - i];
    s[s.length - 1 -i] = temp;
  }
  return s;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const s = ["h", "e", "l", "l", "o"];
  solve(s);
  console.log(s); // ["o", "l", "l", "e", "h"]
}

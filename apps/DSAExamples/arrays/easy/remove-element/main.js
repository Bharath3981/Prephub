// Remove element
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// The array is changed in place and you return k, the number of items that are not equal to val. The tests read the array after your
// function returns: its first k items must be the items that are not val (in any order). Do not return a new array.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(nums, val) {
  let x = 0;
  for(let i=0; i < nums.length; i++) {
    if(nums[i] !== val) {
      nums[x]=nums[i];
      x++;
    }
  }
  return x;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const nums = [0, 1, 2, 2, 3, 0, 4, 2];
  const k = solve(nums, 2);
  console.log(k, nums.slice(0, k)); // 5, the items 0, 1, 4, 0, 3 in any order
}

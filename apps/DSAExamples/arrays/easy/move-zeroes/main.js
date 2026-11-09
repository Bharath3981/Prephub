// Move zeroes
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// The array is changed in place and nothing is returned: the tests read the array after your function runs.
// Do not build and return a new array.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(n) time and O(1) space (every item must be looked at once, and it can be done in place).
// This solution: O(n) time (one loop over the array) and O(1) space (only i, j and temp). It reaches the best possible.
function solve(nums) {
  let temp = nums[0];
  let i=0;
  for(let j=1; j<nums.length; j++) {
    if(nums[i] === 0 && nums[j] !== 0) {
      temp = nums[i];
      nums[i] = nums[j];
      nums[j] = temp;
      i++;
    } else if(nums[i] !== 0 ){
      i++;
    }
    
  }
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const nums = [1,2,3,4,0,0,0,0,4,0,8,0,7,0,2,0,5,0,0,0,0,0,7,7];
  solve(nums);
  console.log(nums); // [1, 3, 12, 0, 0]
}

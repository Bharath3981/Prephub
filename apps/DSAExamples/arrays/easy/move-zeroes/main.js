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
  const nums = [1,2,3,4,0];
  solve(nums);
  console.log(nums); // [1, 3, 12, 0, 0]
}

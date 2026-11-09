// Max consecutive ones
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(n) time and O(1) space (every item must be looked at once; only a running count and the best count are needed).
// This solution: O(n) time (one loop over the array) and O(1) space (only currCount and maxCount). It reaches the best possible.
function solve(nums) {
  // your code
  let currCount = 0;
  let maxCount = 0;
  for(let i=0; i<nums.length; i++) {
    if(nums[i] === 1) {
      currCount++;
      if(currCount > maxCount) {
        maxCount = currCount;
      };
    } else if(nums[i] === 0) {
      currCount = 0;
    }
  }
  return maxCount;
}

function solve1(nums) {
  // your code
  let currCount = 0;
  let maxCount = 0;
  for(let i=0; i<nums.length; i++) {
    if(nums[i] === 1) {
      currCount++;
      
    } else if(nums[i] === 0) {
      if(currCount > maxCount) {
        maxCount = currCount;
      };
      currCount = 0;
    }
  }
  return Math.max(currCount, maxCount);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(solve([1, 1, 0, 1, 1, 1])); // 3
  console.log(solve([1, 0, 1, 1, 0, 1])); // 2
}

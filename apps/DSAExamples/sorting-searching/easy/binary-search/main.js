// Binary search
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// The array is sorted and has no repeated values. It must be O(log n): on the long arrays the tests count how many items are read.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(log n) time and O(1) space with a loop. A recursive binary search: O(log n) time and O(log n) space (the call stack).
// This solution: O(log n) time (the range between leftIndex and rightIndex is halved on every pass of the loop, so at most about log2 n passes: 14 for 10000 items) and O(1) space (only rightIndex, leftIndex and middleIndex). It reaches the best possible.
function binarySearch(nums, target) {
  // your code
  let rightIndex = nums.length - 1;
  let leftIndex = 0;
  let middleIndex = Math.floor((leftIndex + rightIndex) / 2);
  while (nums[middleIndex] != target) {
    if (target > nums[middleIndex]) {
      leftIndex = middleIndex + 1;
    } else {
      rightIndex = middleIndex - 1;
    }
    if (leftIndex > rightIndex) return -1;
    middleIndex = Math.floor((leftIndex + rightIndex) / 2);
  }
  return middleIndex;
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return binarySearch(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(binarySearch([-1, 0, 3, 5, 9, 12], 9)); // 4
  console.log(binarySearch([-1, 0, 3, 5, 9, 12], 2)); // -1
}

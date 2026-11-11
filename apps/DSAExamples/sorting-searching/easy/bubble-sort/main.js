// Bubble sort
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Sort the array in place with bubble sort (no built-in sort). The tests read the array after your function runs, so a sorted copy that
// is only returned does not count. You may also return the array.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible for bubble sort: O(n) time (already sorted, stop after a pass with no swap) and O(1) space.
// Average and worst case: O(n^2) time (n passes with about n comparisons each) and O(1) space (it sorts in place).
// This solution: to be added after the solution is written.
function bubbleSort(nums) {
  let isSorted = false;
  let iterated = 0;
  while (!isSorted) {
    let temp = 0;
    isSorted = true;
    for (let i = 0; i < nums.length - iterated; i++) {
      if (nums[i] > nums[i + 1]) {
        isSorted = false;
        temp = nums[i];
        nums[i] = nums[i + 1];
        nums[i + 1] = temp;
      }
    }
    iterated++;
  }
  return nums;
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return bubbleSort(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const nums = [5, 1, 4, 2, 8];
  bubbleSort(nums);
  console.log(nums); // [1, 2, 4, 5, 8]
}

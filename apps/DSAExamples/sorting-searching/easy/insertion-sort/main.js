// Insertion sort
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Sort the array in place with insertion sort (no built-in sort). The tests read the array after your function runs, so a sorted copy that
// is only returned does not count. On the sorted and nearly sorted cases the tests count how many items are read: stop looking as soon as the key is in place.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// For insertion sort: O(n) time in the best case (already sorted), O(n^2) time in the average and worst case (reversed), O(1) space (in place), stable.
// This solution: O(n) time in the best case (an already sorted array: the first comparison of every key fails, so the break stops the inner loop at once, about n comparisons)
// and O(n^2) time in the average and worst case (a reversed array: every key swaps all the way to the left, about n^2 / 2 swaps). O(1) space (only sorted, tempEle and i). It is stable: equal items are not swapped, because the swap needs nums[i - 1] > nums[i].
function insertionSort(nums) {
  // your code
  let sorted = 1;
  let tempEle = 0;
  while (nums.length > sorted) {
    for (let i = sorted; i > 0; i--) {
      if (nums[i - 1] > nums[i]) {
        tempEle = nums[i];
        nums[i] = nums[i - 1];
        nums[i - 1] = tempEle;
      } else {
        break;
      }
    }
    sorted++;
  }
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return insertionSort(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const nums = [12, 11, 13, 5, 6];
  insertionSort(nums);
  console.log(nums); // [5, 6, 11, 12, 13]
}

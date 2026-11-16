// Selection sort
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Sort the array in place with selection sort (no built-in sort). The tests read the array after your function runs, so a sorted copy that
// is only returned does not count. Selection sort swaps at most once per round: the tests count the writes into the array.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// For selection sort: O(n^2) time in the best, average and worst case (every round looks at all the items after it), O(1) space (in place), at most n - 1 swaps.
// This solution: O(n^2) time in the best, average and worst case (round i always scans all the items from i to the end: n + (n - 1) + ... + 1 = about n^2 / 2 comparisons, even for a sorted array) and O(1) space (only sortedIndex, leastIndex, temp and i).
// It swaps at most once per round (only when a smaller item was found), so at most n - 1 swaps. The isSorted flag only says that no smaller item was found in this round, so it cannot stop the whole sort early.
function selectionSort(nums) {
  // your code
  let sortedIndex = 0;
  let leastIndex = 0;
  let temp = 0;
  while (sortedIndex < nums.length - 1) {
    let isSorted = true;
    leastIndex = sortedIndex;
    for (let i = sortedIndex; i < nums.length; i++) {
      if (nums[leastIndex] > nums[i]) {
        leastIndex = i;
        isSorted = false;
      }
    }
    if (!isSorted) {
      temp = nums[sortedIndex];
      nums[sortedIndex] = nums[leastIndex];
      nums[leastIndex] = temp;
    }

    sortedIndex++;
  }
  return nums;
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return selectionSort(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const nums = [2, 3, 4, 5, 1];
  selectionSort(nums);
  console.log(nums); // [11, 12, 22, 25, 64]
}

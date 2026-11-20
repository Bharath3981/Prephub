// Merge sort
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Return a new sorted array and do not change nums (no built-in sort). Split in two halves, sort each half with merge sort (recursion),
// and merge the two sorted halves. You can write the merge as its own function, for example merge(left, right).

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// For merge sort: O(n log n) time in the best, average and worst case (log2 n levels, every level merges n items), O(n) extra space (the merged arrays) plus O(log n) for the call stack, stable.
// This solution: to be added after the solution is written.
function mergeSortedArrays(nums1, nums2) {
  let p1 = 0;
  let p2 = 0;
  let maxLength = nums1.length + nums2.length;
  let resultArray = [];
  for (let i = 0; i < maxLength; i++) {
    if (p1 >= nums1.length || (p2 < nums2.length && nums1[p1] > nums2[p2])) {
      resultArray.push(nums2[p2]); // take from nums2
      p2++;
    } else {
      resultArray.push(nums1[p1]); // take from nums1
      p1++;
    }
  }
  return resultArray;
}

function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  let mid = parseInt(arr.length / 2);
  let left = mergeSort(arr.slice(0, mid));
  let right = mergeSort(arr.slice(mid));
  return mergeSortedArrays(left, right);
}

// The tests page runs solve, which only calls the named method.
function solve(...args) {
  return mergeSort(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  //console.log(mergeSortedArrays([3, 10, 27, 33], [5, 7, 18, 26, 45, 55, 56]));
  console.log(mergeSort([38, 27, 43, 3, 9, 82, 10])); // [3, 9, 10, 27, 38, 43, 82]
  console.log(mergeSort([3, 3, 1])); // [1, 3, 3]
  console.log(mergeSort([])); // []
}

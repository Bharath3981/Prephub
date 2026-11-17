// Merge sorted array
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// The merged result is stored inside nums1 (nothing is returned): the tests read nums1 after your function runs.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = false;

function solve(nums1, m, nums2, n) {
  // your code
  const nums1Copy = nums1.slice(0, m);
  let p1 = m - 1;
  let p2 = n - 1;
  for (let i = m + n - 1; i >= 0; i--) {
    if (p2 < 0) break;
    if (p1 < 0 || nums1[p1] < nums2[p2]) {
      nums1[i] = nums2[p2];
      p2--;
    } else {
      nums1[i] = nums1Copy[p1];
      p1--;
    }
  }
}

function solve1(nums1, m, nums2, n) {
  // your code
  const nums1Copy = nums1.slice(0, m);
  let p1 = 0;
  let p2 = 0;
  let maxLength = m > n ? m : n;
  for (let i = 0; i < m + n; i++) {
    if ((nums1Copy[p1] !== undefined && nums1Copy[p1] < nums2[p2]) || !(nums2[p2] !== undefined)) {
      nums1[i] = nums1Copy[p1];
      p1++;
    } else {
      nums1[i] = nums2[p2];
      p2++;
    }
  }
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const nums1 = [1, 2, 3, 0, 0, 0];
  solve(nums1, 3, [2, 5, 6], 3);
  console.log(nums1); // [1, 2, 2, 3, 5, 6]
}

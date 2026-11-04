// Second largest number
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Idea: one pass that keeps the largest and the second largest value seen so far. Time O(n), extra space O(1).

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = false;

function solve(numbers) {
  let firstLargest = -Infinity;
  let secondLargest = -Infinity;
  numbers.forEach((number) => {
    if(number > firstLargest) {
      secondLargest = firstLargest;
      firstLargest = number;
    } else if( number > secondLargest && number != firstLargest ) {
      secondLargest = number;
    }
  });
  return secondLargest == -Infinity? null : secondLargest;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  //console.log(solve([3, 1, 4, 1, 5])); // 4
  console.log(solve([5, 5, 3])); // 3
  //console.log(solve([7, 7])); // null
}

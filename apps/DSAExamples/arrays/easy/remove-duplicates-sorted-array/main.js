// Remove duplicates from a sorted array
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// The array is changed in place and you return k, the number of unique values. The tests read the array after your function returns:
// its first k items must be the unique values in order. Do not return a new array.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(arr) {
  if(arr.length == 0) {return 0;}
  let x = 0;
  for(let i=0; i<arr.length; i++) {
    if( arr[i] > arr[x] ) {
      x++;
      arr[x] = arr[i];
    }
  }
  return x+1;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  const numbers = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4];
  const k = solve(numbers);
  console.log(k); // 5
}

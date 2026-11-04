// Star triangle
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Printing a pattern is a loop inside a loop:
//   the outer loop goes through the lines (row 1, row 2, ... row n)
//   the inner loop adds the stars of the current line (as many as the row number)
// The line is built as a string in the inner loop and added to the result when the inner loop is done.
//
// n = 3:   row 1 -> "*"      inner loop runs 1 time
//          row 2 -> "**"     inner loop runs 2 times
//          row 3 -> "***"    inner loop runs 3 times
// The inner loop runs 1 + 2 + ... + n = n * (n + 1) / 2 times in total, so the time is O(n²).

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

function solve(n) {
  const lines = [];

  for (let row = 1; row <= n; row++) {
    // outer loop: one pass for each line
    let line = "";
    for (let star = 1; star <= row; star++) {
      // inner loop: the stars of this line
      line += "*";
    }
    lines.push(line);
  }

  return lines;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  solve(5).forEach((line) => console.log(line)); // prints the triangle, one line per console.log
  console.log(solve(3)); // [ '*', '**', '***' ]
  console.log(solve(0)); // []
}

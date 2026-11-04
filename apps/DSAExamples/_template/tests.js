// The test cases for __TITLE__. They live outside main.js. The problem page runs them and shows PASS or FAIL when RUN_TESTS is true in main.js.
//
// args     the list of arguments passed to solve(...)
// expected the exact result (arrays and objects are compared by their contents)
// name     optional label shown instead of the arguments
// compare  optional function (actual, expected) => boolean, for answers that can come in more than one order
//
// The panel also checks that solve did not change its arguments (add `export const mutates = true;` if it is allowed to).

export const tests = [
  { args: [[]], expected: undefined },
];

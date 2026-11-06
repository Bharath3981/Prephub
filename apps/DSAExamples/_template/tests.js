// The test cases for __TITLE__. They live outside main.js. The problem page runs them and shows PASS or FAIL when RUN_TESTS is true in main.js.
//
// args     the list of arguments passed to solve(...)
// expected the exact result (arrays and objects are compared by their contents)
// name     optional label shown instead of the arguments
// compare  optional function (actual, expected, args) => boolean, for answers that can come in more than one order, or when the
//          array in args must be checked after the call (a problem that changes its array in place)
// display  optional function (actual, args) => string, to describe what solve gave (and the changed args) in the "Got" column
// run     optional function (solve) => actual, to drive solve yourself instead of solve(...args), e.g. with a fake clock for timers
// expectedLabel  optional text for the "Expected" column, for an expected value that is very long
//
// The panel also checks that solve did not change its arguments (add `export const mutates = true;` if it is allowed to).

export const tests = [
  { args: [[]], expected: undefined },
];

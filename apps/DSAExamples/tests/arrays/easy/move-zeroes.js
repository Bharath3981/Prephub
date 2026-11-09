// The test cases for "Move zeroes". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js.
//
// solve(nums) moves every 0 to the end of the array in place and returns nothing. A case passes when the array, read AFTER the call,
// is the items that are not 0 (in their original order) followed by the zeros.

export const mutates = true; // solve is meant to change its array, so the panel does not complain about that

const shortText = (items) => (items.length > 20 ? `${JSON.stringify(items.slice(0, 10))} ... ${JSON.stringify(items.slice(-6))} (${items.length} items)` : JSON.stringify(items));

/** One case: the array `input` is changed by solve(input); it must become the non-zero items in order, then the zeros. */
const moveCase = (name, input) => {
  const nonZero = input.filter((value) => value !== 0);
  const expected = [...nonZero, ...Array(input.length - nonZero.length).fill(0)];
  return {
    name,
    args: [input],
    expected,
    expectedLabel: shortText(expected),
    compare: (_returned, expected, args) => args[0].length === expected.length && expected.every((value, i) => args[0][i] === value),
    display: (_returned, args) => shortText(args[0]),
  };
};

const long = (length, at) => Array.from({ length }, (_, i) => at(i));

export const tests = [
  // the examples from the description
  moveCase("[0, 1, 0, 3, 12]", [0, 1, 0, 3, 12]),
  moveCase("[0]", [0]),

  // one or two items
  moveCase("one item, not zero", [5]),
  moveCase("two zeros", [0, 0]),
  moveCase("zero then a number", [0, 7]),
  moveCase("a number then zero", [7, 0]),
  moveCase("two numbers", [7, 8]),

  // no zeros, only zeros
  moveCase("no zeros", [1, 2, 3, 4, 5]),
  moveCase("all zeros", [0, 0, 0, 0, 0]),

  // where the zeros are
  moveCase("zeros at the start", [0, 0, 0, 1, 2, 3]),
  moveCase("zeros at the end already", [1, 2, 3, 0, 0, 0]),
  moveCase("one zero in the middle", [1, 2, 0, 3, 4]),
  moveCase("one zero at the start", [0, 1, 2, 3]),
  moveCase("one zero at the end", [1, 2, 3, 0]),
  moveCase("a group of zeros in the middle", [1, 0, 0, 0, 2]),
  moveCase("zeros between every item", [0, 1, 0, 2, 0, 3, 0]),
  moveCase("zeros and numbers alternate", [1, 0, 2, 0, 3, 0]),
  moveCase("zero at both ends", [0, 4, 5, 0]),
  moveCase("two groups of zeros", [0, 0, 1, 2, 0, 0, 3]),

  // the order of the non-zero items must stay
  moveCase("order is kept (not sorted)", [9, 0, 3, 0, 7, 1]),
  moveCase("descending numbers", [0, 5, 4, 0, 3, 2, 1]),
  moveCase("repeated numbers", [2, 0, 2, 0, 2, 3, 3]),
  moveCase("the same number everywhere with zeros", [4, 0, 4, 4, 0]),

  // negatives and big values
  moveCase("negative numbers", [0, -1, 0, -3, -12]),
  moveCase("negatives and positives", [-5, 0, 5, 0, -5]),
  moveCase("the smallest and biggest values", [0, -2147483648, 0, 2147483647, 0]),
  moveCase("no zeros, extreme values", [2147483647, -2147483648]),
  moveCase("numbers that look like zero but are not", [0.5, 0, -0.5, 0, 1e-9]),

  // long arrays
  moveCase("10000 items, no zeros", long(10000, (i) => i + 1)),
  moveCase("10000 zeros", Array(10000).fill(0)),
  moveCase("10000 items, every other one is zero", long(10000, (i) => (i % 2 === 0 ? 0 : i))),
  moveCase("10000 items, zeros first then numbers", long(10000, (i) => (i < 5000 ? 0 : i))),
  moveCase("10000 items, numbers first then zeros", long(10000, (i) => (i < 5000 ? i + 1 : 0))),
  moveCase("10000 items, only the first is not zero", long(10000, (i) => (i === 0 ? 8 : 0))),
  moveCase("10000 items, only the last is not zero", long(10000, (i) => (i === 9999 ? 8 : 0))),
  moveCase("10000 items, one zero in ten", long(10000, (i) => (i % 10 === 0 ? 0 : (i % 7) - 3 || 11))),
];

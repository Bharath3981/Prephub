// The test cases for "Merge sort". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [nums], expected = the items of nums in ascending order. solve must RETURN a new
// sorted array and must not change nums: the panel marks a case as FAIL when the input was changed.
//
// The tests cannot prove that the code is a merge sort or that it is O(n log n). The long cases (up to 10000 items) show the time of each
// case in the Time column: a merge sort needs a few milliseconds there, the simple O(n^2) sorts need much more.

/** A small seeded random generator, so the "random" cases are the same on every run. */
const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const randomItems = (length, seed, low = -100000, high = 100000) => {
  const random = seeded(seed);
  return Array.from({ length }, () => low + Math.floor(random() * (high - low + 1)));
};

const shortText = (items) => (items.length > 20 ? `${JSON.stringify(items.slice(0, 8))} ... ${JSON.stringify(items.slice(-4))} (${items.length} items)` : JSON.stringify(items));

const sortCase = (name, input) => {
  const expected = [...input].sort((a, b) => a - b);
  return {
    name,
    args: [input],
    expected,
    expectedLabel: shortText(expected),
    compare: (actual, expectedItems) => Array.isArray(actual) && actual.length === expectedItems.length && expectedItems.every((value, i) => actual[i] === value),
    display: (actual) => (Array.isArray(actual) ? shortText(actual) : `returned ${String(actual)}  (it must return the sorted array)`),
  };
};

const range = (length, at) => Array.from({ length }, (_, i) => at(i));

export const tests = [
  // the examples from the description
  sortCase("[38, 27, 43, 3, 9, 82, 10]", [38, 27, 43, 3, 9, 82, 10]),
  sortCase("[3, 3, 1]", [3, 3, 1]),
  sortCase("empty array", []),

  // one or two items (the base cases of the recursion)
  sortCase("one item", [7]),
  sortCase("two items, in order", [1, 2]),
  sortCase("two items, swapped", [2, 1]),
  sortCase("two equal items", [4, 4]),

  // three to eight items: every length splits in a different place
  sortCase("three items", [3, 1, 2]),
  sortCase("four items (splits 2 + 2)", [4, 3, 2, 1]),
  sortCase("five items (splits 2 + 3)", [5, 2, 4, 1, 3]),
  sortCase("six items", [6, 5, 4, 1, 2, 3]),
  sortCase("seven items", [7, 3, 5, 1, 6, 2, 4]),
  sortCase("eight items (splits 4 + 4)", [8, 7, 6, 5, 4, 3, 2, 1]),

  // one half is all smaller or all bigger than the other (the merge runs out of one side at once)
  sortCase("the left half is all smaller", [1, 2, 3, 9, 8, 7]),
  sortCase("the right half is all smaller", [9, 8, 7, 1, 2, 3]),
  sortCase("the halves interleave", [1, 3, 5, 2, 4, 6]),
  sortCase("the halves interleave, the other way", [2, 4, 6, 1, 3, 5]),
  sortCase("one item of the right half goes first", [4, 5, 6, 7, 1]),
  sortCase("one item of the left half goes last", [9, 1, 2, 3, 4]),

  // already sorted, reversed, equal
  sortCase("already sorted", [1, 2, 3, 4, 5]),
  sortCase("reversed", [5, 4, 3, 2, 1]),
  sortCase("sorted with duplicates", [1, 1, 2, 2, 3, 3]),
  sortCase("all items equal", [6, 6, 6, 6, 6]),

  // duplicates
  sortCase("duplicates", [4, 2, 4, 1, 2, 4]),
  sortCase("two values only", [1, 0, 1, 0, 1, 0, 0, 1]),
  sortCase("the same value in both halves", [5, 3, 5, 5, 3, 5]),

  // negatives and zero
  sortCase("negatives", [-3, -1, -2, -5, -4]),
  sortCase("negatives, zero and positives", [3, -2, 0, 5, -7, 0, 2]),
  sortCase("zeros only", [0, 0, 0]),
  sortCase("0 and -1", [0, -1, 0, -1]),

  // numbers that a text sort would put in the wrong order
  sortCase("10 and 9 (a text sort gives 10 before 9)", [10, 9, 100, 1, 2]),
  sortCase("negative numbers of different lengths", [-10, -9, -100, -1]),
  sortCase("the limits of the constraints", [100000, -100000, 0, 99999, -99999]),

  // longer arrays
  sortCase("20 random items", randomItems(20, 31)),
  sortCase("100 random items", randomItems(100, 32)),
  sortCase("128 items (a power of two), reversed", range(128, (i) => 128 - i)),
  sortCase("129 items, random", randomItems(129, 33)),
  sortCase("1000 random items", randomItems(1000, 34)),
  sortCase("1000 items, only 3 different values", randomItems(1000, 35, -1, 1)),
  sortCase("1000 items, the smallest is last", range(1000, (i) => (i === 999 ? -100000 : i))),
  sortCase("1000 items, the biggest is first", range(1000, (i) => (i === 0 ? 100000 : i))),
  sortCase("10000 random items", randomItems(10000, 36)),
  sortCase("10000 items, reversed", range(10000, (i) => 5000 - i)),
  sortCase("10000 items, already sorted", range(10000, (i) => i - 5000)),
  sortCase("10000 items, all equal", Array(10000).fill(3)),
  sortCase("10000 items, only 5 different values", randomItems(10000, 37, 1, 5)),
];

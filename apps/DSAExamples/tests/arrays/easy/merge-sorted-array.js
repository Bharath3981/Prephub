// The test cases for "Merge sorted array". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js.
//
// solve(nums1, m, nums2, n) stores the merged, sorted array in nums1 and returns nothing. A case passes when nums1, read AFTER the call,
// holds all m + n items in sorted order. Each case is built from the two real lists: nums1 gets n zeros after its m real items.

export const mutates = true; // solve is meant to change nums1, so the panel does not complain about that

const byValue = (a, b) => a - b;
const shortText = (items) => (items.length > 20 ? `${JSON.stringify(items.slice(0, 8))} ... ${JSON.stringify(items.slice(-4))} (${items.length} items)` : JSON.stringify(items));

/** One case: `first` and `second` are the two sorted lists; nums1 = first + n zeros, nums2 = second. */
const mergeCase = (name, first, second) => {
  const merged = [...first, ...second].sort(byValue);
  return {
    name,
    args: [[...first, ...Array(second.length).fill(0)], first.length, [...second], second.length],
    expected: merged,
    expectedLabel: shortText(merged),
    compare: (_returned, expected, args) => args[0].length === expected.length && expected.every((value, i) => args[0][i] === value),
    display: (_returned, args) => `nums1 = ${shortText(args[0])}`,
  };
};

const range = (length, step, from = 0) => Array.from({ length }, (_, i) => from + i * step);

export const tests = [
  // the examples from the description
  mergeCase("[1, 2, 3] + [2, 5, 6]", [1, 2, 3], [2, 5, 6]),
  mergeCase("[1] + []", [1], []),
  mergeCase("[] + [1]", [], [1]),

  // one side is empty
  mergeCase("nums2 is empty", [1, 2, 3, 4], []),
  mergeCase("nums1 has no real items", [], [1, 2, 3, 4]),
  mergeCase("nums1 has no real items, all negative (the 0 room is bigger than all)", [], [-5, -3, -1]),
  mergeCase("nums1 has no real items, one item", [], [-7]),
  mergeCase("nums2 is empty, one item in nums1", [-7], []),

  // one item each
  mergeCase("one item each, nums1 smaller", [1], [2]),
  mergeCase("one item each, nums2 smaller", [2], [1]),
  mergeCase("one item each, equal", [3], [3]),
  mergeCase("one item each, both 0", [0], [0]),

  // whole blocks
  mergeCase("all of nums2 comes after nums1", [1, 2, 3], [4, 5, 6]),
  mergeCase("all of nums2 comes before nums1", [4, 5, 6], [1, 2, 3]),
  mergeCase("nums2 goes in the middle of nums1", [1, 2, 7, 8], [4, 5]),
  mergeCase("nums1 goes in the middle of nums2", [4, 5], [1, 2, 7, 8]),

  // interleaving and different sizes
  mergeCase("items alternate", [1, 3, 5, 7], [2, 4, 6, 8]),
  mergeCase("nums1 is longer", [1, 2, 3, 4, 5, 6], [3]),
  mergeCase("nums2 is longer", [3], [1, 2, 3, 4, 5, 6]),
  mergeCase("equal items in both", [1, 2, 2, 3], [2, 2, 4]),
  mergeCase("all items equal", [5, 5, 5], [5, 5]),
  mergeCase("duplicates inside each list", [1, 1, 2, 2], [1, 2, 2, 3]),

  // zeros and negatives (the room in nums1 is zeros too)
  mergeCase("real zeros in both", [0, 0, 1], [0, 2]),
  mergeCase("negatives and positives", [-3, -1, 4], [-2, 0, 5]),
  mergeCase("all negative", [-9, -7, -5], [-8, -6, -4]),
  mergeCase("negatives in nums1, positives in nums2", [-3, -2, -1], [1, 2, 3]),
  mergeCase("positives in nums1, negatives in nums2", [1, 2, 3], [-3, -2, -1]),
  mergeCase("nums2 has a 0 between negatives and positives", [-4, 6], [0]),
  mergeCase("nums1 ends with a real 0", [-2, -1, 0], [-3, 1]),

  // big values
  mergeCase("the smallest and biggest values", [-1000000000, 1000000000], [-1000000000, 1000000000]),
  mergeCase("big values mixed", [-1000000000, 0, 999999999], [-999999999, 1, 1000000000]),

  // the largest sizes
  mergeCase("200 items in nums1, none in nums2", range(200, 1), []),
  mergeCase("none in nums1, 200 items in nums2", [], range(200, 1)),
  mergeCase("100 and 100, alternating", range(100, 2), range(100, 2, 1)),
  mergeCase("100 and 100, nums2 first", range(100, 1, 100), range(100, 1)),
  mergeCase("199 and 1", range(199, 3), [300]),
  mergeCase("1 and 199", [-1], range(199, 3)),
  mergeCase("150 and 50, all equal", Array(150).fill(7), Array(50).fill(7)),
];

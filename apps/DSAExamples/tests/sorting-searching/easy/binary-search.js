// The test cases for "Binary search". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [nums, target], expected = the index of target in nums, or -1.
// nums is sorted in ascending order and has no repeated values.
//
// The answer must come in O(log n) time, so the long cases also count how many items solve reads (nums is wrapped in a Proxy that
// counts reads of nums[index]; nums.length is not counted). A binary search reads about 2 or 3 items per step, 14 steps for 10000 items.
// A loop over every item, nums.indexOf or a copy with slice reads thousands of items and fails the limit.

const readLimit = (length) => 4 * Math.ceil(Math.log2(length + 1)) + 4; // 60 reads for 10000 items

/** One case. `limited` turns on the O(log n) check: the case fails when solve reads more than readLimit(nums.length) items. */
const searchCase = (name, nums, target, limited = false) => {
  const expected = nums.indexOf(target);
  const limit = readLimit(nums.length);
  return {
    name,
    args: [nums, target],
    expected,
    expectedLabel: limited ? `index ${expected} (reading at most ${limit} items)` : `index ${expected}`,
    run: (solve) => {
      let reads = 0;
      const counted = new Proxy(nums, {
        get(array, key, receiver) {
          if (typeof key === "string" && /^\d+$/.test(key)) reads += 1;
          return Reflect.get(array, key, receiver);
        },
      });
      const index = solve(counted, target);
      return { index, reads };
    },
    compare: (actual, expectedIndex) => actual.index === expectedIndex && (!limited || actual.reads <= limit),
    display: (actual) => `index ${String(actual.index)}${limited ? ` (read ${actual.reads} items)` : ""}`,
  };
};

const steps = (length, from, step) => Array.from({ length }, (_, i) => from + i * step);
const big = steps(10000, -9999, 2); // -9999, -9997, ..., 9999 (every second value, all odd)
const dense = steps(10000, -5000, 1); // -5000 ... 4999

export const tests = [
  // the examples from the description
  searchCase("[-1, 0, 3, 5, 9, 12], target 9", [-1, 0, 3, 5, 9, 12], 9),
  searchCase("[-1, 0, 3, 5, 9, 12], target 2", [-1, 0, 3, 5, 9, 12], 2),

  // one item
  searchCase("one item, found", [5], 5),
  searchCase("one item, target is smaller", [5], 2),
  searchCase("one item, target is bigger", [5], 8),
  searchCase("one item, 0 is the target", [0], 0),
  searchCase("one item, negative, found", [-7], -7),

  // two items
  searchCase("two items, the first is the target", [1, 3], 1),
  searchCase("two items, the second is the target", [1, 3], 3),
  searchCase("two items, target is smaller than both", [1, 3], 0),
  searchCase("two items, target is between them", [1, 3], 2),
  searchCase("two items, target is bigger than both", [1, 3], 4),

  // three to seven items: odd and even lengths
  searchCase("three items, the middle one", [1, 2, 3], 2),
  searchCase("three items, the first", [1, 2, 3], 1),
  searchCase("three items, the last", [1, 2, 3], 3),
  searchCase("four items, the second", [1, 2, 3, 4], 2),
  searchCase("four items, the third", [1, 2, 3, 4], 3),
  searchCase("five items, every index", [10, 20, 30, 40, 50], 40),
  searchCase("six items, the last", [-9, -4, 0, 4, 9, 14], 14),
  searchCase("seven items, the first", [-9, -4, 0, 4, 9, 14, 19], -9),

  // where the target is
  searchCase("the target is the first item", [2, 4, 6, 8, 10, 12, 14], 2),
  searchCase("the target is the last item", [2, 4, 6, 8, 10, 12, 14], 14),
  searchCase("the target is the middle item", [2, 4, 6, 8, 10, 12, 14], 8),
  searchCase("the target is just left of the middle", [2, 4, 6, 8, 10, 12, 14], 6),
  searchCase("the target is just right of the middle", [2, 4, 6, 8, 10, 12, 14], 10),

  // not found
  searchCase("smaller than all items", [2, 4, 6, 8], 1),
  searchCase("bigger than all items", [2, 4, 6, 8], 9),
  searchCase("between two items, left part", [2, 4, 6, 8], 3),
  searchCase("between two items, middle", [2, 4, 6, 8], 5),
  searchCase("between two items, right part", [2, 4, 6, 8], 7),
  searchCase("not found, negatives and positives", [-5, -2, 0, 3, 7], -3),
  searchCase("0 is not in the array", [-5, -2, 3, 7], 0),

  // negatives and the limits of the constraints
  searchCase("all negative, found", [-9, -7, -5, -3, -1], -5),
  searchCase("all negative, not found", [-9, -7, -5, -3, -1], -6),
  searchCase("the smallest allowed value", [-9999, -5000, 0, 5000, 9999], -9999),
  searchCase("the biggest allowed value", [-9999, -5000, 0, 5000, 9999], 9999),
  searchCase("0 in the middle", [-9999, -5000, 0, 5000, 9999], 0),

  // long arrays (10000 items): the number of items read is limited
  searchCase("10000 items, the first one", big, big[0], true),
  searchCase("10000 items, the last one", big, big[9999], true),
  searchCase("10000 items, in the middle", big, big[5000], true),
  searchCase("10000 items, just left of the middle", big, big[4999], true),
  searchCase("10000 items, a quarter of the way", big, big[2500], true),
  searchCase("10000 items, three quarters of the way", big, big[7500], true),
  searchCase("10000 items, second one", big, big[1], true),
  searchCase("10000 items, second last one", big, big[9998], true),
  searchCase("10000 items, an even number between two items (not found)", big, 4, true),
  searchCase("10000 items, smaller than all (not found)", big, -9999 - 1, true),
  searchCase("10000 items, bigger than all (not found)", big, 9999 + 1, true),
  searchCase("10000 items in a row, found in the left half", dense, -3333, true),
  searchCase("10000 items in a row, found in the right half", dense, 3333, true),
  searchCase("10000 items in a row, 0", dense, 0, true),
  searchCase("10000 items in a row, not found", dense, 5000, true),
];

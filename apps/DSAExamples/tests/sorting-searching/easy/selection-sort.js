// The test cases for "Selection sort". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. solve(nums) sorts the array IN PLACE (the returned value is not looked at). A case passes when
//   - the array, read AFTER the call, is the original items in ascending order (a sorted copy that is only returned fails), and
//   - solve wrote into the array at most 2 x length + 2 times. Selection sort swaps at most once per round (2 writes per swap, and
//     length rounds even when a round swaps an item with itself), while bubble sort and insertion sort write far more.
// The tests wrap the array in a Proxy that counts the writes nums[index] = value; reads are not counted.

const writeLimit = (length) => 2 * length + 2;

/** A small seeded random generator, so the "random" cases are the same on every run. */
const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const randomItems = (length, seed, low = -10000, high = 10000) => {
  const random = seeded(seed);
  return Array.from({ length }, () => low + Math.floor(random() * (high - low + 1)));
};

const shortText = (items) => (items.length > 20 ? `${JSON.stringify(items.slice(0, 8))} ... ${JSON.stringify(items.slice(-4))} (${items.length} items)` : JSON.stringify(items));

/** One case: `input` is sorted in place by solve(input), with at most writeLimit(input.length) writes. */
const sortCase = (name, input) => {
  const expected = [...input].sort((a, b) => a - b);
  const limit = writeLimit(input.length);
  return {
    name,
    args: [input],
    expected,
    expectedLabel: `${shortText(expected)} (at most ${limit} writes)`,
    run: (solve) => {
      let writes = 0;
      const counted = new Proxy(input, {
        set(array, key, value, receiver) {
          if (typeof key === "string" && /^\d+$/.test(key)) writes += 1;
          return Reflect.set(array, key, value, receiver);
        },
      });
      solve(counted);
      return { writes };
    },
    compare: (actual, expectedItems, args) => actual.writes <= limit && args[0].length === expectedItems.length && expectedItems.every((value, i) => args[0][i] === value),
    display: (actual, args) => `${shortText(args[0])} (${actual.writes} writes)`,
  };
};

export const mutates = true; // solve is meant to change its array, so the panel does not complain about that

const range = (length, at) => Array.from({ length }, (_, i) => at(i));

export const tests = [
  // the examples from the description
  sortCase("[64, 25, 12, 22, 11]", [64, 25, 12, 22, 11]),
  sortCase("[3, 3, 1]", [3, 3, 1]),
  sortCase("empty array", []),

  // one or two items
  sortCase("one item", [7]),
  sortCase("two items, in order", [1, 2]),
  sortCase("two items, swapped", [2, 1]),
  sortCase("two equal items", [4, 4]),

  // already sorted, reversed
  sortCase("already sorted", [1, 2, 3, 4, 5]),
  sortCase("reversed", [5, 4, 3, 2, 1]),
  sortCase("sorted with duplicates", [1, 1, 2, 2, 3, 3]),
  sortCase("all items equal", [6, 6, 6, 6, 6]),

  // where the smallest and the biggest are
  sortCase("the smallest is last", [2, 3, 4, 5, 1]),
  sortCase("the smallest is first (it stays)", [1, 5, 4, 3, 2]),
  sortCase("the biggest is first", [9, 1, 2, 3, 4]),
  sortCase("the biggest is last (it stays)", [3, 1, 2, 4, 9]),
  sortCase("the first two are swapped", [2, 1, 3, 4, 5]),
  sortCase("the last two are swapped", [1, 2, 3, 5, 4]),
  sortCase("the smallest is in the middle", [5, 4, 1, 6, 7]),

  // duplicates (equal items: the first smallest or the last one, both sort correctly)
  sortCase("duplicates", [4, 2, 4, 1, 2, 4]),
  sortCase("the smallest value appears twice", [3, 1, 2, 1]),
  sortCase("two values only", [1, 0, 1, 0, 1, 0, 0, 1]),
  sortCase("duplicates of the first and the last", [5, 3, 5, 3, 5]),

  // negatives and zero
  sortCase("negatives", [-3, -1, -2, -5, -4]),
  sortCase("negatives, zero and positives", [3, -2, 0, 5, -7, 0, 2]),
  sortCase("zeros only", [0, 0, 0]),
  sortCase("0 and -1", [0, -1, 0, -1]),

  // numbers that a text sort would put in the wrong order
  sortCase("10 and 9 (a text sort gives 10 before 9)", [10, 9, 100, 1, 2]),
  sortCase("negative numbers of different lengths", [-10, -9, -100, -1]),
  sortCase("the limits of the constraints", [10000, -10000, 0, 9999, -9999]),

  // longer arrays (the write limit separates selection sort from bubble and insertion sort)
  sortCase("20 random items", randomItems(20, 11)),
  sortCase("100 random items", randomItems(100, 12)),
  sortCase("100 items, nearly sorted", range(100, (i) => (i === 40 ? 99 : i === 99 ? 40 : i))),
  sortCase("100 items, only 5 different values", randomItems(100, 13, 1, 5)),
  sortCase("1000 random items", randomItems(1000, 14)),
  sortCase("1000 items, sorted", range(1000, (i) => i - 500)),
  sortCase("1000 items, reversed", range(1000, (i) => 500 - i)),
  sortCase("1000 items, all equal", Array(1000).fill(3)),
  sortCase("1000 items, only 3 different values", randomItems(1000, 15, -1, 1)),
  sortCase("1000 items, the smallest is last", range(1000, (i) => (i === 999 ? -10000 : i))),
  sortCase("1000 items, the biggest is first", range(1000, (i) => (i === 0 ? 10000 : i))),
];

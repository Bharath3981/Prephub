// The test cases for "Insertion sort". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. solve(nums) sorts the array IN PLACE (the returned value is not looked at). A case passes when
//   - the array, read AFTER the call, is the original items in ascending order (a sorted copy that is only returned fails), and
//   - on the sorted and nearly sorted cases (marked "reads at most"), solve read at most 6 x length + 10 items. Insertion sort looks at
//     about 2 items per key when the array is already sorted, and then stops. Selection sort looks at about length^2 / 2 items.
// The tests wrap the array in a Proxy that counts the reads nums[index]; nums.length is not counted.

export const mutates = true; // solve is meant to change its array, so the panel does not complain about that

const readLimit = (length) => 6 * length + 10;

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

/** One case: `input` is sorted in place by solve(input). `limited` also checks the number of reads. */
const sortCase = (name, input, limited = false) => {
  const expected = [...input].sort((a, b) => a - b);
  const limit = readLimit(input.length);
  return {
    name,
    args: [input],
    expected,
    expectedLabel: limited ? `${shortText(expected)} (reading at most ${limit} items)` : shortText(expected),
    run: (solve) => {
      let reads = 0;
      const counted = new Proxy(input, {
        get(array, key, receiver) {
          if (typeof key === "string" && /^\d+$/.test(key)) reads += 1;
          return Reflect.get(array, key, receiver);
        },
      });
      solve(counted);
      return { reads };
    },
    compare: (actual, expectedItems, args) => (!limited || actual.reads <= limit) && args[0].length === expectedItems.length && expectedItems.every((value, i) => args[0][i] === value),
    display: (actual, args) => `${shortText(args[0])}${limited ? ` (read ${actual.reads} items)` : ""}`,
  };
};

const range = (length, at) => Array.from({ length }, (_, i) => at(i));
/** A sorted array of `length` items where some neighbours are swapped (each swap is one wrong pair). */
const nearlySorted = (length, swaps) => {
  const items = range(length, (i) => i * 3 - 100);
  for (let k = 0; k < swaps; k += 1) {
    const i = 5 + Math.floor(((length - 10) / swaps) * k);
    [items[i], items[i + 1]] = [items[i + 1], items[i]];
  }
  return items;
};

export const tests = [
  // the examples from the description
  sortCase("[12, 11, 13, 5, 6]", [12, 11, 13, 5, 6]),
  sortCase("[3, 3, 1]", [3, 3, 1]),
  sortCase("empty array", []),

  // one or two items
  sortCase("one item", [7]),
  sortCase("two items, in order", [1, 2]),
  sortCase("two items, swapped", [2, 1]),
  sortCase("two equal items", [4, 4]),

  // already sorted, reversed
  sortCase("already sorted", [1, 2, 3, 4, 5]),
  sortCase("reversed (the worst case)", [5, 4, 3, 2, 1]),
  sortCase("sorted with duplicates", [1, 1, 2, 2, 3, 3]),
  sortCase("all items equal", [6, 6, 6, 6, 6]),

  // one item in the wrong place
  sortCase("the smallest is last (it moves all the way left)", [2, 3, 4, 5, 1]),
  sortCase("the biggest is first (every other item moves left once)", [9, 1, 2, 3, 4]),
  sortCase("the first two are swapped", [2, 1, 3, 4, 5]),
  sortCase("the last two are swapped", [1, 2, 3, 5, 4]),
  sortCase("the last item goes in the middle", [1, 3, 5, 7, 4]),
  sortCase("the smallest is in the middle", [5, 4, 1, 6, 7]),

  // duplicates (insertion sort is stable: equal items are not moved past each other)
  sortCase("duplicates", [4, 2, 4, 1, 2, 4]),
  sortCase("two values only", [1, 0, 1, 0, 1, 0, 0, 1]),
  sortCase("duplicates of the first and the last", [5, 3, 5, 3, 5]),
  sortCase("the key equals an item already in the sorted part", [2, 5, 5, 3, 5, 2]),

  // negatives and zero
  sortCase("negatives", [-3, -1, -2, -5, -4]),
  sortCase("negatives, zero and positives", [3, -2, 0, 5, -7, 0, 2]),
  sortCase("zeros only", [0, 0, 0]),
  sortCase("0 and -1", [0, -1, 0, -1]),

  // numbers that a text sort would put in the wrong order
  sortCase("10 and 9 (a text sort gives 10 before 9)", [10, 9, 100, 1, 2]),
  sortCase("negative numbers of different lengths", [-10, -9, -100, -1]),
  sortCase("the limits of the constraints", [10000, -10000, 0, 9999, -9999]),

  // sorted and nearly sorted: the number of reads is limited (insertion sort stops as soon as the key is in place)
  sortCase("100 items, already sorted (reads at most)", range(100, (i) => i - 50), true),
  sortCase("100 items, nearly sorted: 5 neighbours swapped (reads at most)", nearlySorted(100, 5), true),
  sortCase("1000 items, already sorted (reads at most)", range(1000, (i) => i - 500), true),
  sortCase("1000 items, all equal (reads at most)", Array(1000).fill(3), true),
  sortCase("1000 items, nearly sorted: 10 neighbours swapped (reads at most)", nearlySorted(1000, 10), true),
  sortCase("1000 items, sorted except the last item (it moves all the way left)", [...range(999, (i) => i), -5]),

  // longer arrays, no limit
  sortCase("20 random items", randomItems(20, 21)),
  sortCase("100 random items", randomItems(100, 22)),
  sortCase("100 items, only 5 different values", randomItems(100, 23, 1, 5)),
  sortCase("1000 random items", randomItems(1000, 24)),
  sortCase("1000 items, reversed", range(1000, (i) => 500 - i)),
  sortCase("1000 items, only 3 different values", randomItems(1000, 25, -1, 1)),
  sortCase("1000 items, the smallest is last", range(1000, (i) => (i === 999 ? -10000 : i))),
  sortCase("1000 items, the biggest is first", range(1000, (i) => (i === 0 ? 10000 : i))),
];

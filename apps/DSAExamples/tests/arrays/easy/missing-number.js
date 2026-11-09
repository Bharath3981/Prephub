// The test cases for "Missing number". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [nums], expected = the one number of 0..n that is not in nums
// (n = nums.length, all numbers are different, any order).

/** A small seeded random generator, so the "random order" cases are the same on every run. */
const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const shuffled = (items, seed) => {
  const random = seeded(seed);
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/** The numbers 0..n without `missing`, in the order given by `order` ("sorted", "reversed" or a seed for a shuffle). */
const numbersWithout = (n, missing, order) => {
  const sorted = Array.from({ length: n + 1 }, (_, i) => i).filter((value) => value !== missing);
  if (order === "sorted") return sorted;
  if (order === "reversed") return sorted.reverse();
  return shuffled(sorted, order);
};

const missingCase = (name, n, missing, order = "sorted") => ({ name, args: [numbersWithout(n, missing, order)], expected: missing });

export const tests = [
  // the examples from the description
  { args: [[3, 0, 1]], expected: 2 },
  { args: [[0, 1]], expected: 2 },
  { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },

  // the smallest arrays (n = 1, 2)
  { name: "n = 1, the array is [0]: 1 is missing", args: [[0]], expected: 1 },
  { name: "n = 1, the array is [1]: 0 is missing", args: [[1]], expected: 0 },
  { name: "n = 2, [1, 2]: 0 is missing", args: [[1, 2]], expected: 0 },
  { name: "n = 2, [2, 0]: 1 is missing", args: [[2, 0]], expected: 1 },
  { name: "n = 2, [1, 0]: 2 is missing", args: [[1, 0]], expected: 2 },

  // the missing number is at the start, the end, or the middle (sorted arrays)
  missingCase("0 is missing (sorted)", 5, 0),
  missingCase("n is missing (sorted): the whole array is 0..n-1", 5, 5),
  missingCase("a middle number is missing (sorted)", 7, 4),
  missingCase("1 is missing (sorted)", 6, 1),
  missingCase("n - 1 is missing (sorted)", 6, 5),

  // other orders
  missingCase("reversed, a middle number is missing", 8, 3, "reversed"),
  missingCase("reversed, 0 is missing", 8, 0, "reversed"),
  missingCase("reversed, n is missing", 8, 8, "reversed"),
  missingCase("shuffled, 0 is missing", 9, 0, 11),
  missingCase("shuffled, n is missing", 9, 9, 12),
  missingCase("shuffled, a middle number is missing", 9, 5, 13),
  missingCase("shuffled, another seed", 20, 13, 14),
  { name: "the missing number is also the array's length minus one", args: [[0, 1, 2, 4]], expected: 3 },
  { name: "0 is present at the end, n is missing", args: [[3, 2, 1, 0]], expected: 4 },
  { name: "the array starts with its biggest number", args: [[4, 0, 1, 2]], expected: 3 },

  // medium and long arrays
  missingCase("100 numbers, shuffled", 100, 57, 15),
  missingCase("1000 numbers, shuffled, a middle number is missing", 1000, 500, 16),
  missingCase("1000 numbers, sorted, 0 is missing", 1000, 0),
  missingCase("10000 numbers, sorted, a middle number is missing", 10000, 5000),
  missingCase("10000 numbers, sorted, 0 is missing", 10000, 0),
  missingCase("10000 numbers, sorted, 10000 (n) is missing", 10000, 10000),
  missingCase("10000 numbers, reversed, 1 is missing", 10000, 1, "reversed"),
  missingCase("10000 numbers, shuffled, a middle number is missing", 10000, 7321, 17),
  missingCase("10000 numbers, shuffled, 0 is missing", 10000, 0, 18),
  missingCase("10000 numbers, shuffled, n is missing", 10000, 10000, 19),
];

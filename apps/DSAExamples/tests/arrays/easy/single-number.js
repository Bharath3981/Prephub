// The test cases for "Single number". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [nums], expected = the one number that appears once
// (every other number appears exactly twice, in any order).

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

/** The single number plus each pair value twice, put in `order`: "grouped" (pairs next to each other), "single-first", "single-last", or a seed for a shuffle. */
const build = (single, pairs, order) => {
  const doubled = pairs.flatMap((value) => [value, value]);
  if (order === "single-first") return [single, ...doubled];
  if (order === "single-last") return [...doubled, single];
  if (order === "grouped") return [...pairs.slice(0, Math.floor(pairs.length / 2)).flatMap((v) => [v, v]), single, ...pairs.slice(Math.floor(pairs.length / 2)).flatMap((v) => [v, v])];
  if (order === "apart") return [...pairs, single, ...pairs]; // each pair is far apart: v ... v
  return shuffled([single, ...doubled], order);
};

const singleCase = (name, single, pairs, order) => ({ name, args: [build(single, pairs, order)], expected: single });

const distinct = (count, from = 1, step = 1) => Array.from({ length: count }, (_, i) => from + i * step);

export const tests = [
  // the examples from the description
  { args: [[2, 2, 1]], expected: 1 },
  { args: [[4, 1, 2, 1, 2]], expected: 4 },
  { args: [[1]], expected: 1 },

  // the smallest arrays
  { name: "one item, 0", args: [[0]], expected: 0 },
  { name: "one item, negative", args: [[-7]], expected: -7 },
  { name: "one pair and a single, the single first", args: [[5, 3, 3]], expected: 5 },
  { name: "one pair and a single, the single in the middle", args: [[3, 5, 3]], expected: 5 },
  { name: "one pair and a single, the single last", args: [[3, 3, 5]], expected: 5 },

  // where the single is
  singleCase("the single is first, pairs next to each other", 9, [1, 2, 3, 4], "single-first"),
  singleCase("the single is last, pairs next to each other", 9, [1, 2, 3, 4], "single-last"),
  singleCase("the single is in the middle", 9, [1, 2, 3, 4], "grouped"),
  singleCase("each pair is far apart (v ... v)", 9, [1, 2, 3, 4, 5], "apart"),
  singleCase("shuffled", 6, [1, 2, 3, 4, 5, 7, 8], 21),
  singleCase("shuffled, another seed", 6, [1, 2, 3, 4, 5, 7, 8], 22),

  // zero, negatives, mixed signs
  singleCase("the single is 0", 0, [1, 2, 3], 23),
  singleCase("a pair of zeros, the single is not 0", 4, [0, 1, 2], 24),
  singleCase("the single is negative", -4, [1, 2, 3], 25),
  singleCase("everything is negative", -4, [-1, -2, -3, -5], 26),
  singleCase("a positive single and negative pairs", 8, [-1, -2, -3], 27),
  singleCase("a negative single and the same number positive in a pair", -5, [5, 1], 28),
  singleCase("the single and a pair are opposite numbers", 5, [-5, 3], 29),
  { name: "numbers that are bit patterns of each other (1, 2, 3)", args: [[1, 2, 3, 1, 2]], expected: 3 },
  { name: "a pair of 3s and singles near it", args: [[3, 3, 2]], expected: 2 },

  // the extreme values
  singleCase("the biggest value is the single", 30000, [-30000, 0, 29999], 30),
  singleCase("the smallest value is the single", -30000, [30000, 0, -29999], 31),
  singleCase("the biggest and smallest values are pairs", 7, [30000, -30000], 32),

  // long arrays (n up to 30000)
  singleCase("1001 items, shuffled", 500, distinct(500, 1000), 33),
  singleCase("10001 items, shuffled", -3, distinct(5000, 1, 3), 34),
  singleCase("29999 items, pairs next to each other, the single first", 20000, distinct(14999, 1), "single-first"),
  singleCase("29999 items, pairs next to each other, the single last", 20000, distinct(14999, 1), "single-last"),
  singleCase("29999 items, each pair far apart", 29999, distinct(14999, -14999), "apart"),
  singleCase("29999 items, shuffled", -29999, distinct(14999, 1, 2), 35),
  singleCase("29999 items, the single is 0, all pairs negative", 0, distinct(14999, -29999, 2), 36),
];

// The test cases for "Best time to buy and sell stock". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [prices], expected = the maximum profit (0 when no profit is possible).

const long = (length, price) => Array.from({ length }, (_, i) => price(i));

export const tests = [
  // the examples from the description
  { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
  { args: [[7, 6, 4, 3, 1]], expected: 0 },

  // one or two days
  { name: "one day", args: [[5]], expected: 0 },
  { name: "one day, price 0", args: [[0]], expected: 0 },
  { name: "two days, price goes up", args: [[1, 2]], expected: 1 },
  { name: "two days, price goes down", args: [[2, 1]], expected: 0 },
  { name: "two days, same price", args: [[3, 3]], expected: 0 },

  // no profit
  { name: "all prices equal", args: [[4, 4, 4, 4]], expected: 0 },
  { name: "all zeros", args: [[0, 0, 0]], expected: 0 },
  { name: "strictly falling", args: [[9, 8, 7, 6, 5]], expected: 0 },
  { name: "falling with a flat part", args: [[5, 5, 4, 4, 3]], expected: 0 },

  // always rising
  { name: "strictly rising", args: [[1, 2, 3, 4, 5]], expected: 4 },
  { name: "rising from zero to the maximum price", args: [[0, 10000]], expected: 10000 },
  { name: "rising with flat parts", args: [[1, 1, 2, 2, 3, 3]], expected: 2 },

  // where the best buy and sell are
  { name: "lowest price is first, highest is last", args: [[1, 5, 3, 8, 10]], expected: 9 },
  { name: "lowest price is last (useless for buying)", args: [[5, 6, 7, 1]], expected: 2 },
  { name: "highest price is first (useless for selling)", args: [[10, 2, 3, 4]], expected: 2 },
  { name: "the lowest price comes after the highest: the best pair is elsewhere", args: [[2, 9, 1, 4]], expected: 7 },
  { name: "the best pair is in the middle", args: [[8, 3, 2, 9, 4, 7, 1]], expected: 7 },
  { name: "the overall low and high are in the wrong order", args: [[9, 8, 1, 2, 3, 0]], expected: 2 },
  { name: "a better pair appears after a worse one", args: [[3, 4, 1, 2, 9]], expected: 8 },
  { name: "a worse pair appears after a better one", args: [[1, 9, 5, 6, 7]], expected: 8 },
  { name: "two equal best profits", args: [[1, 4, 1, 4]], expected: 3 },
  { name: "buy at zero", args: [[3, 0, 6]], expected: 6 },
  { name: "sell at zero is never useful", args: [[5, 0]], expected: 0 },
  { name: "zigzag", args: [[2, 4, 1, 7, 3, 9, 2]], expected: 8 },

  // limits
  { name: "the minimum and the maximum price", args: [[10000, 0, 10000]], expected: 10000 },
  { name: "100000 days, always rising", args: [long(100000, (i) => Math.min(i, 10000))], expected: 10000 },
  { name: "100000 days, always falling", args: [long(100000, (i) => Math.max(10000 - i, 0))], expected: 0 },
  { name: "100000 days, all equal", args: [Array(100000).fill(5000)], expected: 0 },
  { name: "100000 days, a dip then a peak at the end", args: [long(100000, (i) => (i === 50000 ? 0 : i === 99999 ? 10000 : 5000))], expected: 10000 },
  { name: "100000 days, zigzag between 1 and 9", args: [long(100000, (i) => (i % 2 === 0 ? 1 : 9))], expected: 8 },
];

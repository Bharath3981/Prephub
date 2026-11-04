// The test cases for "Count digits". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case is { args, expected }: args is the list of arguments passed to solve(number).

export const tests = [
  // the examples from the description
  { name: "680", args: [680], expected: 3 },
  { name: "1234", args: [1234], expected: 4 },
  { name: "48", args: [48], expected: 2 },

  // one digit
  { name: "0  zero has one digit", args: [0], expected: 1 },
  { name: "5", args: [5], expected: 1 },
  { name: "9", args: [9], expected: 1 },

  // negative numbers: the minus sign is not a digit
  { name: "-13", args: [-13], expected: 2 },
  { name: "-7", args: [-7], expected: 1 },
  { name: "-908", args: [-908], expected: 3 },

  // where the number gets one digit longer
  { name: "9", args: [9], expected: 1 },
  { name: "10", args: [10], expected: 2 },
  { name: "99", args: [99], expected: 2 },
  { name: "100", args: [100], expected: 3 },
  { name: "999999", args: [999999], expected: 6 },
  { name: "1000000", args: [1000000], expected: 7 },

  // zeros inside and at the end still count
  { name: "909  a zero in the middle", args: [909], expected: 3 },
  { name: "1000  zeros at the end", args: [1000], expected: 4 },
  { name: "100000", args: [100000], expected: 6 },

  // many digits
  { name: "987654321", args: [987654321], expected: 9 },
  { name: "1111111111  ten ones", args: [1111111111], expected: 10 },
  { name: "2147483647  the largest 32-bit integer", args: [2147483647], expected: 10 },
  { name: "9007199254740991  the largest safe integer", args: [Number.MAX_SAFE_INTEGER], expected: 16 },
];

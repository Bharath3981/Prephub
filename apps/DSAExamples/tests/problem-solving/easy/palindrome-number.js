// The test cases for "Palindrome number". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case is { args, expected }: args is the list of arguments passed to solve(number).
// The answer is the boolean true or false.

export const tests = [
  // the examples from the description
  { name: "121", args: [121], expected: true },
  { name: "123", args: [123], expected: false },
  { name: "10  backwards it reads 01", args: [10], expected: false },
  { name: "-121  the minus sign is not mirrored", args: [-121], expected: false },

  // one digit: always a palindrome
  { name: "0", args: [0], expected: true },
  { name: "7", args: [7], expected: true },
  { name: "9", args: [9], expected: true },

  // two digits
  { name: "11", args: [11], expected: true },
  { name: "12", args: [12], expected: false },
  { name: "99", args: [99], expected: true },

  // three digits
  { name: "101", args: [101], expected: true },
  { name: "100  ends with a zero", args: [100], expected: false },
  { name: "120", args: [120], expected: false },

  // four and five digits (even and odd length)
  { name: "1221", args: [1221], expected: true },
  { name: "1231", args: [1231], expected: false },
  { name: "1001  zeros in the middle", args: [1001], expected: true },
  { name: "12321", args: [12321], expected: true },
  { name: "12345", args: [12345], expected: false },

  // negative numbers are never palindromes
  { name: "-1", args: [-1], expected: false },
  { name: "-101", args: [-101], expected: false },
  { name: "-11", args: [-11], expected: false },

  // many digits
  { name: "1000000001", args: [1000000001], expected: true },
  { name: "1000000010", args: [1000000010], expected: false },
  { name: "123454321", args: [123454321], expected: true },
  { name: "2147447412  a 32-bit palindrome", args: [2147447412], expected: true },
  { name: "2147483647  the largest 32-bit integer", args: [2147483647], expected: false },
  { name: "9007199254740991  the largest safe integer", args: [Number.MAX_SAFE_INTEGER], expected: false },
];

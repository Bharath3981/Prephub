// The test cases for "Sum of n numbers". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [n], expected = 1 + 2 + ... + n (0 when n is 0).
// The biggest n is 5000: a recursive solution makes that many nested calls, which fits in the call stack of the browser and of Node.

const sumTo = (n) => (n * (n + 1)) / 2;
const sumCase = (n, name) => ({ name: name ?? `n = ${n}`, args: [n], expected: sumTo(n) });

export const tests = [
  // the examples from the description
  sumCase(5),
  sumCase(1),
  sumCase(0, "n = 0 (the base case, nothing to add)"),

  // small numbers
  sumCase(2),
  sumCase(3),
  sumCase(4),
  sumCase(6),
  sumCase(7),
  sumCase(8),
  sumCase(9),
  sumCase(10),

  // a few more small and medium numbers (a wrong base case shows here as an answer that is off by 1)
  sumCase(11),
  sumCase(12),
  sumCase(15),
  sumCase(20),
  sumCase(25),

  // bigger numbers
  sumCase(50),
  sumCase(99),
  sumCase(100),
  sumCase(101),
  sumCase(256),
  sumCase(999),
  sumCase(1000),

  // deep recursion
  sumCase(2500, "n = 2500 (2500 nested calls)"),
  sumCase(4999),
  sumCase(5000, "n = 5000 (the biggest, 5000 nested calls)"),
];

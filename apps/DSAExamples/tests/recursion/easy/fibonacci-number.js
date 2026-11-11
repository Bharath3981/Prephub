// The test cases for "Fibonacci number". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [n], expected = F(n), where F(0) = 0, F(1) = 1 and F(n) = F(n - 1) + F(n - 2).
// n goes up to 30 (F(30) = 832040). A plain recursive solution with two calls makes about 2.7 million calls for n = 30, which still
// finishes in a fraction of a second.

const fibonacciOf = (n) => {
  let previous = 0;
  let current = 1;
  for (let i = 0; i < n; i += 1) [previous, current] = [current, previous + current];
  return previous;
};
const fibCase = (n, name) => ({ name: name ?? `n = ${n}`, args: [n], expected: fibonacciOf(n) });

export const tests = [
  // the examples from the description
  fibCase(2, "n = 2 (F(1) + F(0) = 1)"),
  fibCase(3, "n = 3 (F(2) + F(1) = 2)"),
  fibCase(4, "n = 4 (F(3) + F(2) = 3)"),

  // the base cases
  fibCase(0, "n = 0 (the first base case, 0)"),
  fibCase(1, "n = 1 (the second base case, 1)"),

  // small numbers
  fibCase(5, "n = 5 (5)"),
  fibCase(6, "n = 6 (8)"),
  fibCase(7, "n = 7 (13)"),
  fibCase(8),
  fibCase(9),
  fibCase(10, "n = 10 (55)"),

  // bigger numbers
  fibCase(11),
  fibCase(12),
  fibCase(13),
  fibCase(14),
  fibCase(15),
  fibCase(16),
  fibCase(17),
  fibCase(18),
  fibCase(19),
  fibCase(20, "n = 20 (6765)"),
  fibCase(21),
  fibCase(22),
  fibCase(23),
  fibCase(24),
  fibCase(25, "n = 25 (75025)"),
  fibCase(26),
  fibCase(27),
  fibCase(28),
  fibCase(29),
  fibCase(30, "n = 30 (the biggest, 832040)"),
];

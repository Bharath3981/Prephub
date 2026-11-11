// The test cases for "Factorial". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [n], expected = n! (0! is 1).
// n goes up to 20: 20! = 2432902008176640000 is above Number.MAX_SAFE_INTEGER but is still exact as a JavaScript number,
// because a factorial has many factors of 2. The expected values come from BigInt, so they are exact too.

const factorialOf = (n) => {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i += 1n) result *= i;
  return Number(result);
};
const factorialCase = (n, name) => ({ name: name ?? `n = ${n}`, args: [n], expected: factorialOf(n) });

export const tests = [
  // the examples from the description
  factorialCase(5, "n = 5 (5 x 4 x 3 x 2 x 1 = 120)"),
  factorialCase(1, "n = 1"),
  factorialCase(0, "n = 0 (0! is 1, the base case)"),

  // small numbers
  factorialCase(2),
  factorialCase(3),
  factorialCase(4),
  factorialCase(6),
  factorialCase(7),
  factorialCase(8),
  factorialCase(9),
  factorialCase(10, "n = 10 (3628800)"),

  // bigger numbers
  factorialCase(11),
  factorialCase(12),
  factorialCase(13),
  factorialCase(14),
  factorialCase(15),
  factorialCase(16),
  factorialCase(17),
  factorialCase(18),
  factorialCase(19, "n = 19 (above Number.MAX_SAFE_INTEGER, still exact)"),
  factorialCase(20, "n = 20 (the biggest, 2432902008176640000)"),
];

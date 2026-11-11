// The test cases for "Power of two". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [n], expected = true when n is 1, 2, 4, 8, ... (2^0 up to 2^30), else false.
// n is a 32-bit integer: 2^30 = 1073741824 is the biggest power of two in range. 0 and all negative numbers are not powers of two.

const powerCase = (n, name) => ({ name: name ?? `n = ${n}`, args: [n], expected: true });
const notCase = (n, name) => ({ name: name ?? `n = ${n}`, args: [n], expected: false });

const exponents = Array.from({ length: 31 }, (_, k) => k); // 0..30
const sampleExponents = [1, 2, 3, 4, 5, 8, 10, 16, 20, 24, 29, 30];

const allCases = [
  // the examples from the description
  powerCase(1, "n = 1 (2^0)"),
  powerCase(16, "n = 16 (2^4)"),
  notCase(3),

  // every power of two in range
  ...exponents.filter((k) => k > 0 && k !== 4).map((k) => powerCase(2 ** k, `n = 2^${k} = ${2 ** k}`)),

  // one below and one above a power of two
  ...sampleExponents.filter((k) => k > 1).map((k) => notCase(2 ** k - 1, `n = 2^${k} - 1 = ${2 ** k - 1}`)),
  ...sampleExponents.map((k) => notCase(2 ** k + 1, `n = 2^${k} + 1 = ${2 ** k + 1}`)),

  // numbers with a single odd factor times a power of two
  ...[0, 1, 2, 10, 20, 28].map((k) => notCase(3 * 2 ** k, `n = 3 x 2^${k} = ${3 * 2 ** k}`)),
  ...[0, 3, 12].map((k) => notCase(5 * 2 ** k, `n = 5 x 2^${k} = ${5 * 2 ** k}`)),

  // small numbers
  notCase(0, "n = 0 (not a power of two)"),
  notCase(5),
  notCase(6),
  notCase(7),
  notCase(9),
  notCase(10),
  notCase(12),
  notCase(15),
  notCase(100),
  notCase(1000),
  notCase(1023),
  notCase(1025),

  // negative numbers (never a power of two, even -2, -4 and so on)
  notCase(-1),
  notCase(-2, "n = -2 (-2^1 is not 2^x)"),
  notCase(-4),
  notCase(-8),
  notCase(-16),
  notCase(-1024),
  notCase(-1073741824, "n = -2^30"),
  notCase(-2147483648, "n = -2^31 (the smallest 32-bit value; a bit check without n > 0 says true)"),

  // the biggest values
  notCase(2147483647, "n = 2^31 - 1 (the biggest 32-bit value)"),
  notCase(2147483646),
  notCase(1000000000),
  notCase(999999999),
  notCase(1073741825, "n = 2^30 + 1"),
  notCase(1073741823, "n = 2^30 - 1"),
];

/** The lists above overlap (for example 3 is 2^2 - 1 and also 3 x 2^0): keep each n once, the first one. */
export const tests = allCases.filter((test, index) => allCases.findIndex((other) => other.args[0] === test.args[0]) === index);

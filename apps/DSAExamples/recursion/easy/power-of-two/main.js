// Power of two (recursion)
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.
//
// Use recursion (no loop): isPowerOfTwo calls itself with a smaller number, and has base cases where it stops calling itself.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = true;

// Best possible: O(1) time and O(1) space with a bit check. Recursive (divide by 2 on every call): O(log n) time and O(log n) space (the call stack).
// isPowerOfTwo (recursion): O(log n) time (n is halved on every call, so about log2 n calls: 30 for 2^30, 32 for the biggest values) and O(log n) space (those calls wait on the call stack; nothing else grows).
// It reaches the best recursive complexity; the bit check is O(1) for both.
function isPowerOfTwo(n) {
  // your code

  if(n === 1) return true;
  if(n < 1 || parseInt(n/2) === 0) return false;
  return isPowerOfTwo(n/2);

}

// A second solution, with no loop and no recursion: O(1) time and O(1) space (a few operations, whatever the size of n).
// A power of two has exactly one 1-bit (8 is 1000). n - 1 turns that bit into 0 and every bit after it into 1 (7 is 0111), so n & (n - 1) is 0.
// Any other positive number has more than one 1-bit, so n & (n - 1) still keeps its higher bits and is not 0. n must also be above 0:
// 0 and -2147483648 (a single 1-bit in 32 bits) would pass the bit check but are not powers of two.
function isPowerOfTwoBitCheck(n) {
  return n > 0 && (n & (n - 1)) === 0;
}

// The tests page runs solve, which only calls the named method. To test the bit check, call isPowerOfTwoBitCheck here instead.

function solve(...args) {
  return isPowerOfTwo(...args);
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(isPowerOfTwo(1)); // true
  console.log(isPowerOfTwo(16)); // true
  console.log(isPowerOfTwo(3)); // false
  console.log(isPowerOfTwoBitCheck(16)); // true
  console.log(isPowerOfTwoBitCheck(-2147483648)); // false
}

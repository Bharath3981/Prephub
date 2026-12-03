import type { Preset } from "./presets";

/**
 * DSA starters. Each one is a problem, a solution and tests that print PASS or FAIL, so the console tells you at once whether the
 * code is right. They run like JavaScript examples.
 *
 * The `group` is the topic ("Arrays", "Strings", "Recursion" ...), the same headings as on the DSA page; the Example menu lists
 * them in the order they appear here. To add a problem: copy an entry, give it a new unique `id` (use the prefix "dsa-"), a
 * `title` and the right `group`. Keep the same problem in apps/api/prisma/seed-content/dsa-problems.ts, and use the same id in
 * its "Open in the playground" link.
 */
export const DSA_PRESETS: Preset[] = [
  // ---- Arrays ----------------------------------------------------------------------------------------------
  {
    id: "dsa-second-largest",
    lang: "dsa",
    group: "Arrays",
    title: "Second largest number in an array",
    code: `// PROBLEM: find the second largest number in an array.
//   secondLargest([3, 1, 4, 1, 5])  -> 4
//   secondLargest([5, 5, 3])        -> 3      equal values count once: it is the second largest DISTINCT value
//   secondLargest([7, 7])           -> null   there is no second value
// RULES: return null when there is no second largest. Do not change the input array.
//
// IDEA: one pass over the array. Keep the largest and the second largest value seen so far.
//   a number bigger than the largest  -> the old largest becomes the second, the number becomes the largest
//   a number between the two          -> it becomes the second
//   anything else (smaller, or equal to the largest) -> ignore it
// COMPLEXITY: time O(n), extra space O(1).
// (Sorting also works, but costs O(n log n). Try it yourself and compare.)

function secondLargest(numbers) {
  var largest = -Infinity;
  var second = -Infinity;

  for (var i = 0; i < numbers.length; i++) {
    var n = numbers[i];
    if (n > largest) {
      second = largest;
      largest = n;
    } else if (n < largest && n > second) {
      second = n;
    }
  }

  return second === -Infinity ? null : second;
}

// ---- tests: each one is [input, expected output] ----
var tests = [
  [[3, 1, 4, 1, 5], 4],
  [[5, 5, 3], 3],
  [[7, 7], null],
  [[1], null],
  [[], null],
  [[2, 1], 1],
  [[1, 2], 1],
  [[-5, -1, -3], -3],
  [[0, 0, -1], -1],
  [[10, 9, 8, 7], 9],
  [[1, 2, 3, 4, 5], 4],
  [[5, 4, 3, 2, 1], 4],
  [[1, 1, 1, 2], 1],
];

var passed = 0;
tests.forEach(function check(test) {
  var input = test[0];
  var before = JSON.stringify(input);
  var actual = secondLargest(input);
  var untouched = JSON.stringify(input) === before;
  var pass = actual === test[1] && untouched;
  if (pass) passed++;
  console.log(
    (pass ? "PASS" : "FAIL") + "  " + JSON.stringify(input) + " -> " + actual +
      (actual !== test[1] ? " (expected " + test[1] + ")" : "") +
      (untouched ? "" : " (the input array was changed)")
  );
});
console.log(passed + " of " + tests.length + " passed");
`,
  },
  {
    id: "dsa-pairs-with-sum",
    lang: "dsa",
    group: "Arrays",
    title: "Pairs that add up to a target - practice",
    code: `// PROBLEM: Pairs that add up to a target
// Given an array of numbers and a target, return every pair of values at two different positions
// that adds up to the target. List the pairs by the position of the first value, then of the
// second. [1, 2, 3, 4, 5] with target 5 gives [[1, 4], [2, 3]].
//
// IDEA: Start with two nested loops: the outer one picks the first number, the inner one every
// number after it. That is O(n²). Then ask what work is repeated.
// Not solved yet: write the function, then run to see PASS or FAIL.

function pairsWithSum(numbers, target) {
  // your code
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[1,2,3,4,5], 5", pairsWithSum([1, 2, 3, 4, 5], 5), [[1, 4], [2, 3]]);
check("[2,2,2], 4", pairsWithSum([2, 2, 2], 4), [[2, 2], [2, 2], [2, 2]]);
check("[1,2], 10", pairsWithSum([1, 2], 10), []);
check("[], 5", pairsWithSum([], 5), []);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-remove-duplicates-from-sorted-array",
    lang: "dsa",
    group: "Arrays",
    title: "Remove duplicates from a sorted array",
    code: `// PROBLEM: Remove duplicates from a sorted array
// The array is sorted from small to large. Remove the duplicates in place so each value appears
// once, and return k, the number of unique values. The first k items must be those values in order.
//
// IDEA: Because the array is sorted, equal values sit together. Keep x at the last unique value;
// when a bigger value appears, move x forward and copy it there.
// COMPLEXITY: time O(n), space O(1).

function removeDuplicates(nums) {
  if (nums.length === 0) return 0;
  let x = 0; // position of the last unique value
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > nums[x]) {
      x++;
      nums[x] = nums[i];
    }
  }
  return x + 1;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

function unique(nums) { const k = removeDuplicates(nums); return nums.slice(0, k); }
check("[1,1,2]", unique([1, 1, 2]), [1, 2]);
check("[0,0,1,1,1,2,2,3,3,4]", unique([0, 0, 1, 1, 1, 2, 2, 3, 3, 4]), [0, 1, 2, 3, 4]);
check("[]", unique([]), []);
check("[7,7,7]", unique([7, 7, 7]), [7]);
check("[-3,-3,0,2,2]", unique([-3, -3, 0, 2, 2]), [-3, 0, 2]);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-remove-element",
    lang: "dsa",
    group: "Arrays",
    title: "Remove element",
    code: `// PROBLEM: Remove element
// Remove every occurrence of val from nums in place and return k, the number of items left. The
// first k items must be the kept ones (any order is accepted).
//
// IDEA: Walk the array once with a write index: only items different from val are written.
// COMPLEXITY: time O(n), space O(1).

function removeElement(nums, val) {
  let x = 0; // next free position
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== val) {
      nums[x] = nums[i];
      x++;
    }
  }
  return x;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

function kept(nums, val) { const k = removeElement(nums, val); return nums.slice(0, k).sort(function (a, b) { return a - b; }); }
check("[3,2,2,3], 3", kept([3, 2, 2, 3], 3), [2, 2]);
check("[0,1,2,2,3,0,4,2], 2", kept([0, 1, 2, 2, 3, 0, 4, 2], 2), [0, 0, 1, 3, 4]);
check("[], 1", kept([], 1), []);
check("[7,7], 7", kept([7, 7], 7), []);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-move-zeroes",
    lang: "dsa",
    group: "Arrays",
    title: "Move zeroes",
    code: `// PROBLEM: Move zeroes
// Move all 0s to the end of the array in place, keeping the order of the other items. [0, 1, 0, 3,
// 12] becomes [1, 3, 12, 0, 0].
//
// IDEA: i points at the first zero not yet filled and j walks forward. When nums[j] is not zero,
// swap it into position i.
// COMPLEXITY: time O(n), space O(1).

function moveZeroes(nums) {
  let i = 0; // where the next non-zero item belongs
  for (let j = 0; j < nums.length; j++) {
    if (nums[j] !== 0) {
      const temp = nums[i];
      nums[i] = nums[j];
      nums[j] = temp;
      i++;
    }
  }
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

function moved(nums) { moveZeroes(nums); return nums; }
check("[0,1,0,3,12]", moved([0, 1, 0, 3, 12]), [1, 3, 12, 0, 0]);
check("[0]", moved([0]), [0]);
check("[1,2,3]", moved([1, 2, 3]), [1, 2, 3]);
check("[0,0,5]", moved([0, 0, 5]), [5, 0, 0]);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-merge-sorted-array",
    lang: "dsa",
    group: "Arrays",
    title: "Merge sorted array",
    code: `// PROBLEM: Merge sorted array
// nums1 and nums2 are sorted. nums1 has length m + n; its first m items are real and the last n are
// empty room. Merge nums2 into nums1 in place.
//
// IDEA: Merging from the front would overwrite values of nums1. Merging from the back writes only
// into empty or already used places.
// COMPLEXITY: time O(m + n), space O(1).

function merge(nums1, m, nums2, n) {
  let p1 = m - 1;
  let p2 = n - 1;
  for (let i = m + n - 1; p2 >= 0; i--) { // stop when nums2 is used up
    if (p1 >= 0 && nums1[p1] > nums2[p2]) {
      nums1[i] = nums1[p1];
      p1--;
    } else {
      nums1[i] = nums2[p2];
      p2--;
    }
  }
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

function merged(a, m, b, n) { merge(a, m, b, n); return a; }
check("example 1", merged([1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3), [1, 2, 2, 3, 5, 6]);
check("nums2 empty", merged([1], 1, [], 0), [1]);
check("m = 0", merged([0], 0, [1], 1), [1]);
check("negatives", merged([-3, -1, 0, 0], 2, [-2, 5], 2), [-3, -2, -1, 5]);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-best-time-to-buy-and-sell-stock",
    lang: "dsa",
    group: "Arrays",
    title: "Best time to buy and sell stock",
    code: `// PROBLEM: Best time to buy and sell stock
// prices[i] is the price on day i. Buy on one day and sell on a later day; return the maximum
// profit, or 0. [7, 1, 5, 3, 6, 4] gives 5.
//
// IDEA: For every day the best buy is the lowest price before it. Keep that lowest price and the
// best profit seen.
// COMPLEXITY: time O(n), space O(1).

function maxProfit(prices) {
  let lowest = prices[0];
  let best = 0;
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] < lowest) {
      lowest = prices[i];
    } else if (prices[i] - lowest > best) {
      best = prices[i] - lowest;
    }
  }
  return best;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[7,1,5,3,6,4]", maxProfit([7, 1, 5, 3, 6, 4]), 5);
check("[7,6,4,3,1]", maxProfit([7, 6, 4, 3, 1]), 0);
check("[10,15,14]", maxProfit([10, 15, 14]), 5);
check("[2,9,1,4]", maxProfit([2, 9, 1, 4]), 7);
check("[5]", maxProfit([5]), 0);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-max-consecutive-ones",
    lang: "dsa",
    group: "Arrays",
    title: "Max consecutive ones",
    code: `// PROBLEM: Max consecutive ones
// The array holds only 0 and 1. Return the length of the longest run of 1s. [1, 1, 0, 1, 1, 1]
// gives 3.
//
// IDEA: A running count and a best count are enough.
// COMPLEXITY: time O(n), space O(1).

function findMaxConsecutiveOnes(nums) {
  let current = 0;
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === 1) {
      current++;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  }
  return best;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[1,1,0,1,1,1]", findMaxConsecutiveOnes([1, 1, 0, 1, 1, 1]), 3);
check("[1,0,1,1,0,1]", findMaxConsecutiveOnes([1, 0, 1, 1, 0, 1]), 2);
check("[0,0]", findMaxConsecutiveOnes([0, 0]), 0);
check("[1]", findMaxConsecutiveOnes([1]), 1);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-missing-number",
    lang: "dsa",
    group: "Arrays",
    title: "Missing number",
    code: `// PROBLEM: Missing number
// nums holds n different numbers from 0 to n. Return the one number that is missing. [3, 0, 1]
// gives 2.
//
// IDEA: The sum of 0..n is known from a formula; subtract what is there.
// COMPLEXITY: time O(n), space O(1).

function missingNumber(nums) {
  const n = nums.length;
  const expected = (n * (n + 1)) / 2;
  let actual = 0;
  for (let i = 0; i < nums.length; i++) actual += nums[i];
  return expected - actual;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[3,0,1]", missingNumber([3, 0, 1]), 2);
check("[0,1]", missingNumber([0, 1]), 2);
check("[9,6,4,2,3,5,7,0,1]", missingNumber([9, 6, 4, 2, 3, 5, 7, 0, 1]), 8);
check("[1]", missingNumber([1]), 0);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-single-number",
    lang: "dsa",
    group: "Arrays",
    title: "Single number",
    code: `// PROBLEM: Single number
// Every number appears twice except one. Return that one. [4, 1, 2, 1, 2] gives 4.
//
// IDEA: a ^ a = 0 and a ^ 0 = a, and order does not matter.
// COMPLEXITY: time O(n), space O(1).

function singleNumber(nums) {
  let result = 0;
  for (let i = 0; i < nums.length; i++) result = result ^ nums[i];
  return result;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[2,2,1]", singleNumber([2, 2, 1]), 1);
check("[4,1,2,1,2]", singleNumber([4, 1, 2, 1, 2]), 4);
check("[1]", singleNumber([1]), 1);
check("[-3,5,5]", singleNumber([-3, 5, 5]), -3);
console.log(passed + " of " + total + " passed");
`,
  },

  // ---- Strings ---------------------------------------------------------------------------------------------
  {
    id: "dsa-reverse-string",
    lang: "dsa",
    group: "Strings",
    title: "Reverse string",
    code: `// PROBLEM: Reverse string
// The string is given as an array of characters s. Reverse it in place with O(1) extra memory.
//
// IDEA: Swap position i with position length - 1 - i, up to the middle.
// COMPLEXITY: time O(n), space O(1).

function reverseString(s) {
  for (let i = 0; i < Math.floor(s.length / 2); i++) {
    const temp = s[i];
    s[i] = s[s.length - 1 - i];
    s[s.length - 1 - i] = temp;
  }
  return s;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("hello", reverseString(["h", "e", "l", "l", "o"]), ["o", "l", "l", "e", "h"]);
check("Hannah", reverseString(["H", "a", "n", "n", "a", "h"]), ["h", "a", "n", "n", "a", "H"]);
check("one item", reverseString(["a"]), ["a"]);
console.log(passed + " of " + total + " passed");
`,
  },

  // ---- Math and Problem Solving ----------------------------------------------------------------------------
  {
    id: "dsa-count-digits",
    lang: "dsa",
    group: "Math and Problem Solving",
    title: "Count digits",
    code: `// PROBLEM: Count digits
// Return how many digits a whole number has (the sign is not a digit). 680 gives 3, 48 gives 2, 0
// gives 1.
//
// IDEA: Each integer division by 10 removes one digit.
// COMPLEXITY: time O(d), d = number of digits, space O(1).

function countDigits(number) {
  let num = Math.abs(number);
  if (num === 0) return 1;
  let count = 0;
  while (num > 0) {
    num = Math.floor(num / 10);
    count++;
  }
  return count;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("680", countDigits(680), 3);
check("1234", countDigits(1234), 4);
check("48", countDigits(48), 2);
check("0", countDigits(0), 1);
check("-75", countDigits(-75), 2);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-palindrome-number",
    lang: "dsa",
    group: "Math and Problem Solving",
    title: "Palindrome number",
    code: `// PROBLEM: Palindrome number
// Return true if a whole number reads the same backwards. 121 is a palindrome, -121 and 10 are not.
//
// IDEA: Negative numbers fail at once. Otherwise take the last digit repeatedly to build the
// reversed number.
// COMPLEXITY: time O(d), space O(1).

function isPalindrome(number) {
  if (number < 0) return false;
  let num = number;
  let reversed = 0;
  while (num > 0) {
    reversed = reversed * 10 + (num % 10);
    num = Math.floor(num / 10);
  }
  return reversed === number;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("121", isPalindrome(121), true);
check("-121", isPalindrome(-121), false);
check("10", isPalindrome(10), false);
check("0", isPalindrome(0), true);
check("1221", isPalindrome(1221), true);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-reverse-integer",
    lang: "dsa",
    group: "Math and Problem Solving",
    title: "Reverse an integer (Medium)",
    code: `// PROBLEM: Reverse an integer
// Reverse the digits of a 32-bit integer. Keep the sign, drop leading zeros, and return 0 if the
// result does not fit in 32 bits.
//
// IDEA: Work on the absolute value, then check the limits -2^31 to 2^31 - 1.
// COMPLEXITY: time O(d), space O(1).

function reverse(number) {
  let rest = Math.abs(number);
  let reversed = 0;
  while (rest > 0) {
    reversed = reversed * 10 + (rest % 10);
    rest = Math.floor(rest / 10);
  }
  const signed = number < 0 ? -reversed : reversed;
  const limit = Math.pow(2, 31);
  return signed < -limit || signed > limit - 1 ? 0 : signed;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("123", reverse(123), 321);
check("-123", reverse(-123), -321);
check("120", reverse(120), 21);
check("0", reverse(0), 0);
check("1534236469 (overflow)", reverse(1534236469), 0);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-star-triangle",
    lang: "dsa",
    group: "Math and Problem Solving",
    title: "Star triangle",
    code: `// PROBLEM: Star triangle
// Return the lines of a left-aligned star triangle with n rows. For n = 3: ["*", "", "*"].
//
// IDEA: Row number row has row stars.
// COMPLEXITY: time O(n²), space O(n²) for the result.

function starTriangle(n) {
  const lines = [];
  for (let row = 1; row <= n; row++) {
    let line = "";
    for (let star = 1; star <= row; star++) line += "*";
    lines.push(line);
  }
  return lines;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("n = 3", starTriangle(3), ["*", "**", "***"]);
check("n = 1", starTriangle(1), ["*"]);
check("n = 0", starTriangle(0), []);
console.log(starTriangle(5).join("\\n"));
console.log(passed + " of " + total + " passed");
`,
  },

  // ---- Recursion -------------------------------------------------------------------------------------------
  {
    id: "dsa-sum-of-n-numbers",
    lang: "dsa",
    group: "Recursion",
    title: "Sum of n numbers",
    code: `// PROBLEM: Sum of n numbers
// Return 1 + 2 + ... + n using recursion. 5 gives 15, 0 gives 0.
//
// IDEA: Base case: n = 0. Recursive case: n plus the sum up to n - 1.
// COMPLEXITY: time O(n), space O(n) call stack.

function sumOfN(n) {
  if (n === 0) return 0;          // base case
  return n + sumOfN(n - 1);       // recursive case
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("5", sumOfN(5), 15);
check("1", sumOfN(1), 1);
check("0", sumOfN(0), 0);
check("100", sumOfN(100), 5050);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-sum-of-array-recursion",
    lang: "dsa",
    group: "Recursion",
    title: "Sum of an array",
    code: `// PROBLEM: Sum of an array
// Return the sum of all items using recursion, without changing the array. [1, 2, 3, 4] gives 10.
//
// IDEA: Passing an index instead of copying the rest keeps it at O(n).
// COMPLEXITY: time O(n), space O(n) call stack.

function sumOfArray(nums, i = 0) {
  if (i === nums.length) return 0;
  return nums[i] + sumOfArray(nums, i + 1);
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[1,2,3,4]", sumOfArray([1, 2, 3, 4]), 10);
check("[5]", sumOfArray([5]), 5);
check("[]", sumOfArray([]), 0);
check("[-1,-2]", sumOfArray([-1, -2]), -3);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-sum-of-odd-numbers",
    lang: "dsa",
    group: "Recursion",
    title: "Sum of odd numbers in an array",
    code: `// PROBLEM: Sum of odd numbers in an array
// Return the sum of only the odd numbers, using recursion. [1, 2, 3, 4, 5] gives 9. Negative odd
// numbers count.
//
// IDEA: The same shape as the array sum, with one decision per item.
// COMPLEXITY: time O(n), space O(n) call stack.

function sumOfOddNumbers(nums, i = 0) {
  if (i === nums.length) return 0;
  const isOdd = Math.abs(nums[i] % 2) === 1;
  return (isOdd ? nums[i] : 0) + sumOfOddNumbers(nums, i + 1);
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[1,2,3,4,5]", sumOfOddNumbers([1, 2, 3, 4, 5]), 9);
check("[2,4,6]", sumOfOddNumbers([2, 4, 6]), 0);
check("[-3,4,5]", sumOfOddNumbers([-3, 4, 5]), 2);
check("[]", sumOfOddNumbers([]), 0);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-factorial-recursion",
    lang: "dsa",
    group: "Recursion",
    title: "Factorial",
    code: `// PROBLEM: Factorial
// Return the factorial of n (0 to 20) using recursion. 5 gives 120.
//
// IDEA: The base case must return 1, not 0.
// COMPLEXITY: time O(n), space O(n) call stack.

function factorial(n) {
  if (n === 0 || n === 1) return 1;
  return n * factorial(n - 1);
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("5", factorial(5), 120);
check("1", factorial(1), 1);
check("0", factorial(0), 1);
check("10", factorial(10), 3628800);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-power-of-two",
    lang: "dsa",
    group: "Recursion",
    title: "Power of two",
    code: `// PROBLEM: Power of two
// Return true if n is 1, 2, 4, 8, .... 16 is, 3, 0 and negatives are not.
//
// IDEA: Recursion divides by 2 until it reaches 1. The bit check uses the fact that a power of two
// has exactly one 1-bit.
// COMPLEXITY: time O(log n) recursive, O(1) bit check, space O(log n) recursive, O(1) bit check.

function isPowerOfTwo(n) {
  if (n === 1) return true;
  if (n < 1) return false;
  return isPowerOfTwo(n / 2);
}

// without loop or recursion: n & (n - 1) removes the lowest 1-bit
function isPowerOfTwoBitCheck(n) {
  return n > 0 && (n & (n - 1)) === 0;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

[1, 16, 1024].forEach(function (n) { check(n, isPowerOfTwo(n), true); check(n + " (bit)", isPowerOfTwoBitCheck(n), true); });
[0, 3, -4, -2147483648].forEach(function (n) { check(n, isPowerOfTwo(n), false); check(n + " (bit)", isPowerOfTwoBitCheck(n), false); });
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-fibonacci-number",
    lang: "dsa",
    group: "Recursion",
    title: "Fibonacci number",
    code: `// PROBLEM: Fibonacci number
// F(0) = 0, F(1) = 1, F(n) = F(n-1) + F(n-2). Return F(n). 4 gives 3.
//
// IDEA: Store each answer under its own n the first time it is calculated.
// COMPLEXITY: time O(n) with memo or loop, space O(n) memo, O(1) loop.

// recursion with memoization
function fib(n, memo = new Map()) {
  if (n === 0 || n === 1) return n;
  if (!memo.has(n)) memo.set(n, fib(n - 1, memo) + fib(n - 2, memo));
  return memo.get(n);
}

// loop: O(1) space
function fibLoop(n) {
  let previous = 0;
  let current = 1;
  for (let i = 0; i < n; i++) {
    const next = previous + current;
    previous = current;
    current = next;
  }
  return previous;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

[[0, 0], [1, 1], [4, 3], [10, 55], [30, 832040]].forEach(function (t) { check("fib " + t[0], fib(t[0]), t[1]); check("fibLoop " + t[0], fibLoop(t[0]), t[1]); });
console.log(passed + " of " + total + " passed");
`,
  },

  // ---- Search and Sort -------------------------------------------------------------------------------------
  {
    id: "dsa-binary-search",
    lang: "dsa",
    group: "Search and Sort",
    title: "Binary search",
    code: `// PROBLEM: Binary search
// nums is sorted with no repeats. Return the index of target, or -1, in O(log n).
//
// IDEA: Keep the first and last index that can still hold the target; stop when they cross.
// COMPLEXITY: time O(log n), space O(1).

function binarySearch(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const middle = Math.floor((left + right) / 2);
    if (nums[middle] === target) return middle;
    if (target > nums[middle]) left = middle + 1;
    else right = middle - 1;
  }
  return -1;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("target 9", binarySearch([-1, 0, 3, 5, 9, 12], 9), 4);
check("target 2", binarySearch([-1, 0, 3, 5, 9, 12], 2), -1);
check("one item", binarySearch([5], 5), 0);
check("last", binarySearch([1, 2, 3], 3), 2);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-bubble-sort",
    lang: "dsa",
    group: "Search and Sort",
    title: "Bubble sort",
    code: `// PROBLEM: Bubble sort
// Sort an array in place with bubble sort.
//
// IDEA: Each pass can stop one item earlier, and a pass without a swap means the array is sorted.
// COMPLEXITY: time O(n) best, O(n²) average and worst, space O(1).

function bubbleSort(nums) {
  let isSorted = false;
  let done = 0; // items already in place at the end
  while (!isSorted) {
    isSorted = true;
    for (let i = 0; i < nums.length - 1 - done; i++) {
      if (nums[i] > nums[i + 1]) {
        isSorted = false;
        const temp = nums[i];
        nums[i] = nums[i + 1];
        nums[i + 1] = temp;
      }
    }
    done++;
  }
  return nums;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[5,1,4,2,8]", bubbleSort([5, 1, 4, 2, 8]), [1, 2, 4, 5, 8]);
check("[3,3,1]", bubbleSort([3, 3, 1]), [1, 3, 3]);
check("[]", bubbleSort([]), []);
check("[10,9,-1]", bubbleSort([10, 9, -1]), [-1, 9, 10]);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-selection-sort",
    lang: "dsa",
    group: "Search and Sort",
    title: "Selection sort",
    code: `// PROBLEM: Selection sort
// Sort an array in place with selection sort.
//
// IDEA: The left part is sorted and final; each round adds the smallest remaining item to it.
// COMPLEXITY: time O(n²) in every case, space O(1).

function selectionSort(nums) {
  for (let start = 0; start < nums.length - 1; start++) {
    let least = start;
    for (let i = start + 1; i < nums.length; i++) {
      if (nums[i] < nums[least]) least = i;
    }
    if (least !== start) {
      const temp = nums[start];
      nums[start] = nums[least];
      nums[least] = temp;
    }
  }
  return nums;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[64,25,12,22,11]", selectionSort([64, 25, 12, 22, 11]), [11, 12, 22, 25, 64]);
check("[3,3,1]", selectionSort([3, 3, 1]), [1, 3, 3]);
check("[]", selectionSort([]), []);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-insertion-sort",
    lang: "dsa",
    group: "Search and Sort",
    title: "Insertion sort",
    code: `// PROBLEM: Insertion sort
// Sort an array in place with insertion sort.
//
// IDEA: The left part is sorted. Stop moving left as soon as the item before is not bigger.
// COMPLEXITY: time O(n) best, O(n²) average and worst, space O(1).

function insertionSort(nums) {
  for (let sorted = 1; sorted < nums.length; sorted++) {
    for (let i = sorted; i > 0; i--) {
      if (nums[i - 1] <= nums[i]) break; // in place
      const temp = nums[i];
      nums[i] = nums[i - 1];
      nums[i - 1] = temp;
    }
  }
  return nums;
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("[12,11,13,5,6]", insertionSort([12, 11, 13, 5, 6]), [5, 6, 11, 12, 13]);
check("[3,3,1]", insertionSort([3, 3, 1]), [1, 3, 3]);
check("[]", insertionSort([]), []);
console.log(passed + " of " + total + " passed");
`,
  },
  {
    id: "dsa-merge-sort",
    lang: "dsa",
    group: "Search and Sort",
    title: "Merge sort (Medium)",
    code: `// PROBLEM: Merge sort
// Return a new sorted array using merge sort, without changing the input.
//
// IDEA: An array of 0 or 1 items is sorted. Merge by taking the smaller front item (the left one on
// a tie).
// COMPLEXITY: time O(n log n), space O(n).

function merge(left, right) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < left.length || j < right.length) {
    if (i >= left.length || (j < right.length && left[i] > right[j])) {
      result.push(right[j]);
      j++;
    } else {
      result.push(left[i]);
      i++;
    }
  }
  return result;
}

function mergeSort(nums) {
  if (nums.length <= 1) return nums;
  const middle = Math.floor(nums.length / 2);
  return merge(mergeSort(nums.slice(0, middle)), mergeSort(nums.slice(middle)));
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

check("example", mergeSort([38, 27, 43, 3, 9, 82, 10]), [3, 9, 10, 27, 38, 43, 82]);
check("[3,3,1]", mergeSort([3, 3, 1]), [1, 3, 3]);
check("[]", mergeSort([]), []);
console.log(passed + " of " + total + " passed");
`,
  },

  // ---- JavaScript ------------------------------------------------------------------------------------------
  {
    id: "dsa-debounce-function",
    lang: "dsa",
    group: "JavaScript",
    title: "Debounce (Medium) - practice",
    code: `// PROBLEM: Debounce
// Write debounce(fn, t): the returned function runs fn t ms after it is called, and a new call
// within that time cancels the pending one. The arguments are passed to fn.
//
// IDEA: Keep the timer id in the outer function (a closure) and use clearTimeout before setTimeout.
// Not solved yet: write the function, then run to see PASS or FAIL.

function debounce(fn, t) {
  // your code
}

// ---- tests ----
var passed = 0;
var total = 0;
function check(name, actual, expected) {
  var pass = JSON.stringify(actual) === JSON.stringify(expected);
  total++;
  if (pass) passed++;
  console.log((pass ? "PASS" : "FAIL") + "  " + name + (pass ? "" : " -> " + JSON.stringify(actual) + " (expected " + JSON.stringify(expected) + ")"));
}

var log = [];
var debounced = debounce(function (x) { log.push(x); }, 50);
if (typeof debounced !== "function") {
  console.log("FAIL  debounce must return a function");
} else {
  setTimeout(function () { debounced(1); }, 0);
  setTimeout(function () { debounced(2); }, 20);
  setTimeout(function () { check("only the last call runs", log, [2]); }, 150);
}
`,
  },

  // ---- Template (copy this to start a new problem) ---------------------------------------------------------------
  {
    id: "dsa-template",
    lang: "dsa",
    group: "Template",
    title: "Template: problem, solution, tests",
    code: `// PROBLEM (replace with the real one): return the sum of the numbers in an array.
//   sumArray([1, 2, 3]) -> 6        sumArray([]) -> 0
// GOAL: time O(n), extra space O(1).

function sumArray(numbers) {
  var total = 0;
  for (var i = 0; i < numbers.length; i++) {
    total += numbers[i];
  }
  return total;
}

// Each test is [input, expected output]. Add the edge cases: empty, one item, duplicates, negatives.
var tests = [
  [[1, 2, 3], 6],
  [[], 0],
  [[-1, 1], 0],
];

tests.forEach(function check(test) {
  var actual = sumArray(test[0]);
  var pass = actual === test[1];
  console.log((pass ? "PASS" : "FAIL") + "  " + JSON.stringify(test[0]) + " -> " + actual + (pass ? "" : " (expected " + test[1] + ")"));
});
`,
  },
];

import type { Difficulty, EntryDef } from "./types.js";

/**
 * The DSA problems that come from apps/DSAExamples, listed under topic headings on the DSA page (meta.group).
 * Each one has a matching playground starter with the id "dsa-<slug>" in apps/web/src/components/playground/presets-dsa.ts.
 */
const problem = (group: string, slug: string, title: string, summary: string, difficulty: Difficulty, tags: string[], body: string): EntryDef => ({
  slug,
  title,
  summary,
  difficulty,
  tags: [...tags, "Interview coding"],
  body: body.trim(),
  meta: { group },
});

export const dsaProblems: EntryDef[] = [
  // ---- Arrays ----
  problem(
    "Arrays",
    "pairs-with-sum",
    "Pairs that add up to a target",
    "Check every pair with a double loop (O(n²)), or remember the numbers already seen in a map (O(n)).",
    "EASY",
    ["Arrays"],
    `
**The problem**
Given an array of numbers and a target, return every pair of values at two different positions that adds up to the target. List the pairs by the position of the first value, then of the second. \`[1, 2, 3, 4, 5]\` with target \`5\` gives \`[[1, 4], [2, 3]]\`.

**Idea**
Start with two nested loops: the outer one picks the first number, the inner one every number after it. That is O(n²). Then ask what work is repeated.

**Starter** (not solved yet: try it first)
\`\`\`js
function pairsWithSum(numbers, target) {
  // your code
}
\`\`\`

[Run it in the playground](/playground?preset=dsa-pairs-with-sum)
`,
  ),
  problem(
    "Arrays",
    "remove-duplicates-from-sorted-array",
    "Remove duplicates from a sorted array",
    "A write index keeps the last unique value; each bigger item is copied next to it, in place.",
    "EASY",
    ["Arrays"],
    `
**The problem**
The array is sorted from small to large. Remove the duplicates **in place** so each value appears once, and return \`k\`, the number of unique values. The first \`k\` items must be those values in order.

**Idea**
Because the array is sorted, equal values sit together. Keep \`x\` at the last unique value; when a bigger value appears, move \`x\` forward and copy it there.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(1) |

[Run it in the playground](/playground?preset=dsa-remove-duplicates-from-sorted-array)
`,
  ),
  problem(
    "Arrays",
    "remove-element",
    "Remove element",
    "Copy every item that is not the value to the next free position and return how many were kept.",
    "EASY",
    ["Arrays"],
    `
**The problem**
Remove every occurrence of \`val\` from \`nums\` **in place** and return \`k\`, the number of items left. The first \`k\` items must be the kept ones (any order is accepted).

**Idea**
Walk the array once with a write index: only items different from \`val\` are written.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(1) |

[Run it in the playground](/playground?preset=dsa-remove-element)
`,
  ),
  problem(
    "Arrays",
    "move-zeroes",
    "Move zeroes",
    "Two pointers: swap each non-zero item into the first zero position, which keeps the order.",
    "EASY",
    ["Arrays"],
    `
**The problem**
Move all \`0\`s to the end of the array **in place**, keeping the order of the other items. \`[0, 1, 0, 3, 12]\` becomes \`[1, 3, 12, 0, 0]\`.

**Idea**
\`i\` points at the first zero not yet filled and \`j\` walks forward. When \`nums[j]\` is not zero, swap it into position \`i\`.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(1) |

[Run it in the playground](/playground?preset=dsa-move-zeroes)
`,
  ),
  problem(
    "Arrays",
    "merge-sorted-array",
    "Merge sorted array",
    "Fill nums1 from the back with the bigger of the two current values, so nothing unread is overwritten.",
    "EASY",
    ["Arrays"],
    `
**The problem**
\`nums1\` and \`nums2\` are sorted. \`nums1\` has length \`m + n\`; its first \`m\` items are real and the last \`n\` are empty room. Merge \`nums2\` into \`nums1\` **in place**.

**Idea**
Merging from the front would overwrite values of \`nums1\`. Merging from the back writes only into empty or already used places.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(m + n) | O(1) |

**Watch out**
Your version copies the first \`m\` items before merging (O(m) space). From the back no copy is needed.

[Run it in the playground](/playground?preset=dsa-merge-sorted-array)
`,
  ),
  problem(
    "Arrays",
    "best-time-to-buy-and-sell-stock",
    "Best time to buy and sell stock",
    "One pass: remember the lowest price so far and the best profit if you sold today.",
    "EASY",
    ["Arrays"],
    `
**The problem**
\`prices[i]\` is the price on day \`i\`. Buy on one day and sell on a later day; return the maximum profit, or \`0\`. \`[7, 1, 5, 3, 6, 4]\` gives \`5\`.

**Idea**
For every day the best buy is the lowest price before it. Keep that lowest price and the best profit seen.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(1) |

**Watch out**
Compare the **profit** (\`price - lowest\`) with the best profit. Comparing the price with the best profit looks similar and fails on \`[10, 15, 14]\`.

[Run it in the playground](/playground?preset=dsa-best-time-to-buy-and-sell-stock)
`,
  ),
  problem(
    "Arrays",
    "max-consecutive-ones",
    "Max consecutive ones",
    "Count the current run of 1s, reset on 0 and keep the longest.",
    "EASY",
    ["Arrays"],
    `
**The problem**
The array holds only \`0\` and \`1\`. Return the length of the longest run of \`1\`s. \`[1, 1, 0, 1, 1, 1]\` gives \`3\`.

**Idea**
A running count and a best count are enough.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(1) |

[Run it in the playground](/playground?preset=dsa-max-consecutive-ones)
`,
  ),
  problem(
    "Arrays",
    "missing-number",
    "Missing number",
    "The expected total n(n+1)/2 minus the actual sum is the missing number.",
    "EASY",
    ["Arrays"],
    `
**The problem**
\`nums\` holds \`n\` different numbers from \`0\` to \`n\`. Return the one number that is missing. \`[3, 0, 1]\` gives \`2\`.

**Idea**
The sum of \`0..n\` is known from a formula; subtract what is there.

**Solution**
\`\`\`js
function missingNumber(nums) {
  const n = nums.length;
  const expected = (n * (n + 1)) / 2;
  let actual = 0;
  for (let i = 0; i < nums.length; i++) actual += nums[i];
  return expected - actual;
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(1) |

**Watch out**
XOR of all indexes, all values and \`n\` also works.

[Run it in the playground](/playground?preset=dsa-missing-number)
`,
  ),
  problem(
    "Arrays",
    "single-number",
    "Single number",
    "XOR cancels pairs, so XOR of everything leaves the single value in O(1) space.",
    "EASY",
    ["Arrays"],
    `
**The problem**
Every number appears twice except one. Return that one. \`[4, 1, 2, 1, 2]\` gives \`4\`.

**Idea**
\`a ^ a = 0\` and \`a ^ 0 = a\`, and order does not matter.

**Solution**
\`\`\`js
function singleNumber(nums) {
  let result = 0;
  for (let i = 0; i < nums.length; i++) result = result ^ nums[i];
  return result;
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(1) |

**Watch out**
Counting each value in an object also works, at O(n) space.

[Run it in the playground](/playground?preset=dsa-single-number)
`,
  ),
  // ---- Strings ----
  problem(
    "Strings",
    "reverse-string",
    "Reverse string",
    "Swap the ends and move inwards: in place, O(1) extra memory.",
    "EASY",
    ["Strings"],
    `
**The problem**
The string is given as an array of characters \`s\`. Reverse it **in place** with O(1) extra memory.

**Idea**
Swap position \`i\` with position \`length - 1 - i\`, up to the middle.

**Solution**
\`\`\`js
function reverseString(s) {
  for (let i = 0; i < Math.floor(s.length / 2); i++) {
    const temp = s[i];
    s[i] = s[s.length - 1 - i];
    s[s.length - 1 - i] = temp;
  }
  return s;
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(1) |

[Run it in the playground](/playground?preset=dsa-reverse-string)
`,
  ),
  // ---- Math and Problem Solving ----
  problem(
    "Math and Problem Solving",
    "count-digits",
    "Count digits",
    "Divide by 10 until nothing is left and count the steps.",
    "EASY",
    ["Problem solving"],
    `
**The problem**
Return how many digits a whole number has (the sign is not a digit). \`680\` gives \`3\`, \`48\` gives \`2\`, \`0\` gives \`1\`.

**Idea**
Each integer division by 10 removes one digit.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(d), d = number of digits | O(1) |

[Run it in the playground](/playground?preset=dsa-count-digits)
`,
  ),
  problem(
    "Math and Problem Solving",
    "palindrome-number",
    "Palindrome number",
    "Rebuild the number from its last digit and compare it with the original.",
    "EASY",
    ["Problem solving"],
    `
**The problem**
Return \`true\` if a whole number reads the same backwards. \`121\` is a palindrome, \`-121\` and \`10\` are not.

**Idea**
Negative numbers fail at once. Otherwise take the last digit repeatedly to build the reversed number.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(d) | O(1) |

[Run it in the playground](/playground?preset=dsa-palindrome-number)
`,
  ),
  problem(
    "Math and Problem Solving",
    "reverse-integer",
    "Reverse an integer",
    "Reverse the digits of the absolute value, restore the sign and return 0 outside the 32-bit range.",
    "MEDIUM",
    ["Problem solving"],
    `
**The problem**
Reverse the digits of a 32-bit integer. Keep the sign, drop leading zeros, and return \`0\` if the result does not fit in 32 bits.

**Idea**
Work on the absolute value, then check the limits \`-2^31\` to \`2^31 - 1\`.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(d) | O(1) |

[Run it in the playground](/playground?preset=dsa-reverse-integer)
`,
  ),
  problem(
    "Math and Problem Solving",
    "star-triangle",
    "Star triangle",
    "Nested loops: the outer loop makes the rows, the inner loop the stars of one row.",
    "EASY",
    ["Problem solving"],
    `
**The problem**
Return the lines of a left-aligned star triangle with \`n\` rows. For \`n = 3\`: \`["*", "**", "***"]\`.

**Idea**
Row number \`row\` has \`row\` stars.

**Solution**
\`\`\`js
function starTriangle(n) {
  const lines = [];
  for (let row = 1; row <= n; row++) {
    let line = "";
    for (let star = 1; star <= row; star++) line += "*";
    lines.push(line);
  }
  return lines;
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n²) | O(n²) for the result |

[Run it in the playground](/playground?preset=dsa-star-triangle)
`,
  ),
  // ---- Recursion ----
  problem(
    "Recursion",
    "sum-of-n-numbers",
    "Sum of n numbers",
    "sum(n) = n + sum(n - 1), with sum(0) = 0.",
    "EASY",
    ["Recursion"],
    `
**The problem**
Return \`1 + 2 + ... + n\` using recursion. \`5\` gives \`15\`, \`0\` gives \`0\`.

**Idea**
Base case: \`n = 0\`. Recursive case: \`n\` plus the sum up to \`n - 1\`.

**Solution**
\`\`\`js
function sumOfN(n) {
  if (n === 0) return 0;          // base case
  return n + sumOfN(n - 1);       // recursive case
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(n) call stack |

**Watch out**
The formula \`n * (n + 1) / 2\` is O(1).

[Run it in the playground](/playground?preset=dsa-sum-of-n-numbers)
`,
  ),
  problem(
    "Recursion",
    "sum-of-array-recursion",
    "Sum of an array",
    "First item plus the sum of the rest; an empty array is 0.",
    "EASY",
    ["Recursion"],
    `
**The problem**
Return the sum of all items using recursion, without changing the array. \`[1, 2, 3, 4]\` gives \`10\`.

**Idea**
Passing an index instead of copying the rest keeps it at O(n).

**Solution**
\`\`\`js
function sumOfArray(nums, i = 0) {
  if (i === nums.length) return 0;
  return nums[i] + sumOfArray(nums, i + 1);
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(n) call stack |

**Watch out**
Your version uses \`nums.slice(1)\` on every call, which copies the array each time: O(n²) time and space.

[Run it in the playground](/playground?preset=dsa-sum-of-array-recursion)
`,
  ),
  problem(
    "Recursion",
    "sum-of-odd-numbers",
    "Sum of odd numbers in an array",
    "Add the item only when it is odd; careful, -3 % 2 is -1 in JavaScript.",
    "EASY",
    ["Recursion"],
    `
**The problem**
Return the sum of only the odd numbers, using recursion. \`[1, 2, 3, 4, 5]\` gives \`9\`. Negative odd numbers count.

**Idea**
The same shape as the array sum, with one decision per item.

**Solution**
\`\`\`js
function sumOfOddNumbers(nums, i = 0) {
  if (i === nums.length) return 0;
  const isOdd = Math.abs(nums[i] % 2) === 1;
  return (isOdd ? nums[i] : 0) + sumOfOddNumbers(nums, i + 1);
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(n) call stack |

[Run it in the playground](/playground?preset=dsa-sum-of-odd-numbers)
`,
  ),
  problem(
    "Recursion",
    "factorial-recursion",
    "Factorial",
    "n! = n × (n-1)!, with 0! = 1.",
    "EASY",
    ["Recursion"],
    `
**The problem**
Return the factorial of \`n\` (0 to 20) using recursion. \`5\` gives \`120\`.

**Idea**
The base case must return 1, not 0.

**Solution**
\`\`\`js
function factorial(n) {
  if (n === 0 || n === 1) return 1;
  return n * factorial(n - 1);
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) | O(n) call stack |

[Run it in the playground](/playground?preset=dsa-factorial-recursion)
`,
  ),
  problem(
    "Recursion",
    "power-of-two",
    "Power of two",
    "Halve until 1 (recursion), or check that only one bit is set with n & (n - 1).",
    "EASY",
    ["Recursion"],
    `
**The problem**
Return \`true\` if \`n\` is \`1, 2, 4, 8, ...\`. \`16\` is, \`3\`, \`0\` and negatives are not.

**Idea**
Recursion divides by 2 until it reaches 1. The bit check uses the fact that a power of two has exactly one 1-bit.

**Solution**
\`\`\`js
function isPowerOfTwo(n) {
  if (n === 1) return true;
  if (n < 1) return false;
  return isPowerOfTwo(n / 2);
}

// without loop or recursion: n & (n - 1) removes the lowest 1-bit
function isPowerOfTwoBitCheck(n) {
  return n > 0 && (n & (n - 1)) === 0;
}
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(log n) recursive, O(1) bit check | O(log n) recursive, O(1) bit check |

[Run it in the playground](/playground?preset=dsa-power-of-two)
`,
  ),
  problem(
    "Recursion",
    "fibonacci-number",
    "Fibonacci number",
    "Plain recursion repeats work (O(2ⁿ)); memoization or a loop makes it O(n).",
    "EASY",
    ["Recursion"],
    `
**The problem**
\`F(0) = 0\`, \`F(1) = 1\`, \`F(n) = F(n-1) + F(n-2)\`. Return \`F(n)\`. \`4\` gives \`3\`.

**Idea**
Store each answer under its own \`n\` the first time it is calculated.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) with memo or loop | O(n) memo, O(1) loop |

**Watch out**
Without the memo, \`fib(30)\` makes about 2.7 million calls.

[Run it in the playground](/playground?preset=dsa-fibonacci-number)
`,
  ),
  // ---- Search and Sort ----
  problem(
    "Search and Sort",
    "binary-search",
    "Binary search",
    "Look at the middle of a sorted array and throw away the half that cannot hold the target.",
    "EASY",
    ["Sorting and searching"],
    `
**The problem**
\`nums\` is sorted with no repeats. Return the index of \`target\`, or \`-1\`, in O(log n).

**Idea**
Keep the first and last index that can still hold the target; stop when they cross.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(log n) | O(1) |

[Run it in the playground](/playground?preset=dsa-binary-search)
`,
  ),
  problem(
    "Search and Sort",
    "bubble-sort",
    "Bubble sort",
    "Swap neighbours until a pass makes no swap; the biggest value bubbles to the end each pass.",
    "EASY",
    ["Sorting and searching"],
    `
**The problem**
Sort an array in place with bubble sort.

**Idea**
Each pass can stop one item earlier, and a pass without a swap means the array is sorted.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) best, O(n²) average and worst | O(1) |

[Run it in the playground](/playground?preset=dsa-bubble-sort)
`,
  ),
  problem(
    "Search and Sort",
    "selection-sort",
    "Selection sort",
    "Pick the smallest of the unsorted part and swap it to the front; at most n - 1 swaps.",
    "EASY",
    ["Sorting and searching"],
    `
**The problem**
Sort an array in place with selection sort.

**Idea**
The left part is sorted and final; each round adds the smallest remaining item to it.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n²) in every case | O(1) |

[Run it in the playground](/playground?preset=dsa-selection-sort)
`,
  ),
  problem(
    "Search and Sort",
    "insertion-sort",
    "Insertion sort",
    "Move each new item left until it is in place; O(n) on an already sorted array.",
    "EASY",
    ["Sorting and searching"],
    `
**The problem**
Sort an array in place with insertion sort.

**Idea**
The left part is sorted. Stop moving left as soon as the item before is not bigger.

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n) best, O(n²) average and worst | O(1) |

[Run it in the playground](/playground?preset=dsa-insertion-sort)
`,
  ),
  problem(
    "Search and Sort",
    "merge-sort",
    "Merge sort",
    "Split in half, sort each half, merge the two sorted halves: O(n log n).",
    "MEDIUM",
    ["Sorting and searching"],
    `
**The problem**
Return a new sorted array using merge sort, without changing the input.

**Idea**
An array of 0 or 1 items is sorted. Merge by taking the smaller front item (the left one on a tie).

**Solution**
\`\`\`js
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
\`\`\`

**Complexity**
| Time | Extra space |
|---|---|
| O(n log n) | O(n) |

[Run it in the playground](/playground?preset=dsa-merge-sort)
`,
  ),
  // ---- JavaScript ----
  problem(
    "JavaScript",
    "debounce-function",
    "Debounce",
    "Return a function that runs fn only after t milliseconds without a new call.",
    "MEDIUM",
    ["Closures"],
    `
**The problem**
Write \`debounce(fn, t)\`: the returned function runs \`fn\` \`t\` ms after it is called, and a new call within that time cancels the pending one. The arguments are passed to \`fn\`.

**Idea**
Keep the timer id in the outer function (a closure) and use \`clearTimeout\` before \`setTimeout\`.

**Starter** (not solved yet: try it first)
\`\`\`js
function debounce(fn, t) {
  // your code
}
\`\`\`

[Run it in the playground](/playground?preset=dsa-debounce-function)
`,
  ),
];

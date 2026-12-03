import { dsaProblems } from "./dsa-problems.js";
import { md, q, type CategoryDef } from "./types.js";

const SECOND_LARGEST_FOLLOW_UPS = [
  "How would you find the Kth largest number? (A min-heap of size K gives O(n log K).)",
  "What changes if the numbers arrive as a stream and you cannot keep them all?",
  "What if equal values should count twice, so `[5, 5, 3]` returns `5`?",
  "How would you also return the index of the second largest?",
  "When is sorting the better choice even though it is slower?",
];

/**
 * DSA (data structures and algorithms).
 *
 * To add a problem, append an entry to dsa-problems.ts (a topic heading, a slug, a title, a one-line summary, a difficulty,
 * tags and a markdown body), then run the demo seed. Each problem can also have a runnable
 * starter in the playground: add it to apps/web/src/components/playground/presets-dsa.ts.
 */
export const dsa: CategoryDef[] = [
  {
    slug: "dsa",
    name: "DSA",
    description: "Data structures and algorithms: the patterns, the complexity reasoning and the problems interviewers ask, one by one.",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "How to think about a problem before writing code.",
        entries: [
          {
            slug: "how-to-approach-a-dsa-problem",
            title: "How to approach a DSA problem",
            summary: "A repeatable checklist: understand, example, brute force, complexity, improve, code, test.",
            tags: ["Problem solving", "Complexity"],
            body: md(`
A good interview answer is a process, not a trick. Follow the same steps every time.

**1. Restate the problem and ask questions**
Say it back in your own words. Ask about the size of the input, duplicates, negative numbers, an empty input, and whether the input may be changed.

**2. Work a small example by hand**
Write one normal example and one edge case. Do it step by step as a person would, and notice what you did each time.

**3. Say the brute force first**
Describe the simplest correct way, even if it is slow, and state its cost. This shows you understand the problem and gives you a baseline.

**4. Find the bottleneck, then improve**
Ask what work is repeated. Typical fixes: a hash map for fast lookup, sorting, two pointers, a sliding window, a stack, a heap, recursion with memory (dynamic programming).

**5. State the complexity**
Say the time and the extra space in Big O, for the best idea you have.

**6. Write the code**
Use clear names, handle the edge cases you listed, and keep functions small.

**7. Test with your examples**
Trace the code on your small example and on the edge cases, and fix what you find.

**Big O in one line each**
| Cost | Name | Example |
|---|---|---|
| O(1) | constant | read an array item by index |
| O(log n) | logarithmic | binary search |
| O(n) | linear | one loop over the input |
| O(n log n) | linearithmic | a good sort |
| O(n²) | quadratic | two nested loops over the input |
| O(2ⁿ) | exponential | trying every subset |
`),
          },
        ],
      },
      {
        slug: "problems",
        name: "Problems",
        kind: "QUESTION",
        description: "Coding problems with the idea, the solution and its complexity.",
        entries: [
          // The first Arrays problem has a long write-up; the others live in dsa-problems.ts.
          {
            ...q(
              "second-largest-number-in-an-array",
              "Find the second largest number in an array",
              "One pass with two variables (largest and second) finds it in O(n) time and O(1) space; equal values count once, and the answer is null when there is no second value.",
              "EASY",
              ["Arrays", "Single pass", "Sorting", "Interview coding"],
              `
Sorting and taking the second item looks right but is wrong when the largest value repeats, and it costs more than needed. Track the two biggest distinct values in one loop.

**The problem**
Given an array of numbers, return the second largest number. Equal values count once, so it is the second largest **distinct** value. Return §null§ when there is no second largest.

| Input | Output | Why |
|---|---|---|
| §[3, 1, 4, 1, 5]§ | §4§ | 5 is the largest, 4 is next |
| §[5, 5, 3]§ | §3§ | the two 5s are one value |
| §[7, 7]§ | §null§ | only one distinct value |
| §[1]§ and §[]§ | §null§ | not enough values |
| §[-5, -1, -3]§ | §-3§ | works with negatives |

**Questions to ask first**
- Do equal values count once or twice? (We say once.)
- What should an empty array, one item, or all-equal items return? (§null§.)
- May the input be changed? (No, so do not sort it in place.)
- Can it contain §NaN§ or non-numbers? (Assume plain numbers.)

**Approaches**
| Approach | Idea | Time | Extra space |
|---|---|---|---|
| Sort and take index 1 | sort descending, read the second item | O(n log n) | O(1) or O(n) |
| Remove duplicates, then sort | §new Set§, sort, take the second largest | O(n log n) | O(n) |
| Two passes | find the maximum, then the maximum of the numbers smaller than it | O(n) | O(1) |
| **One pass** | keep §largest§ and §second§ while looping | **O(n)** | **O(1)** |

Plain "sort and take the second" returns §5§ for §[5, 5, 3]§, because the second item is the other 5. That is the usual wrong answer.

**The solution (one pass)**
§§§js
function secondLargest(numbers) {
  let largest = -Infinity;
  let second = -Infinity;

  for (const n of numbers) {
    if (n > largest) {
      second = largest; // the old largest moves down
      largest = n;
    } else if (n < largest && n > second) {
      second = n;       // between the two: the new second
    }
  }

  return second === -Infinity ? null : second;
}
§§§

**The three cases inside the loop**
1. **Bigger than the largest:** the old largest becomes the second, and the number becomes the largest.
2. **Smaller than the largest but bigger than the second:** it becomes the second.
3. **Anything else:** smaller than or equal to the second, or **equal to the largest**, so ignore it.

**Walk through §[3, 1, 4, 1, 5]§**
| n | What happens | largest | second |
|---|---|---|---|
| start | | -Infinity | -Infinity |
| 3 | bigger than largest: second = old largest, largest = 3 | 3 | -Infinity |
| 1 | smaller than 3 and bigger than second: second = 1 | 3 | 1 |
| 4 | bigger than largest: second = 3, largest = 4 | 4 | 3 |
| 1 | smaller than 4 but not bigger than 3: ignore | 4 | 3 |
| 5 | bigger than largest: second = 4, largest = 5 | 5 | 4 |

The answer is §4§.

**Why the check is §n < largest§ and not only §n > second§**
With §[5, 5, 3]§, the second §5§ is bigger than §second§ (still §-Infinity§), so a check of only §n > second§ would make §second = 5§ and return §5§. The §n < largest§ part keeps a repeat of the largest from becoming the second.

**Edge cases to test**
Empty array, one item, all items equal, two items in either order, negatives, zeros, the largest value repeated, a sorted and a reverse-sorted input, and that the input array is not changed.

**Complexity**
Time is O(n): each item is looked at once. Extra space is O(1): two variables.

**Common mistakes**
- Sorting the input in place, which changes the caller's array.
- Returning the second item after sorting, which fails when the largest value repeats.
- Starting §largest§ and §second§ at §0§, which breaks arrays of negative numbers. Start at §-Infinity§.
- Forgetting the empty and one-item cases.

[Run it in the playground](/playground?preset=dsa-second-largest)
`,
              SECOND_LARGEST_FOLLOW_UPS,
            ),
            meta: { group: "Arrays", followUps: SECOND_LARGEST_FOLLOW_UPS },
          },
          ...dsaProblems,
        ],
      },
    ],
  },
];

import { md, type CategoryDef } from "./types.js";

/**
 * DSA (data structures and algorithms).
 *
 * To add a problem, append an entry to the "problems" section below (copy the shape of an existing entry: a slug, a title,
 * a one-line summary, a difficulty, tags and a markdown body), then run the demo seed. Each problem can also have a runnable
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
        entries: [],
      },
    ],
  },
];

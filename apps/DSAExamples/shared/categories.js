// The categories and difficulties. The `id` is the folder name: a problem lives in <category id>/<difficulty id>/<problem slug>/.
// To add a category, add it here (and nothing else): the home page and `yarn new` read this list.

export const CATEGORIES = [
  { id: "problem-solving", name: "Problem solving", blurb: "Math, patterns, simulation and general logic" },
  { id: "javascript", name: "JavaScript", blurb: "Closures, timers, promises and other language features" },
  { id: "arrays", name: "Arrays", blurb: "Loops, prefix sums, in-place changes" },
  { id: "strings", name: "Strings", blurb: "Characters, words, palindromes, anagrams" },
  { id: "hashing", name: "Hashing", blurb: "Maps and sets for fast lookup and counting" },
  { id: "two-pointers", name: "Two pointers and sliding window", blurb: "Two indexes moving through the input" },
  { id: "linked-list", name: "Linked list", blurb: "Nodes, pointers, reversing, cycles" },
  { id: "stacks", name: "Stacks", blurb: "Last in, first out" },
  { id: "queues", name: "Queues", blurb: "First in, first out, deques" },
  { id: "recursion", name: "Recursion and backtracking", blurb: "Smaller copies of the same problem, trying choices" },
  { id: "sorting-searching", name: "Sorting and searching", blurb: "Sorting, binary search" },
  { id: "trees", name: "Trees", blurb: "Binary trees, BST, traversals" },
  { id: "heaps", name: "Heaps", blurb: "Priority queues, top K" },
  { id: "graphs", name: "Graphs", blurb: "BFS, DFS, shortest paths" },
  { id: "dynamic-programming", name: "Dynamic programming", blurb: "Overlapping subproblems, memoisation" },
];

export const DIFFICULTIES = [
  { id: "easy", name: "Easy" },
  { id: "medium", name: "Medium" },
  { id: "hard", name: "Hard" },
];

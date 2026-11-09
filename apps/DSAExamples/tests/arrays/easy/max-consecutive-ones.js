// The test cases for "Max consecutive ones". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case: args = [nums], expected = the length of the longest run of 1s.

const long = (length, at) => Array.from({ length }, (_, i) => at(i));

export const tests = [
  // the examples from the description
  { args: [[1, 1, 0, 1, 1, 1]], expected: 3 },
  { args: [[1, 0, 1, 1, 0, 1]], expected: 2 },

  // one or two items
  { name: "one item, 1", args: [[1]], expected: 1 },
  { name: "one item, 0", args: [[0]], expected: 0 },
  { name: "two ones", args: [[1, 1]], expected: 2 },
  { name: "two zeros", args: [[0, 0]], expected: 0 },
  { name: "one then zero", args: [[1, 0]], expected: 1 },
  { name: "zero then one", args: [[0, 1]], expected: 1 },

  // no ones, only ones
  { name: "all zeros", args: [[0, 0, 0, 0, 0]], expected: 0 },
  { name: "all ones", args: [[1, 1, 1, 1, 1]], expected: 5 },

  // where the longest run is
  { name: "the longest run is at the start", args: [[1, 1, 1, 0, 1, 0, 1]], expected: 3 },
  { name: "the longest run is at the end (it must be counted after the loop)", args: [[1, 0, 1, 1, 1, 1]], expected: 4 },
  { name: "the longest run is in the middle", args: [[1, 0, 1, 1, 1, 0, 1, 1]], expected: 3 },
  { name: "the array ends with a run that is not the longest", args: [[1, 1, 1, 0, 1, 1]], expected: 3 },
  { name: "the longest run is first, then zeros", args: [[1, 1, 1, 1, 0, 0, 0]], expected: 4 },
  { name: "zeros first, then the longest run", args: [[0, 0, 0, 1, 1, 1, 1]], expected: 4 },

  // many runs
  { name: "ones and zeros alternate", args: [[1, 0, 1, 0, 1, 0, 1]], expected: 1 },
  { name: "runs of growing length", args: [[1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1]], expected: 4 },
  { name: "runs of shrinking length", args: [[1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1]], expected: 4 },
  { name: "two runs of the same length", args: [[1, 1, 0, 1, 1]], expected: 2 },
  { name: "a single zero in the middle of ones", args: [[1, 1, 1, 0, 1, 1, 1]], expected: 3 },
  { name: "zeros between single ones", args: [[0, 1, 0, 0, 1, 0, 0, 0, 1, 0]], expected: 1 },
  { name: "a single one among many zeros", args: [[0, 0, 0, 1, 0, 0, 0]], expected: 1 },
  { name: "a single zero among many ones", args: [[1, 1, 1, 1, 0, 1, 1, 1, 1, 1]], expected: 5 },
  { name: "starts and ends with zero", args: [[0, 1, 1, 0]], expected: 2 },

  // long arrays
  { name: "100000 ones", args: [Array(100000).fill(1)], expected: 100000 },
  { name: "100000 zeros", args: [Array(100000).fill(0)], expected: 0 },
  { name: "100000 items, alternating", args: [long(100000, (i) => i % 2)], expected: 1 },
  { name: "100000 items, one zero in the middle", args: [long(100000, (i) => (i === 50000 ? 0 : 1))], expected: 50000 },
  { name: "100000 items, one zero near the start", args: [long(100000, (i) => (i === 10 ? 0 : 1))], expected: 99989 },
  { name: "100000 items, one zero at the end", args: [long(100000, (i) => (i === 99999 ? 0 : 1))], expected: 99999 },
  { name: "100000 items, a run of 1000 ones in zeros", args: [long(100000, (i) => (i >= 40000 && i < 41000 ? 1 : 0))], expected: 1000 },
  { name: "100000 items, groups of three ones and one zero", args: [long(100000, (i) => (i % 4 === 3 ? 0 : 1))], expected: 3 },
];

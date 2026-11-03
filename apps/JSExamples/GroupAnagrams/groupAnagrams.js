// GROUP ANAGRAMS
//
// Two words are anagrams when they use exactly the same letters, the same number of times.
//
// groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
//   -> [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]
//
// Rules:
//   - Return an array of groups. Each group is an array of the words that are anagrams of each other.
//   - Groups appear in the order their first word appears in the input. Inside a group, words keep the input order.
//   - The words are lowercase letters (an empty string is allowed).
//   - Do not change the input array.
//
// Think first (see the questions in the chat):
//   - What property of a word is the same for every anagram of it?
//   - How can you turn that property into a label (a "signature") you can compare quickly?
//   - Where do you collect the words, so that words with the same label land together?
//   - How do you turn that collection into the final array of arrays?
//
// Write your code in the function below. The checks underneath turn to PASS when it is right.














const signature = (word) => {
  return word.split('').sort().join('');
}



const groupAnagrams = (words) => {
  const result  = new Map();
  words.forEach(word => {
    const key = signature(word);
    if(result.get(key)) {
      result.get(key).push(word)
    } else {
      result.set(key, [word]);
    }
    console.log(key);
  });
  return Array.from(result.values());
};

let result = groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]);

console.log("Result: ",result);

















// ---- checks (nothing to change below) ----
// "exact" checks need the exact order from the rules. The others ignore the order of the groups and of the words.
const cases = [
  {
    name: "the task example (exact order)",
    input: ["eat", "tea", "tan", "ate", "nat", "bat"],
    expected: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]],
    exact: true,
  },
  { name: "empty list", input: [], expected: [] },
  { name: "one word", input: ["abc"], expected: [["abc"]] },
  { name: "no anagrams at all", input: ["a", "b", "c"], expected: [["a"], ["b"], ["c"]] },
  { name: "all anagrams of each other", input: ["abc", "bca", "cab"], expected: [["abc", "bca", "cab"]] },
  { name: "the same word twice", input: ["a", "a"], expected: [["a", "a"]] },
  { name: "empty strings", input: ["", ""], expected: [["", ""]] },
  { name: "different lengths", input: ["ab", "abc", "ba"], expected: [["ab", "ba"], ["abc"]] },
  {
    name: "repeated letters count (aab is not abb)",
    input: ["aab", "aba", "abb"],
    expected: [["aab", "aba"], ["abb"]],
  },
  {
    name: "a letter can be missing and another doubled (abbc is not aabc)",
    input: ["abbc", "aabc", "cbba"],
    expected: [["abbc", "cbba"], ["aabc"]],
  },
];

const normalise = (groups) => groups.map((group) => [...group].sort()).sort((a, b) => (a.join() < b.join() ? -1 : a.join() > b.join() ? 1 : 0));
const isGroups = (value) => Array.isArray(value) && value.every(Array.isArray);

const lines = cases.map(({ name, input, expected, exact }) => {
  const before = JSON.stringify(input);
  let actual;
  try {
    actual = groupAnagrams(input);
  } catch (error) {
    actual = `threw: ${error.message}`;
  }
  const comparable = (value) => (exact ? JSON.stringify(value) : isGroups(value) ? JSON.stringify(normalise(value)) : String(value));
  const sameResult = isGroups(actual) && comparable(actual) === comparable(expected);
  const inputUntouched = JSON.stringify(input) === before;
  const pass = sameResult && inputUntouched;
  const shown = actual === undefined ? "undefined (nothing returned)" : typeof actual === "string" ? actual : JSON.stringify(actual);
  const why = !inputUntouched ? "\n      your function changed the input array" : "";
  return `${pass ? "PASS" : "FAIL"}  ${name}${pass ? "" : `\n      input    ${before}\n      expected ${JSON.stringify(expected)}\n      got      ${shown}${why}`}`;
});

document.getElementById("result").textContent = lines.join("\n");

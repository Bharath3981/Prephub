// CAPITALISE the first letter of every word (split, map, join)
//
// capitalise("hello big world") -> "Hello Big World"
// Only the first letter changes: the rest of each word stays as it is ("hELLO" -> "HELLO").
// Spaces are kept as they are, so an empty word (from a double space) must not break it.

export function capitalise(sentence) {
  // TODO: write it yourself (split, map, join)
  const words = sentence.split(" ");
  const capitaliseWords = words.map((word) => {
    if(word.length > 0) {
      word = word[0].toUpperCase() + word.slice(1);
    }
    return word;
  });
  return capitaliseWords.join(" ");
}

// ---- checks (nothing to change below) ----
const cases = [
  ["hello big world", "Hello Big World"],
  ["hELLO wORLD", "HELLO WORLD"],
  ["  two  spaces ", "  Two  Spaces "],
  ["", ""],
  ["a", "A"],
];
const lines = cases.map(([input, expected]) => {
  let actual;
  try {
    actual = capitalise(input);
  } catch (error) {
    actual = `threw: ${error.message}`;
  }
  return `${actual === expected ? "PASS" : "FAIL"}  ${JSON.stringify(input)} -> expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`;
});
document.getElementById("result").textContent = lines.join("\n");

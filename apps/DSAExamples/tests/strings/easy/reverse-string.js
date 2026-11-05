// The test cases for "Reverse string". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js.
//
// solve(s) reverses the array of characters in place and returns nothing. A case passes when the array, read AFTER the call, is the
// original array in reverse order. The returned value is not looked at, but returning a new reversed array without changing s fails.

export const mutates = true; // solve is meant to change its array, so the panel does not complain about that

const shortText = (chars) => (chars.length > 20 ? `${JSON.stringify(chars.slice(0, 10))} ... ${JSON.stringify(chars.slice(-5))} (${chars.length} items)` : JSON.stringify(chars));

/** One case: the array `chars` is reversed by solve(chars). */
const reverseCase = (name, chars) => {
  const reversed = [...chars].reverse();
  return {
    name,
    args: [chars],
    expected: reversed,
    expectedLabel: shortText(reversed),
    compare: (_returned, expected, args) => args[0].length === expected.length && expected.every((c, i) => args[0][i] === c),
    display: (_returned, args) => shortText(args[0]),
  };
};

const chars = (text) => text.split("");
const long = (length, at) => Array.from({ length }, (_, i) => String.fromCharCode(33 + at(i) % 94));

export const tests = [
  // the examples from the description
  reverseCase("hello", chars("hello")),
  reverseCase("Hannah", chars("Hannah")),

  // very short
  reverseCase("one character", ["a"]),
  reverseCase("two characters", ["a", "b"]),
  reverseCase("two equal characters", ["z", "z"]),
  reverseCase("three characters (odd length, a middle one)", chars("abc")),
  reverseCase("four characters (even length)", chars("abcd")),

  // odd and even lengths, palindromes
  reverseCase("odd length", chars("abcde")),
  reverseCase("even length", chars("abcdef")),
  reverseCase("a palindrome", chars("racecar")),
  reverseCase("an even palindrome", chars("abba")),
  reverseCase("all characters equal", chars("aaaaaaa")),

  // different kinds of characters
  reverseCase("upper and lower case", chars("AbCdEf")),
  reverseCase("digits", chars("0123456789")),
  reverseCase("spaces inside", chars("a b  c")),
  reverseCase("a single space", [" "]),
  reverseCase("spaces at both ends", chars("  ab  ")),
  reverseCase("punctuation", chars("Hello, World!")),
  reverseCase("quotes and a backslash", ["'", '"', "\\", "`"]),
  reverseCase("brackets and symbols", chars("[]{}()<>@#$%^&*")),
  reverseCase("a sentence", chars("A man, a plan, a canal: Panama")),
  reverseCase("the first and last printable ASCII characters", ["!", "~"]),
  reverseCase("the characters 0 and the letter O", chars("0O0O")),

  // long arrays
  reverseCase("100 characters", long(100, (i) => i * 7)),
  reverseCase("1000 characters, all different at the ends", long(1000, (i) => i * 13 + 5)),
  reverseCase("100000 characters (the maximum)", long(100000, (i) => i * 31 + 7)),
  reverseCase("100000 equal characters", Array(100000).fill("x")),
  reverseCase("99999 characters (odd, the maximum minus one)", long(99999, (i) => i * 17 + 3)),
];

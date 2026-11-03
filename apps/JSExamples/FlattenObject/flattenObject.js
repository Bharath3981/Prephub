// FLATTEN a nested object into one level, joining the keys with "_"
//
// flattenObject({ a: { b: { c: 42, d: "foo" }, d: "bar" }, e: "baz" })
//   -> { a_b_c: 42, a_b_d: "foo", a_d: "bar", e: "baz" }
//
// (The original task showed "a_b_d" twice. The second one is a typo: its path is a -> d, so the key is "a_d".)
//
// Rules:
//   - A plain nested object is walked into, and its key is added to the path.
//   - Everything else is a leaf and stays as it is: numbers, strings, booleans, null, arrays.
//   - The path is the keys joined with "_".
//   - An empty object gives an empty object.
//
// Think first (see the questions in the chat):
//   - What is a leaf, and what is "go deeper"?
//   - What is the same at every level?
//   - What does the next level need to know to build its keys?
//
// Write your code in the function below. The checks underneath turn to PASS when it is right.

















const flattenObject = (obj, prefix = "") => {
  const result = {};
  for(const key in obj) {
    const constructedKey = prefix? prefix+'_'+key:key;
    const childObj = obj[key];
    if(typeof childObj === 'object' && childObj != null && !Array.isArray(childObj)) {
      const second = flattenObject(childObj, constructedKey);
      Object.assign(result, second);
      console.log('Sec: ', second);
    } else  {
      result[constructedKey] = childObj;
    }
  }
  return result;
};




let result1 = flattenObject({'f': 45,"a":{"b":{"c":42,"d":"foo"},"d":"bar"},"e":"baz"});
console.log(result1);














// ---- checks (nothing to change below) ----
const cases = [
  {
    name: "the task example",
    input: { a: { b: { c: 42, d: "foo" }, d: "bar" }, e: "baz" },
    expected: { a_b_c: 42, a_b_d: "foo", a_d: "bar", e: "baz" },
  },
  {
    name: "already flat",
    input: { x: 1, y: 2 },
    expected: { x: 1, y: 2 },
  },
  {
    name: "one level inside",
    input: { x: 1, y: { z: 2 } },
    expected: { x: 1, y_z: 2 },
  },
  {
    name: "three levels",
    input: { p: { q: { r: 3 } } },
    expected: { p_q_r: 3 },
  },
  {
    name: "empty object",
    input: {},
    expected: {},
  },
  {
    name: "null is a leaf",
    input: { a: null, b: { c: null } },
    expected: { a: null, b_c: null },
  },
  {
    name: "arrays are leaves, not walked into",
    input: { a: [1, 2], b: { c: [3] } },
    expected: { a: [1, 2], b_c: [3] },
  },
  {
    name: "false and 0 are leaves too",
    input: { a: false, b: { c: 0 } },
    expected: { a: false, b_c: 0 },
  },
];

// Compares two flat objects without caring about key order.
const asText = (value) => {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return JSON.stringify(value) ?? String(value);
  const entries = Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return JSON.stringify(entries);
};

const lines = cases.map(({ name, input, expected }) => {
  let actual;
  try {
    // a copy, so a function that changes its input cannot hide a bug from the next check
    actual = flattenObject(structuredClone(input));
  } catch (error) {
    actual = `threw: ${error.message}`;
  }
  const pass = asText(actual) === asText(expected);
  const shown = actual === undefined ? "undefined (nothing returned)" : typeof actual === "string" ? actual : JSON.stringify(actual);
  return `${pass ? "PASS" : "FAIL"}  ${name}${pass ? "" : `\n      input    ${JSON.stringify(input)}\n      expected ${JSON.stringify(expected)}\n      got      ${shown}`}`;
});

document.getElementById("result").textContent = lines.join("\n");

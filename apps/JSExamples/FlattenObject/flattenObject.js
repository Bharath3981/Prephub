// FLATTEN a nested object into one level, joining the keys with "_"
//
// flattenObject({ a: { b: { c: 42, d: "foo" }, d: "bar" }, e: "baz" })
//   -> { a_b_c: 42, a_b_d: "foo", a_d: "bar", e: "baz" }
//
// Plain nested objects are walked into. Everything else is a leaf and stays as it is:
// numbers, strings, null, arrays.
















const flattenObject = (obj, prefix = "") => {
  console.log(Object.entries(obj));
  return Object.entries(obj).reduce((result, [key, value]) => {
    const path = prefix ? `${prefix}_${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, path)); // go deeper
    } else {
      result[path] = value; // leaf: store it
    }
    return result;
  }, {});
}

// { a_b_c: 42, a_b_d: 'foo', a_d: 'bar', e: 'baz' }
// ---- checks (nothing to change below) ----
// const cases = [
//   [{ a: { b: { c: 42, d: "foo" }, d: "bar" }, e: "baz" }, { a_b_c: 42, a_b_d: "foo", a_d: "bar", e: "baz" }],
//   [{ x: 1, y: 2 }, { x: 1, y: 2 }],
//   [{}, {}],
//   [{ a: null, b: { c: null } }, { a: null, b_c: null }],
//   [{ a: [1, 2], b: { c: [3] } }, { a: [1, 2], b_c: [3] }],
// ];
// const lines = cases.map(([input, expected]) => {
//   let actual;
//   try {
//     actual = flattenObject(input);
//   } catch (error) {
//     actual = `threw: ${error.message}`;
//   }
//   const same = JSON.stringify(actual) === JSON.stringify(expected);
//   return `${same ? "PASS" : "FAIL"}  ${JSON.stringify(input)} -> expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`;
// });
// document.getElementById("result").textContent = lines.join("\n");
let result = flattenObject({ a: { b: { c: 42, d: "foo" }, d: "bar" }, e: "baz" });
console.log(result); // { a_b_c: 42, a_b_d: 'foo', a_d: 'bar', e: 'baz' }

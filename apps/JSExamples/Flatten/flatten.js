// FLATTEN a nested array WITHOUT Array.prototype.flat()
//
// flatten([1, [2, [3, [4]]]], 1)        -> [1, 2, [3, [4]]]
// flatten([1, [2, [3, [4]]]], 2)        -> [1, 2, 3, [4]]
// flatten([1, [2, [3, [4]]]], Infinity) -> [1, 2, 3, 4]
// depth defaults to 1 (like flat()), depth 0 returns a copy with nothing opened. The input must not be changed.
// let result = [];
// export function flatten(arr, depth = 1) {
//   console.log('Arr: ', arr);
//   arr.map( (item) => {
//     if(Array.isArray(item) && depth > 0) {
//       flatten(item, depth - 1);
//     } else {
//       result.push(item);
//     }
//     console.log('Item: ', Array.isArray(item));
//   });
//   return result;
// }

export function flatten(arr, depth = 1) {
  var result = [];
  arr.forEach(item => {
    if(Array.isArray(item) && depth > 0) {
      const innerResult = flatten(item, depth - 1);
      console.log('Inner result: ', innerResult);
      result.push(...innerResult);
    } else {
      result.push(item);
    }
  });
  return result;
}

// export function flatten(arr, depth = 1) {
//   return arr.reduce((acc, item) => {
//     if(Array.isArray(item) && depth > 0) {
//       let res = flatten(item, depth - 1);
//       acc.push(...res);
//     } else  {
//       acc.push(item);
//     }
//     return acc;
//   }, []);
  
// };

let resultArray = flatten([1, [2, [3, [4]]]], 4);
console.log('Result: ', resultArray);

// ---- checks (nothing to change below) ----
// const input = [1, [2, [3, [4]], 5], [], [[6]]];
// const lines = [0, 1, 2, Infinity].map((depth) => {
//   const expected = JSON.stringify(input.flat(depth));
//   const actual = JSON.stringify(flatten(input, depth));
//   return `${actual === expected ? "PASS" : "FAIL"}  depth ${depth}: expected ${expected}, got ${actual}`;
// });
// document.getElementById("result").textContent = lines.join("\n");

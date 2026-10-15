// The problem: how does sum know that the chain has ended?
// JavaScript cannot know, so the caller must signal it. Two common ways:

// Way 1: an empty call () ends the chain and returns the total.
function sum(total) {
  return function next(value) {
    if (value === undefined) {
      return total; // the empty call: give the answer
    }
    return sum(total + value); // another number: keep going with the new total
  };
}

console.log(sum(1)(2)(3)(4)()); // 10
console.log(sum(1)(2)(3)(4)(5)(6)(7)(8)(9)(10)()); // 55
console.log(sum(5)()); // 5

// Each step returns a NEW function, so partial results can be reused safely.
const startAtTen = sum(10);
console.log(startAtTen(1)()); // 11
console.log(startAtTen(2)(3)()); // 15

// Way 2: no empty call. The returned function turns into a number when JavaScript needs a number.
function sumAuto(total) {
  function next(value) {
    return sumAuto(total + value);
  }
  next.valueOf = function valueOf() {
    return total; // used for +x, x + 1, x == 6, Number(x)
  };
  next.toString = function toString() {
    return String(total); // used for template strings and String(x)
  };
  return next;
}

console.log(+sumAuto(1)(2)(3)(4)); // 10
console.log(sumAuto(1)(2)(3) + 0); // 6
console.log(Number(sumAuto(1)(2))); // 3
console.log(`total is ${sumAuto(10)(20)}`); // total is 30
console.log(sumAuto(1)(2)(3) == 6); // true
console.log(typeof sumAuto(1)(2)); // function: it only LOOKS like a number when coerced

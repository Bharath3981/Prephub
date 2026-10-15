// let sum = function(a) {
//   return function (b) {
//     if (b) {
//       return sum(a + b);
//     }
//     return a;
//   };
// };

// console.log(sum(5)(10)(15)()); // 15

let sum = function(a) {
  function next(b) {
    if (b) {
      return sum(a + b);
    }
    return a;
  };
  next.valueOf = function valueOf() {
    return a;                         // used when JavaScript needs a number
  };
  next.toString = function toString() {
    return String(a);                 // used when JavaScript needs text
  };
  return next;
};


console.log(sum(5)(10)(15)); // 15
// let multiply = function (...args) {
//   console.log(args[0] * args[1]);
// };
// let multiplyByTwo = multiply.bind(this);
// multiplyByTwo(5, 6);






let multiply = function (a) {
  return function (b) {
    console.log(a * b);
  };
};
let multiplyByTwo = multiply(2);
multiplyByTwo(5);
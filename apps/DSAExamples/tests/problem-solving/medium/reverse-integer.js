// The test cases for "Reverse an integer". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js. Each case is { args, expected }: args is the list of arguments passed to solve(number).
//
// The rules the cases check:
//   - the digits are reversed and a negative number keeps its minus sign
//   - zeros at the end of the input disappear (120 gives 21), zeros inside stay (1002 gives 2001)
//   - when the reversed number is outside the signed 32-bit range -2147483648 .. 2147483647, the answer is 0
//   - zero gives 0, and -0 gives 0 (the answer must not be -0)
// The input is always a whole number inside the 32-bit range.

export const tests = [
  // the examples from the description
  { name: "123", args: [123], expected: 321 },
  { name: "-123  the sign stays", args: [-123], expected: -321 },
  { name: "120  the zero at the end disappears", args: [120], expected: 21 },
  { name: "1534236469  reversed it does not fit in 32 bits", args: [1534236469], expected: 0 },

  // zero
  { name: "0", args: [0], expected: 0 },
  { name: "-0  must come back as 0, not -0", args: [-0], expected: 0 },

  // one digit: unchanged
  { name: "1", args: [1], expected: 1 },
  { name: "9", args: [9], expected: 9 },
  { name: "-5", args: [-5], expected: -5 },

  // two digits
  { name: "12", args: [12], expected: 21 },
  { name: "98", args: [98], expected: 89 },
  { name: "-12", args: [-12], expected: -21 },

  // zeros at the end disappear
  { name: "10", args: [10], expected: 1 },
  { name: "100", args: [100], expected: 1 },
  { name: "1200", args: [1200], expected: 21 },
  { name: "-10", args: [-10], expected: -1 },
  { name: "-120", args: [-120], expected: -21 },
  { name: "-1200", args: [-1200], expected: -21 },
  { name: "1000000000  one and nine zeros", args: [1000000000], expected: 1 },
  { name: "1234567890  ten digits, a zero at the end", args: [1234567890], expected: 987654321 },

  // zeros inside stay
  { name: "1002", args: [1002], expected: 2001 },
  { name: "10203", args: [10203], expected: 30201 },
  { name: "-1002", args: [-1002], expected: -2001 },
  { name: "1000021  zeros then a mix", args: [1000021], expected: 1200001 },

  // palindromes read the same
  { name: "121", args: [121], expected: 121 },
  { name: "1221", args: [1221], expected: 1221 },
  { name: "-121", args: [-121], expected: -121 },

  // ordinary numbers
  { name: "12345", args: [12345], expected: 54321 },
  { name: "987654321", args: [987654321], expected: 123456789 },
  { name: "-987654321", args: [-987654321], expected: -123456789 },

  // ten digits that still fit after reversing
  { name: "1000000002  reversed 2000000001 fits", args: [1000000002], expected: 2000000001 },
  { name: "1463847412  reversed 2147483641 fits", args: [1463847412], expected: 2147483641 },
  { name: "2147483412  reversed 2143847412 fits", args: [2147483412], expected: 2143847412 },
  { name: "-2147483412  reversed -2143847412 fits", args: [-2147483412], expected: -2143847412 },

  // ten digits that overflow 32 bits after reversing: the answer is 0
  { name: "1000000003  reversed 3000000001 is too big", args: [1000000003], expected: 0 },
  { name: "1563847412  reversed 2147483651 is just over the maximum", args: [1563847412], expected: 0 },
  { name: "-1563847412  reversed -2147483651 is just under the minimum", args: [-1563847412], expected: 0 },
  { name: "1999999999  reversed 9999999991 is too big", args: [1999999999], expected: 0 },
  { name: "-1999999999  reversed -9999999991 is too small", args: [-1999999999], expected: 0 },

  // the limits of the 32-bit range
  { name: "2147483647  the largest 32-bit integer", args: [2147483647], expected: 0 },
  { name: "-2147483648  the smallest 32-bit integer", args: [-2147483648], expected: 0 },
  { name: "-2147483647", args: [-2147483647], expected: 0 },
];

// Best time to buy and sell stock
//
// Write your solution here. This file has no imports and nothing exported, so it runs on the page (press F12 for the console),
// with `node main.js`, and you can paste it into the PrepHub playground.

// true:  the page runs all the test cases (tests/ folder) and shows PASS or FAIL. Your own examples below are skipped.
// false: the tests do not run (the page shows FAIL for them) and your own examples below run.
const RUN_TESTS = false;

function solve(prices) {
  // your code
  let leastPrice = prices[0];
  let maxProfitDay = 0;
  for(let i=1; i<prices.length; i++) {
    if(leastPrice > prices[i]) {
      leastPrice = prices[i];
    } else if(maxProfitDay < prices[i] ) {
      maxProfitDay = prices[i] - leastPrice;
    }
  }
  return maxProfitDay;
}

// ---- my own quick examples (they run when RUN_TESTS is false) ----
if (!RUN_TESTS) {
  console.log(solve([3,2,9,5,1,6])); // 5
  console.log(solve([7, 6, 4, 3, 1])); // 0
}

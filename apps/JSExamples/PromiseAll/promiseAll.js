// PROMISE.ALL, written by hand
//
// myPromiseAll(iterable) must behave like Promise.all(iterable):
//
//   1. It returns a promise.
//   2. It resolves with an ARRAY of the results, in the same order as the input (not the order they finish).
//   3. All inputs run at the same time (concurrently), not one after another.
//   4. The first input to reject rejects the whole thing immediately, with that same reason.
//   5. An empty input resolves right away with [].
//   6. Inputs may be plain values (42, "a") as well as promises.
//   7. Any iterable is accepted (an array, a Set, ...).
//
// Hints, in the order you will need them:
//   - Which built-in gives you a promise whose resolve and reject YOU call?
//   - How do you start every input and still know which result belongs to which input?
//   - How do you know the LAST one has finished? (careful: results.length is not the answer)
//   - What turns a plain value into something you can call .then on?
//
// Write your code between the lines. Do not use the built-in Promise.all, allSettled or any.






const delay = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const fail = (ms, message) => new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms));





const myPromiseAll = (iterable) => {
  return new Promise((resolve, reject) => {
    const items = Array.from(iterable);
    let pendingCount = items.length;
    if (pendingCount === 0) {
      resolve([]);
      return;
    }
    const results = [];
    items.forEach((item, index) => {
      Promise.resolve(item).then( function (value) {
        results[index] = value;
        pendingCount--;
        if (pendingCount === 0) {
          resolve(results);
        }
      }).catch(function (error) {
        reject(error);
      });
    });
  });
};




// const myPromiseAll = (iterable) => {
//   return new Promise((resolve, reject) => {
//     const items = Array.from(iterable);
//     const results = [];
//     let pendingCount = items.length ;
//     if(pendingCount === 0) {
//       resolve(results);
//       return;
//     }
//     items.forEach((item, index) => {
//       Promise.resolve(item).then(function (value) {
//         results[index] = value;
//         pendingCount--;
//         if (pendingCount === 0) {
//           resolve(results);
//         }
//       }).catch(function (error) {
//         reject(error);
//       });
//     });
    
//   });
// };


myPromiseAll([delay(300, "A"), delay(100, "B"), "C"]).then((results) => {
  console.log("results", results);
});






















// ---- checks (nothing to change below) ----


const TIMEOUT_MS = 1500;

// Turns any outcome (value, rejection, never finishing, throwing) into a plain object we can compare.
const outcomeOf = async (build) => {
  const start = performance.now();
  let promise;
  try {
    promise = build();
  } catch (error) {
    return { status: `threw: ${error.message}`, ms: 0 };
  }
  const result = await Promise.race([
    Promise.resolve(promise).then(
      (value) => ({ status: "fulfilled", value }),
      (reason) => ({ status: "rejected", reason: reason instanceof Error ? reason.message : reason }),
    ),
    new Promise((resolve) => setTimeout(() => resolve({ status: "timeout (never settled)" }), TIMEOUT_MS)),
  ]);
  return { ...result, ms: Math.round(performance.now() - start) };
};

// Reading the inputs:
//   delay(300, "A")  = a promise that gives "A" after 0.3 seconds (slow)
//   delay(100, "B")  = a promise that gives "B" after 0.1 seconds (fast)
//   "C"              = a plain value, not a promise
//   fail(100, "error") = a promise that fails with "error" after 0.1 seconds
const cases = [
  {
    // A is slow, B is fast, C is already there. B finishes first, but the answer must follow the input order.
    name: "keeps the input order",
    build: () => myPromiseAll([delay(300, "A"), delay(100, "B"), "C"]),
    expect: { status: "fulfilled", value: ["A", "B", "C"] },
  },
  {
    name: "empty array resolves with []",
    build: () => myPromiseAll([]),
    expect: { status: "fulfilled", value: [] },
  },
  {
    name: "plain values only",
    build: () => myPromiseAll([1, 2, 3]),
    expect: { status: "fulfilled", value: [1, 2, 3] },
  },
  {
    // the second one fails after 0.1 s, so the whole thing must fail after about 0.1 s, not wait 0.5 s for the first
    name: "rejects as soon as one rejects (about 100 ms, not 500 ms)",
    build: () => myPromiseAll([delay(500, "A"), fail(100, "error")]),
    expect: { status: "rejected", reason: "error" },
    maxMs: 300,
  },
  {
    // both wait 0.3 s at the same time, so the total is about 0.3 s, not 0.6 s
    name: "runs concurrently (about 300 ms, not 600 ms)",
    build: () => myPromiseAll([delay(300, "A"), delay(300, "B")]),
    expect: { status: "fulfilled", value: ["A", "B"] },
    maxMs: 500,
  },
  {
    name: "accepts any iterable (a Set)",
    build: () => myPromiseAll(new Set([delay(100, "A"), "B"])),
    expect: { status: "fulfilled", value: ["A", "B"] },
  },
];

const run = async () => {
  const lines = [];

  let returnsPromise = false;
  try {
    returnsPromise = myPromiseAll([]) instanceof Promise;
  } catch {
    returnsPromise = false;
  }
  lines.push(`${returnsPromise ? "PASS" : "FAIL"}  returns a promise`);

  for (const { name, build, expect, maxMs } of cases) {
    const actual = await outcomeOf(build);
    const sameOutcome = JSON.stringify({ ...actual, ms: 0 }) === JSON.stringify({ ...expect, ms: 0 });
    const inTime = maxMs === undefined || actual.ms <= maxMs;
    const pass = sameOutcome && inTime;
    const detail = pass
      ? `${actual.ms} ms`
      : !sameOutcome
        ? `expected ${JSON.stringify(expect)}, got ${JSON.stringify({ ...actual, ms: undefined })}`
        : `took ${actual.ms} ms, expected at most ${maxMs} ms`;
    lines.push(`${pass ? "PASS" : "FAIL"}  ${name}  (${detail})`);
  }

  document.getElementById("result").textContent = lines.join("\n");
};

run();

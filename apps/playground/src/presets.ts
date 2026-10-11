/**
 * Starter programs. Each one prints something you can predict first.
 * They use plain `function` declarations and expressions (no arrow functions) and give every function a name, so the
 * call stack in the DevTools debugger reads clearly.
 */
export interface Preset {
  id: string;
  /** Shown as a group heading in the Example menu. */
  group: string;
  title: string;
  code: string;
}

export const PRESETS: Preset[] = [
  {
    id: "hello",
    group: "Basics",
    title: "Hello",
    code: `console.log("Hello, PrepHub!");
console.log({ name: "Asha", skills: ["JS", "React"], nested: { ok: true } });

function double(n) {
  return n * 2;
}
console.log([1, 2, 3].map(double));
`,
  },
  {
    id: "closure",
    group: "Closures",
    title: "1. Private state",
    code: `function createCart() {
  const items = [];                       // only add() and count() can reach this

  function add(item) {
    items.push(item);
  }

  function count() {
    return items.length;
  }

  return { add: add, count: count };
}

const cart = createCart();
cart.add("shoe");
cart.add("hat");
console.log("count:", cart.count());     // 2
console.log("items:", cart.items);       // undefined: it is private

const other = createCart();
console.log("other count:", other.count()); // 0: each call has its own scope
`,
  },
  {
    id: "closure-factory",
    group: "Closures",
    title: "2. Function factory",
    code: `// One recipe, many functions: each remembers its own setting.
function withPrefix(prefix) {
  return function addPrefix(message) {
    return prefix + message;
  };
}

const warn = withPrefix("[WARN] ");
const info = withPrefix("[INFO] ");

console.log(warn("disk almost full"));
console.log(info("server started"));

function multiplyBy(n) {
  return function multiply(x) {
    return x * n;
  };
}

const double = multiplyBy(2);
const triple = multiplyBy(3);
console.log(double(7), triple(7));
`,
  },
  {
    id: "closure-counter",
    group: "Closures",
    title: "3. It holds the variable, not a copy",
    code: `function makeCounter() {
  let n = 0;

  return function next() {
    n = n + 1;           // the same n is changed on every call
    return n;
  };
}

const a = makeCounter();
const b = makeCounter();

console.log(a(), a(), a());   // 1 2 3
console.log(b());             // 1: b has its own n

// A closure sees later changes, because it holds the variable itself.
let price = 10;

function showPrice() {
  return price;
}

price = 99;
console.log(showPrice());     // 99, not 10
`,
  },
  {
    id: "closure-once-memoize",
    group: "Closures",
    title: "4. once and memoize",
    code: `function once(fn) {
  let done = false;
  let result;

  return function runOnce() {
    if (!done) {
      done = true;
      result = fn.apply(this, arguments);
    }
    return result;
  };
}

const init = once(function initialise() {
  console.log("init ran");
  return 42;
});
console.log(init(), init());          // "init ran" printed once

function memoize(fn) {
  const cache = new Map();

  return function cached(x) {
    if (!cache.has(x)) {
      cache.set(x, fn(x));
    }
    return cache.get(x);
  };
}

let calls = 0;

function slowSquare(x) {
  calls = calls + 1;
  return x * x;
}

const square = memoize(slowSquare);
square(4);
square(4);
square(5);
console.log("function ran", calls, "times"); // 2
`,
  },
  {
    id: "closure-loop",
    group: "Closures",
    title: "5. The loop pitfall",
    code: `// Part 1: the value is used RIGHT NOW, inside the loop. var works fine.
function withVar() {
  var i;
  for (i = 0; i < 3; i++) {
    console.log("now:", i);
  }
}
withVar();

// Part 2: the same loop, but the value is used LATER by a function that remembers i.
function varLater() {
  var i;
  for (i = 0; i < 3; i++) {
    setTimeout(function show() {
      console.log("later:", i);
    }, 0);
  }
}
varLater();

// Predict part 2, run it, then change var to let in varLater and run again.
`,
  },
  {
    id: "closure-loop-fix",
    group: "Closures",
    title: "6. Fix it with a closure (keep var)",
    code: `// The loop still uses var, but each timer gets its OWN copy of the value.
function printLater(value) {
  // value is a new variable on every call of printLater.
  // show() remembers it: that is the closure.
  setTimeout(function show() {
    console.log("later:", value);
  }, 1000);
}

function withVarFixed() {
  for (var i = 0; i < 3; i++) {
    printLater(i);          // passes the CURRENT value of i
  }
}
withVarFixed();             // after 1 second: 0 1 2

// The older way: do it in place with an immediately invoked function.
function withIife() {
  for (var i = 0; i < 3; i++) {
    (function (copy) {
      setTimeout(function show() {
        console.log("iife:", copy);
      }, 1000);
    })(i);
  }
}
withIife();                 // after 1 second: 0 1 2
`,
  },
  {
    id: "closure-timeout-loop",
    group: "Closures",
    title: "7. The same pitfall with setTimeout",
    code: `// Predict the three lines, run it, then change var to let and run again.
for (var i = 0; i < 3; i++) {
  setTimeout(function show() {
    console.log("i is", i);
  }, 0);
}
`,
  },
  {
    id: "closure-stale",
    group: "Closures",
    title: "8. Stale closure (React-style)",
    code: `// Part 1: the bug.
// renderCounter is one "render" of a component: every call gets its own count.
function renderCounter(count) {
  function onClick() {
    setTimeout(function show() {
      console.log("stale:", count);      // remembers the count of THIS render
    }, 1000);
  }
  return { onClick: onClick };
}

const render1 = renderCounter(0);        // count is 0
render1.onClick();                       // the user clicks: show() is scheduled
const render2 = renderCounter(1);        // state changes to 1 before the timer fires
// After 1 second: stale: 0   (render1's show() never sees the new count)

// Part 2: the fix. Keep the latest value in a box (a "ref") that every render updates.
const latest = { current: 0 };

function renderCounterWithRef(count) {
  latest.current = count;                // update the box on every render
  function onClick() {
    setTimeout(function show() {
      console.log("fresh:", latest.current);   // read the box when the timer fires
    }, 1000);
  }
  return { onClick: onClick };
}

const renderA = renderCounterWithRef(0);
renderA.onClick();
const renderB = renderCounterWithRef(1);
// After 1 second: fresh: 1

// In React: setInterval(function () { console.log(count); }, 1000) inside
// useEffect(function () {...}, []) logs 0 forever. Same bug, same fixes.
`,
  },
  {
    id: "closure-memory",
    group: "Closures",
    title: "9. Memory: leak and fix",
    code: `// A closure keeps everything it references alive.
const listeners = [];

function leaky() {
  const big = new Array(1000000).fill("x");

  listeners.push(function getLength() {
    return big.length;                  // keeps the whole array in memory
  });
}

function safe() {
  const big = new Array(1000000).fill("x");
  const size = big.length;                // keep only what you need

  listeners.push(function getSize() {
    return size;                        // big can be garbage collected
  });
}

leaky();
safe();
console.log(listeners[0](), listeners[1]());   // same output, very different memory

// Clean up what you register:
const id = setInterval(function tick() {}, 1000);
clearInterval(id);

// Caches keyed by objects: a WeakMap lets the entry go with the key.
const cache = new WeakMap();
let user = { id: 1 };
cache.set(user, "profile data");
user = null;                            // the entry can now be collected
console.log("done");
`,
  },
  {
    id: "closure-debounce",
    group: "Closures",
    title: "10. Debounce (a timer in a closure)",
    code: `function debounce(fn, wait) {
  let timer;                                   // lives in the closure

  return function debounced(text) {
    clearTimeout(timer);
    timer = setTimeout(function run() {
      fn(text);
    }, wait);
  };
}

function searchFor(text) {
  console.log("searching for:", text);
}

const search = debounce(searchFor, 300);

// Five quick "keystrokes": only the last one runs.
const typed = ["j", "ja", "jav", "java", "javas"];

function keystroke(text, index) {
  setTimeout(function press() {
    search(text);
  }, index * 50);
}

typed.forEach(keystroke);
`,
  },
  {
    id: "event-loop",
    group: "Async and this",
    title: "Event loop order",
    code: `console.log("1 sync start");

setTimeout(function timeoutCallback() {
  console.log("2 timeout 0");
}, 0);

Promise.resolve().then(function promiseCallback() {
  console.log("3 promise");
});

queueMicrotask(function microtaskCallback() {
  console.log("4 microtask");
});

async function main() {
  console.log("5 async function start");
  await null;
  console.log("6 after await");
}
main();

console.log("7 sync end");
// Predict the order before you press Run.
`,
  },
  {
    id: "promises",
    group: "Async and this",
    title: "Promises and async/await",
    code: `function wait(ms, value) {
  return new Promise(function executor(resolve) {
    setTimeout(function done() {
      resolve(value);
    }, ms);
  });
}

async function main() {
  console.time("sequential");
  const a = await wait(200, "A");
  const b = await wait(200, "B");
  console.timeEnd("sequential");
  console.log(a, b);

  console.time("parallel");
  const both = await Promise.all([wait(200, "A"), wait(200, "B")]);
  console.timeEnd("parallel");
  console.log(both);

  const results = await Promise.allSettled([wait(50, "ok"), Promise.reject(new Error("boom"))]);
  console.log(results);
}

main();
`,
  },
  {
    id: "this",
    group: "Async and this",
    title: "this: lost in a callback",
    code: `"use strict"; // classes and modules are strict; so is most real code

const user = {
  name: "Asha",
  regular: function regular() {
    return this ? this.name : undefined;
  },
};

console.log(user.regular());                    // called as a method
const detached = user.regular;
console.log(detached());                        // this is lost: undefined
console.log(detached.call({ name: "Ravi" }));   // set explicitly
`,
  },
];

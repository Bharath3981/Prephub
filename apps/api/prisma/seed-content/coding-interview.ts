import { iq, interviewSection } from "./interview.js";
import { questions, type CategoryDef, type EntryDef } from "./types.js";

/** Keeps the Coding Round tag on the JavaScript coding questions that used to live in the Coding Round topic. */
const withCodingTag = (entry: EntryDef): EntryDef => ({ ...entry, tags: [...entry.tags, "Coding Round"] });

const javascriptCodingQuestions: EntryDef[] = [
        iq("1. Output-based questions", "event-loop-output-order-timeout-promise-microtask-async", "Predict the output: setTimeout, a promise chain, queueMicrotask and async/await together", "Run all synchronous code first (an async function runs synchronously until its first await), then drain the microtask queue in order, then run the timers: the answer is 1 7 9 3 6 8 5 2 4.", "MEDIUM", ["Event loop", "Microtasks", "Promises", "async await", "Output questions", "Interview coding"],
`Synchronous code runs first, so the first logs are 1, 7 and 9 (an async function runs synchronously until its first await). Then the whole microtask queue is drained in order: 3, 6, 8 and then 5 (queued only after the first .then finished). Only after that do the timers run, 2 and then 4, so the output is 1 7 9 3 6 8 5 2 4.`,
`**The code (run in Node 22)**
§§§js
console.log('1');

setTimeout(() => console.log('2'), 0);

Promise.resolve()
  .then(() => {
    console.log('3');
    setTimeout(() => console.log('4'), 0);
  })
  .then(() => console.log('5'));

queueMicrotask(() => console.log('6'));

(async () => {
  console.log('7');
  await null;
  console.log('8');
})();

console.log('9');
// 1 7 9 3 6 8 5 2 4
§§§

**The three rules that decide the order**
1. **Synchronous code first**, top to bottom. This includes the part of an async function that comes before its first §await§.
2. **Then the microtask queue, first in first out, until it is empty.** Microtasks queued while draining also run before anything else. Promise reactions (§.then§), §queueMicrotask§ and the code after an §await§ are all microtasks.
3. **Then one macrotask at a time** (timers, I/O, UI events), with microtasks drained again after each one. Timers with the same delay run in the order they were registered.

**Step by step: phase 1, the synchronous pass**
| Line | What happens | Printed | Queues after the line |
|---|---|---|---|
| §console.log('1')§ | runs now | **1** | |
| §setTimeout(..., 0)§ | callback goes to the timer (macrotask) queue | | macrotasks: [t2] |
| §Promise.resolve().then(A)§ | the promise is already resolved, so A is queued | | microtasks: [A] |
| §.then(B)§ | attached to the promise that A's §.then§ returns; **not queued yet** | | microtasks: [A] |
| §queueMicrotask(...)§ | queued | | microtasks: [A, M6] |
| async function starts | the body runs synchronously | **7** | |
| §await null§ | the function pauses; the rest of it (the §console.log('8')§ line) is queued as a microtask | | microtasks: [A, M6, R8] |
| §console.log('9')§ | runs now | **9** | |

**Phase 2: draining the microtasks**
| Run | Printed | Side effect |
|---|---|---|
| A (first .then) | **3** | registers timer t4 (macrotasks: [t2, t4]); when A finishes its promise resolves, so B is queued **at the back**: microtasks [M6, R8, B] |
| M6 (queueMicrotask) | **6** | |
| R8 (after the await) | **8** | |
| B (second .then) | **5** | |

**Phase 3: macrotasks**
| Run | Printed |
|---|---|
| t2 (registered first) | **2** |
| t4 (registered during phase 2) | **4** |

**Final output:** §1 7 9 3 6 8 5 2 4§

**The two classic traps**
- **Why 5 comes after 6 and 8:** the second §.then§ can only run after the first callback finishes, so it joins the queue behind the microtasks that were already waiting.
- **Why 2 and 4 come last:** §setTimeout(fn, 0)§ does not mean "now". It waits for all synchronous code and every microtask, even microtasks that are queued while draining.

**Variants (each one was run in Node 22)**
Returning a promise from a §.then§ callback costs extra microtask ticks, so the next §.then§ runs later:
§§§js
Promise.resolve().then(() => { console.log('A1'); return Promise.resolve('x'); }).then(() => console.log('A2'));
Promise.resolve().then(() => console.log('B1')).then(() => console.log('B2')).then(() => console.log('B3')).then(() => console.log('B4'));
// A1 B1 B2 B3 A2 B4
§§§
Awaiting an already-resolved promise or §null§ both continue after one microtask tick, in the order the awaits were reached:
§§§js
(async () => { console.log('s'); await Promise.resolve(); console.log('after await promise'); })();
(async () => { await null; console.log('after await null'); })();
Promise.resolve().then(() => console.log('then1')).then(() => console.log('then2'));
// s  after await promise  after await null  then1  then2
§§§
In Node only, §process.nextTick§ runs before the promise microtasks:
§§§js
setTimeout(() => console.log('t1'), 0);
setTimeout(() => console.log('t0'), 0);
(async () => { console.log('a'); })();
queueMicrotask(() => console.log('m'));
process.nextTick(() => console.log('tick'));
console.log('sync');
// a  sync  tick  m  t1  t0
§§§

**How to answer in an interview**
1. Write the three queues on the board: synchronous, microtasks, macrotasks.
2. Walk the code once and put every callback into the right queue, noting what the line prints (if anything).
3. Drain the microtasks in order, adding the ones that appear while draining.
4. Finish with the timers and state the result.

**Common mistakes**
- Thinking the whole async function is asynchronous. Only the code after the first §await§ is.
- Thinking the code after §await§ runs later than every promise callback. It is a microtask like a §.then§.
- Queueing the second §.then§ at the same time as the first one.
- Treating §setTimeout(..., 0)§ as immediate.
- Forgetting that microtasks queued during draining still run before any timer.

**One-line answer:** synchronous code, then all microtasks in FIFO order (including new ones), then one timer at a time: 1 7 9 3 6 8 5 2 4.`,
          ["What changes if await null becomes await on a promise that stays pending for a while?", "Where does process.nextTick run compared with promise microtasks in Node?", "Why does returning a promise from .then delay the next .then?", "Is setTimeout(fn, 0) guaranteed to run after exactly 0 ms?", "Would the browser print the same order?"], ["explain-the-event-loop", "what-is-a-promise-in-javascript", "promises-vs-async-await", "javascript-output-based-quick-fire"]),
        iq("1. Output-based questions", "javascript-output-based-quick-fire", "JavaScript output-based questions (quick-fire)", "Predict the output of short snippets on coercion, hoisting, closures, the event loop and floating point; each answer below was run.", "MEDIUM", ["Output questions", "JavaScript", "Interview coding"],
`Output-based questions test whether you know the rules behind the language: type coercion, hoisting and the temporal dead zone, closures in loops, this, the event loop and floating-point arithmetic. For each snippet I state the rule that decides the answer, not just the result; every result in this list was produced by running the code.`,
`**Coercion and types**
| Snippet | Output | Rule |
|---|---|---|
| §0.1 + 0.2 === 0.3§ | §false§ (the sum is §0.30000000000000004§) | Binary floating point; compare with a tolerance (§Math.abs(a - b) < Number.EPSILON§) or use integers or a decimal library |
| §typeof NaN§ | §"number"§ | NaN is a number-type value; check with §Number.isNaN§ |
| §typeof null§ | §"object"§ | A historical bug |
| §typeof []§ | §"object"§ | Use §Array.isArray§ |
| §[10, 9, 1].sort()§ | §[1, 10, 9]§ | Default sort compares as **strings**; use §(a, b) => a - b§ |
| §["1","2","3"].map(parseInt)§ | §[1, NaN, NaN]§ | §map§ passes the index as the radix: use §.map(Number)§ |
| §"b" + "a" + +"a" + "a"§ | §"baNaNa"§ | §+"a"§ is §NaN§ (unary plus converts) |
| §[] + []§ / §[1, 2] + [3]§ | §""§ / §"1,23"§ | Arrays become strings with §+§ |
| §"5" - 2§ / §"5" + 2§ | §3§ / §"52"§ | §-§ converts to numbers, §+§ prefers strings |
| §true + 1§ | §2§ | true becomes 1 |
| §null ?? "x"§ / §0 ?? "x"§ / §0 \\|\\| "x"§ | §"x"§ / §0§ / §"x"§ | §??§ replaces only §null§ and §undefined§; §\\|\\|§ replaces any falsy value |
| §!!"false"§ | §true§ | Any non-empty string is truthy |
| §NaN === NaN§ / §[NaN].includes(NaN)§ / §[NaN].indexOf(NaN)§ | §false§ / §true§ / §-1§ | §===§ and §indexOf§ treat NaN as unequal; §includes§ and §Object.is§ do not |
| §Math.max()§ / §Math.min()§ | §-Infinity§ / §Infinity§ | The identity values of an empty comparison |
| §9007199254740993§ | §9007199254740992§ | Beyond §2**53§ doubles cannot represent every integer (use BigInt) |
| §[,].length§ | §1§ | One empty slot |

**Hoisting and closures**
§§§js
var a = 1;
(function () { console.log(a); var a = 2; })();     // undefined  (the inner var a is hoisted, but not its value)

for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j));   // 0 1 2
§§§
Run together, the output was §v3 v3 v3 l0 l1 l2§: one shared §var§ binding versus a new §let§ binding per iteration.

**Objects, JSON and misc**
§§§js
JSON.stringify({ x: undefined, y: () => 1, z: NaN, d: new Date(0) });   // {"z":null,"d":"1970-01-01T00:00:00.000Z"}
(function () { return typeof arguments; })();     // "object"
typeof (() => {}).prototype;                        // "undefined"   (arrow functions have no prototype and no own this or arguments)
Object.keys("ab");                                  // ["0", "1"]
[1, 2, 3, 4].findLast((x) => x % 2);                // 3
§§§
JSON drops §undefined§ and functions and turns §NaN§ into §null§; dates become strings.

**Event loop order**
§§§js
const out = [];
setTimeout(() => out.push("timeout"), 0);
await Promise.resolve();            out.push("await");
Promise.resolve().then(() => out.push("then"));
queueMicrotask(() => out.push("micro"));
await new Promise((resolve) => setTimeout(resolve, 10));   // let everything settle
console.log(out);                   // [ 'await', 'then', 'micro', 'timeout' ]
§§§
Synchronous code first, then microtasks in order of queueing, then the timer (macrotask).

**How to answer well**
1. Name the rule first ("this is hoisting", "§map§ passes three arguments", "microtasks run before timers").
2. Trace the execution step by step.
3. State the output **and** the fix when it is a bug (§let§, §Number§, comparator).
4. If unsure, say what you know and reason from the spec instead of guessing.

**More practice snippets**
§this§ in object methods versus arrow functions, §[1,2,3] == "1,2,3"§, closures in a counter factory, §Promise§ resolution order with §async§ and §await§, §Array(3)§ versus §Array.from({ length: 3 })§, §delete§ on arrays, §instanceof§ with prototypes, getter and setter output, §==§ with objects and §valueOf§.

**Common mistakes**
- Guessing without naming the rule.
- Forgetting that §let§ in a loop creates a new binding per iteration.
- Believing §sort()§ sorts numbers numerically.
- Mixing up §||§ and §??§.
- Trusting floating-point equality.

**One-line answer:** for each snippet, name the language rule (coercion, hoisting, closure, event loop, floating point), trace it, and state the output and the fix.`,
          ["Why does 0.1 + 0.2 not equal 0.3 and how do you compare floats?", "Why does [1,2,3].map(parseInt) return [1, NaN, NaN]?", "What is the difference between ?? and ||?", "Why does the var loop print 3 3 3?", "In what order do the await, then, microtask and timeout callbacks run?"], ["explain-the-event-loop", "equality-operators"]),
        iq("2. JavaScript internals and polyfills", "flatten-nested-array", "Flatten a nested array (recursive, iterative and with depth)", "Recursion is simplest, an explicit stack avoids stack overflow on deep nesting, and Array.prototype.flat does it natively.", "MEDIUM", ["Arrays", "Recursion", "flat"],
`To flatten a nested array I recurse: for each item, if it is an array flatten it and add the result, otherwise add the item. That is clear but can overflow the call stack on very deep nesting, so I can use an explicit stack for an iterative version, add a depth parameter like Array.prototype.flat, or just call flat(Infinity) when native is allowed.`,
`**Recursive (reduce)**
§§§js
const flatten = (arr) =>
  arr.reduce((acc, x) => (Array.isArray(x) ? acc.concat(flatten(x)) : acc.concat(x)), []);
flatten([1, [2, [3, [4]], 5]]);          // [1, 2, 3, 4, 5]
§§§

**Iterative with an explicit stack (no recursion limit)**
§§§js
function flattenIter(arr) {
  const out = [];
  const stack = [...arr];
  while (stack.length) {
    const x = stack.pop();
    Array.isArray(x) ? stack.push(...x) : out.push(x);     // arrays go back on the stack, values go to the output
  }
  return out.reverse();                                    // popping from the end reversed the order
}
flattenIter([1, [2, [3, [4]], 5]]);      // [1, 2, 3, 4, 5]
§§§

**With a depth parameter (like §Array.prototype.flat§)**
§§§js
const flattenDepth = (arr, depth = 1) =>
  depth < 1 ? arr.slice()
            : arr.reduce((acc, x) => acc.concat(Array.isArray(x) ? flattenDepth(x, depth - 1) : x), []);
flattenDepth([1, [2, [3, [4]], 5]], 1);  // [1, 2, [3, [4]], 5]   only one level removed
§§§

**Built in**
§§§js
console.log([1, [2, [3, [4]], 5]].flat(Infinity));    // [1, 2, 3, 4, 5]
console.log([1, , [2, , 3]].flat());                  // [1, 2, 3]   flat() removes holes (empty slots) too
§§§
(All of the above were run; the three hand-written versions and §flat(Infinity)§ agree.)

**Stack depth: the interview follow-up**
On an array nested **20,000 levels** deep, the recursive version threw a §RangeError§ (call stack exceeded), while the iterative version returned §[1]§. Real data is rarely that deep, but it shows you understand recursion limits; the fix is the explicit stack.

**Complexity**
O(n) in the total number of elements, plus the depth for the stack. Note that §acc.concat(...)§ inside §reduce§ copies the accumulator each time, which makes the reduce version O(n squared) in the worst case; use §push(...)§ onto one output array (as in the iterative version) for linear time:
§§§js
function flattenFast(arr, out = []) {
  for (const x of arr) Array.isArray(x) ? flattenFast(x, out) : out.push(x);
  return out;
}
console.log(flattenFast([1, [2, [3, [4]], 5]]));      // [1, 2, 3, 4, 5]
§§§

**Edge cases to mention**
Empty arrays and nested empty arrays (§[[], [[]]]§ gives §[]§), sparse arrays (holes), non-array iterables (strings are not flattened), objects with an §array-like§ shape, §null§ and §undefined§ items (kept), and circular references (infinite loop: track visited arrays in a Set).

**Related tasks**
Flatten an object (keys like §a.b.c§), deep clone, deep equality, §Array.prototype.myFlat§ polyfill, flatten with a generator (§function*§ with §yield*§), count the depth of a nested array.

**Real-time example**
Normalising API responses where categories contain sub-categories, or collecting all comments from a threaded reply tree into one list for a count or a search index.

**Common mistakes**
- Using §toString().split(",")§ (turns numbers into strings and breaks other types).
- Mutating the input array.
- Forgetting the base case (infinite recursion).
- Not mentioning stack depth or the §concat§ copying cost.

**One-line answer:** recurse (or use an explicit stack for deep input), push into one output array, or call flat(Infinity).`,
          ["Why can the recursive version overflow the stack?", "How do you implement a depth limit?", "Why is concat inside reduce slower than push?", "What does flat() do with empty slots?", "How would you flatten an object?"], ["promise-all-polyfill", "javascript-output-based-quick-fire"]),
        iq("2. JavaScript internals and polyfills", "sum-with-infinite-currying", "Write sum(1)(2)(3)(4)...(n) so it returns the sum of all the arguments", "Each call returns a function that keeps the running total; an empty call () (or number coercion with valueOf) returns the total.", "MEDIUM", ["Currying", "Closures", "valueOf", "Higher-order functions"],
`A function cannot know when a chain of calls has ended, so the caller has to signal it. The usual answer returns a function that keeps the running total in a closure and returns the total when it is called with no argument, so sum(1)(2)(3)() is 6; the alternative gives the returned function valueOf and toString so it turns into the total whenever JavaScript coerces it to a number.`,
`**The problem**
- §sum(1)(2)(3)§ is a chain of calls. After each call JavaScript has a function, not a number.
- There is no way for the code to know "this was the last call", so something has to **mark the end**.

**Solution 1: an empty call ends the chain (the most common interview answer)**
§§§js
function sum(total) {
  return function next(value) {
    if (value === undefined) {
      return total;                  // the empty call: return the answer
    }
    return sum(total + value);       // another number: continue with the new total
  };
}

sum(1)(2)(3)(4)();                   // 10
sum(5)();                            // 5
const startAtTen = sum(10);
startAtTen(1)();                     // 11
startAtTen(2)(3)();                  // 15   (partial results are reusable)
§§§
- Each step returns a **new** function (it does not change shared state), so a saved partial result such as §startAtTen§ always starts again from 10.
- The version that keeps one mutable §total§ in the outer function is shorter, but a saved partial result then keeps growing between uses (§s(2)()§ is 3 and §s(3)()§ is 6).

**Solution 2: no empty call, using valueOf and toString**
§§§js
function sumAuto(total) {
  function next(value) {
    return sumAuto(total + value);
  }
  next.valueOf = function valueOf() { return total; };
  next.toString = function toString() { return String(total); };
  return next;
}

+sumAuto(1)(2)(3)(4);                // 10
sumAuto(1)(2)(3) + 0;                // 6
Number(sumAuto(1)(2));               // 3
String(sumAuto(10)(20));              // "30"
sumAuto(1)(2)(3) == 6;               // true
typeof sumAuto(1)(2);                // "function"
§§§
- The result is still a **function**. JavaScript calls §valueOf§ or §toString§ only when it needs a primitive (unary plus, arithmetic, §==§, §String()§, template strings, §Number()§).
- §console.log(sumAuto(1)(2))§ prints the function, not 3, and §=== 3§ is §false§; that is the weakness of this approach.

**Solution 3: several arguments per call**
§§§js
function sumMany(...first) {
  let total = first.reduce(function add(a, b) { return a + b; }, 0);
  function next(...more) {
    if (more.length === 0) return total;
    total += more.reduce(function add(a, b) { return a + b; }, 0);
    return next;
  }
  return next;
}
sumMany(1, 2)(3)(4, 5)();            // 15
§§§

**What the interviewer is checking**
- You understand that a **call returns a function** and that functions are values (higher-order functions).
- **Closures:** the running total lives in the closure.
- That you spot the **missing end signal** and name it (empty call, or coercion).
- Whether you avoid **shared mutable state** between partial results.
- Optional follow-up: how §valueOf§ and §toString§ coercion works.

**Try it live**
Six runnable examples of §Promise.all§, including a polyfill and a concurrency limit, are on the Examples page: JavaScript, Promise.all (§/examples/javascript/promise-all§). The concept question is §promise-all-how-it-works§.

**Common mistakes**
- Trying to return a number and a function from the same call; JavaScript cannot tell which one the caller wants.
- Keeping one mutable total in the outer function and reusing a saved partial result (§s(2)()§ then §s(3)()§ gives 3 and then 6).
- Forgetting §toString§ (template strings use it) or §valueOf§ (arithmetic uses it).
- Expecting §console.log(sum(1)(2)(3))§ to print 6 with the coercion version.
- Not handling §sum(5)()§ (one number and an immediate end).
- Passing §0§ as a value and checking §if (!value)§ (§0§ is falsy: use §value === undefined§ or §arguments.length§).

**One-line answer:** return a function that keeps the running total in a closure; an empty call returns the total (or add valueOf and toString so coercion returns it).`,
          ["Why can't JavaScript know when the chain ends?", "What is the difference between returning total and returning sum(total + value)?", "How does valueOf work when you write +sum(1)(2)?", "How would you support sum(1, 2)(3)(4, 5)()?", "Why must the check be value === undefined and not !value?", "What is the difference between this and currying a fixed-arity function?"]),
        iq("2. JavaScript internals and polyfills", "promise-all-polyfill", "Implement Promise.all (and allSettled, race)", "Return a promise that resolves with results in input order when all settle, and rejects at once on the first rejection.", "HARD", ["Promises", "Polyfill", "Async"],
`Promise.all takes an iterable, wraps each item with Promise.resolve so plain values work too, stores each result at its original index so the output keeps input order, counts how many remain and resolves when the count hits zero, and rejects immediately on the first rejection. An empty input resolves immediately with an empty array. allSettled and race are small variations.`,
`**Implementation (run and verified)**
§§§js
function myAll(iterable) {
  return new Promise((resolve, reject) => {
    const items = [...iterable];                 // works with any iterable (Set, generator, array)
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);   // empty input resolves at once with []

    items.forEach((item, i) => {
      Promise.resolve(item).then(                // accepts promises, thenables and plain values
        (value) => {
          results[i] = value;                    // keep the ORIGINAL position, not the completion order
          if (--remaining === 0) resolve(results);
        },
        reject,                                  // the first rejection rejects the whole thing (later ones are ignored)
      );
    });
  });
}
myAll([1, Promise.resolve(2), new Promise((resolve) => setTimeout(() => resolve(3), 10))]).then((r) => console.log(r));   // [1, 2, 3]
myAll([1, Promise.reject(new Error("boom"))]).catch((e) => console.log("rejected:", e.message));                          // rejected: boom
§§§

**Tested behaviour**
| Case | Result |
|---|---|
| §[delay(30,"slow"), delay(10,"fast"), 42, Promise.resolve("p")]§ | §["slow","fast",42,"p"]§: input order kept although "fast" finished first |
| §[]§ | §[]§ |
| A §Set§ as input | works (§[1, 2]§) |
| One promise rejects after 10 ms while another takes 50 ms | rejected with the first error immediately ("fail fast") |
| Three promises of 60 ms each | resolved after about **60 ms**, not 180 ms: they run in parallel |

**Points to explain**
- **Why §Promise.resolve(item)§:** it turns plain values and thenables into promises.
- **Why an index, not §push§:** results would otherwise arrive in completion order.
- **Why a counter, not §results.length§:** the array is pre-sized and filled out of order, so its length does not show progress.
- **Why §resolve§ is not called inside the loop:** only after the counter reaches zero.
- **Fail fast, but not cancel:** the other promises keep running; JavaScript promises cannot be cancelled (use §AbortController§).
- **Each handler runs asynchronously** (a microtask), even for already-resolved values.

**Variations**
§§§js
function myAllSettled(iterable) {
  return Promise.all([...iterable].map((p) =>
    Promise.resolve(p).then(
      (value) => ({ status: "fulfilled", value }),
      (reason) => ({ status: "rejected", reason }),     // never rejects: failures become data
    )));
}
const myRace = (iterable) =>
  new Promise((resolve, reject) => { for (const p of iterable) Promise.resolve(p).then(resolve, reject); });   // first to settle wins
myAllSettled([1, Promise.reject(new Error("x"))]).then((r) => console.log(r));
myRace([new Promise((resolve) => setTimeout(() => resolve("slow"), 20)), "fast"]).then((v) => console.log(v));   // fast
§§§
Tested: §allSettled([1, rejectedPromise])§ reported §["fulfilled","rejected"]§ and §race([slow, quick])§ returned the quick one. §Promise.any§ is the mirror image: resolve with the first fulfilment, reject with an §AggregateError§ if all reject.

**Related interview tasks**
- **§Promise.all§ with a concurrency limit** (run N at a time), **retry with backoff**, **timeout wrapper** (§Promise.race§ with a rejecting timer), **sequential execution** with §reduce§, a **simple promise implementation** (§then§ chaining and states), **debounced async function**, **memoise promises**.
- **Event-loop questions** around the order of §then§ callbacks.

**Real-time example**
A dashboard loads the profile, orders and notifications in parallel with §Promise.all§; if notifications are optional it uses §allSettled§ so one failure does not hide the other two sections; a search request is wrapped with a timeout using §race§.

**Common mistakes**
- Pushing results in completion order.
- Not handling an empty iterable (never resolves).
- Forgetting §Promise.resolve§ for non-promise items.
- Rejecting inside a loop and then also resolving.
- Using §forEach§ with §await§ (it does not wait).

**One-line answer:** wrap each item in Promise.resolve, store results by index, count down to resolve, reject on the first failure, and resolve an empty input immediately.`,
          ["Why store results by index?", "What does your implementation do with an empty array?", "How is allSettled different?", "Why doesn't Promise.all cancel the other promises?", "How would you limit concurrency to N at a time?"], ["flatten-nested-array", "promises-vs-async-await"]),
        iq("2. JavaScript internals and polyfills", "print-numbers-1-to-10-with-a-one-second-delay", "Print the numbers 1 to 10 with a 1-second delay between each (1... 2... 3...)", "Use let (not var) in a loop of setTimeout with i * 1000, or a sleep promise with await, or setInterval with a counter; all four patterns were run and timed.", "MEDIUM", ["Timers", "setTimeout", "setInterval", "Closures", "async await"],
`The simplest correct way is a §for (let i = 1; i <= 10; i++)§ loop that calls §setTimeout(() => console.log(i), i * 1000)§: §let§ gives every iteration its own §i§, and the delay grows with §i§ so the prints are one second apart. The other clean options are an §async§ loop that awaits a §sleep(1000)§ promise, or a §setInterval§ with a counter that clears itself at 10; with §var§ the loop prints 11 ten times.`,
`**What the interviewer is testing:** closures in loops, how the timer queue works, and whether you know more than one way. First ask: should 1 appear **immediately** or after the first second?

**Option 1: setTimeout with let (all timers set up front)**
§§§js
for (let i = 1; i <= 10; i++) {
  setTimeout(() => console.log(i), i * 1000);   // 1 at 1 s, 2 at 2 s, ... 10 at 10 s
}
§§§
All ten timers are registered at once with delays of 1000, 2000, ... 10000 ms. §let§ creates a new §i§ per iteration, so each callback keeps its own number.

**The trap: var instead of let**
§§§js
for (var j = 1; j <= 10; j++) {
  setTimeout(() => console.log(j), j * 1000);
}
// 11 11 11 11 11 11 11 11 11 11   (one per second)
§§§
§var§ has one shared §j§. By the time the first callback runs, the loop has finished and §j§ is 11. Fixes: use §let§, or wrap in an IIFE that captures the value, or pass the value as the third argument: §setTimeout(console.log, j * 1000, j)§.

**Option 2: async/await with a sleep helper (reads top to bottom)**
§§§js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function countTo10() {
  for (let i = 1; i <= 10; i++) {
    console.log(i);           // 1 prints immediately, then one per second
    await sleep(1000);
  }
}
countTo10();
§§§
Here 1 prints at 0 s and 10 at 9 s. If the first number must wait one second, put the §await sleep(1000)§ line **before** the §console.log§.

**Option 3: setInterval with a counter**
§§§js
let n = 0;
const id = setInterval(() => {
  n++;
  console.log(n);
  if (n === 10) clearInterval(id);   // forgetting this runs forever
}, 1000);
§§§

**Option 4: a chain of setTimeout calls (each schedules the next)**
§§§js
function step(i) {
  if (i > 10) return;
  setTimeout(() => {
    console.log(i);
    step(i + 1);
  }, 1000);
}
step(1);
§§§

**What I measured (Node 22, all four running together)**
| Version | Prints | Timing |
|---|---|---|
| setTimeout with let | 1 to 10 | 1 at 1 s ... 10 at 10 s |
| setTimeout with var | 11 ten times | one per second |
| await sleep (log first) | 1 to 10 | 1 at 0 s ... 10 at 9 s |
| setInterval | 1 to 10 | 1 at 1 s ... 10 at 10 s |
| chained setTimeout | 1 to 10 | 1 at 1 s ... 10 at 10 s |

**Which one to pick**
| Option | Good for | Watch out for |
|---|---|---|
| setTimeout with let | Shortest, no state | Ten timers exist at once; cannot easily pause |
| async sleep | Readable, easy to add steps, easy to stop (a flag or AbortSignal) | Drifts slightly because each wait starts after the previous work |
| setInterval | A repeating job with a clear stop | Must clear it; can bunch up if the tab was throttled |
| Chained setTimeout | Next delay can depend on the last result | A bit more code |

**Timer accuracy (senior note):** a timer is "not earlier than", not "exactly at". The delay is a minimum, and busy code, background-tab throttling and nested timers can add more. For a clock or stopwatch, store the start time and compute §Date.now() - start§ instead of counting ticks.

**Interview approach**
1. Clarify the first print and what "delay" means.
2. Write Option 1, say why §let§, and mention the §var§ trap before they ask.
3. Show the async version as the readable alternative, and say when you would stop it.

**Common mistakes**
- §var§ in the loop (prints 11 ten times).
- A constant delay (§setTimeout(..., 1000)§ inside the loop): all ten print together after one second.
- §setInterval§ without §clearInterval§.
- Forgetting §await§ before §sleep(1000)§, so the loop does not wait.
- Using §forEach§ with §async§ and expecting it to wait.

**One-line answer:** §for (let i = 1; i <= 10; i++) setTimeout(() => console.log(i), i * 1000)§, because §let§ gives each callback its own §i§ and §i * 1000§ spaces them one second apart.`,
          ["Why does the var version print 11 ten times, and how do you fix it without let?", "What changes if 1 must print after one second, not immediately?", "How would you let the user stop the countdown?", "What is the difference between setInterval and a chain of setTimeout?", "Why is a timer not exact?"], ["what-is-a-closure", "explain-the-event-loop", "promises-vs-async-await", "timer-hh-mm-ss-with-setinterval"]),
        iq("2. JavaScript internals and polyfills", "implement-once-and-memoize", "Implement once() and memoize()", "Both are closures around private state: once keeps a called flag and the first result, memoize keeps a Map from a key built from the arguments to the cached result.", "MEDIUM", ["Closures", "Higher-order functions", "Memoization", "Polyfill", "Caching"],
`once(fn) returns a function that runs fn the first time and then always returns that first result; memoize(fn) returns a function that caches results in a Map keyed by the arguments, so repeated calls with the same arguments skip the work. Both are higher-order functions that rely on a closure for their private state, and the interesting parts are the details: this, the cache key, and not caching failures.`,
`**once(): run at most one time (run and verified)**
§§§js
function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);       // keep this; later calls ignore their arguments
    }
    return result;
  };
}

let initCalls = 0;
const init = once((name) => { initCalls++; return "hello " + name; });
console.log(init("Asha"), init("Ravi"), initCalls);   // hello Asha hello Asha 1
§§§
Use it for one-time setup: opening a connection, registering a listener, initialising an SDK, a "first load" side effect. The second call returns the **first** result, even with different arguments.

**memoize(): cache by arguments (run and verified)**
§§§js
function memoize(fn, resolver = (...args) => JSON.stringify(args)) {
  const cache = new Map();
  return function (...args) {
    const key = resolver(...args);
    if (cache.has(key)) return cache.get(key);   // has(), not a truthy check: 0, "" and false are valid results
    const value = fn.apply(this, args);
    cache.set(key, value);
    return value;
  };
}

let slowCalls = 0;
const slowSquare = memoize((n) => { slowCalls++; return n * n; });
console.log(slowSquare(4), slowSquare(4), slowSquare(5), slowCalls);   // 16 16 25 2
§§§
The function ran twice for three calls: the second §slowSquare(4)§ came from the cache.

**The cache key is the hard part**
| Key strategy | Works for | Breaks when |
|---|---|---|
| §JSON.stringify(args)§ (the default above) | Primitives and plain data | Functions, §undefined§, §NaN§ and object key order are mangled; **different arguments can give the same key**: §memoize((x) => Object.keys(x).length)§ returned 1 for §{ a: undefined }§ and then 1 again for §{}§ (it should be 0), because both stringify to the same text |
| First argument only (§(x) => x§) | Single primitive argument | More than one argument |
| A custom **resolver** (§(o) => o.id§) | Objects with a stable id | The id is not unique |
| §Map§ keyed by object identity (a §WeakMap§ for object arguments) | The same object reference | Equal but different objects never hit |
Always offer a **resolver** parameter, and say why the default is only a default.

**Caching async functions: do not cache failures (run and verified)**
A memoized async function caches the **promise**, so a rejected promise is returned forever. I measured it: the first call rejected with "network", the second call returned the same cached rejection, and the underlying function had run **once**.
§§§js
function memoizeAsync(fn, resolver = (...a) => JSON.stringify(a)) {
  const cache = new Map();
  return function (...args) {
    const key = resolver(...args);
    if (cache.has(key)) return cache.get(key);
    const promise = fn.apply(this, args).catch((err) => {
      cache.delete(key);                 // forget a failure so the next call retries
      throw err;
    });
    cache.set(key, promise);             // caching the promise also shares one in-flight request
    return promise;
  };
}

let tries = 0;
const flaky = memoizeAsync(async () => { if (++tries === 1) throw new Error("network"); return "ok"; });
await flaky().catch((e) => console.log("first:", e.message));          // first: network
console.log("second:", await flaky(), "| underlying calls:", tries);   // second: ok | underlying calls: 2
§§§
With this version the first call failed, the second call succeeded (§"ok"§), and the underlying function ran twice. Storing the promise (not the value) also makes concurrent callers share one request.

**Follow-up requirements (this is where interviews go)**
- **Limit the memory:** an unbounded Map is a leak. Evict the least recently used entry (re-insert on read, delete the first key in the Map when the size passes the limit), or add a time-to-live per entry.
- **Cache invalidation:** expose §fn.clear()§ or §fn.cache§.
- **Object arguments:** use a resolver or a WeakMap keyed by identity.
- **Pure functions only:** memoizing a function with side effects or one that reads changing outside state returns stale results.
- **React:** §useMemo§ and §useCallback§ are memoize with a cache of size one keyed by the dependency array.

**once() variants**
- Pass the result of §fn§ through, and also expose a way to reset it (for tests).
- An async once should cache the **promise** so concurrent callers share one initialisation.
- §lodash.once§ and §_.memoize§ exist; know that §_.memoize§ uses the **first argument** as the key by default.

**Interview approach**
1. Say what state each one keeps (a flag and a value; a Map).
2. Write once first (the warm-up), then memoize.
3. Volunteer the key problem, §this§, and the async rejection trap before they ask.

**Common mistakes**
- §if (cache[key])§ instead of §has§, so a cached §0§ or §""§ is recomputed.
- An arrow function wrapper that loses §this§ (use a normal function and §apply§).
- Caching a rejected promise forever.
- An unbounded cache in a long-running server.
- Memoizing impure functions.

**One-line answer:** both are closures: once keeps a called flag and the first result; memoize keeps a Map from a key built from the arguments (with a resolver) to the result, and must avoid caching failures and growing without limit.`,
          ["How would you cache by object arguments?", "How do you stop the cache from growing forever?", "Why cache the promise and not the resolved value?", "How is useMemo different from a memoize function?", "How would you make once() work for an async function?"], ["what-is-a-closure", "higher-order-functions", "memo-usememo-usecallback", "currying-and-function-composition", "promise-all-polyfill"]),
        iq("2. JavaScript internals and polyfills", "deep-compare-nested-objects-and-arrays", "Deep-compare two nested objects and arrays (write deepEqual)", "Compare with Object.is, check the prototype and key counts, recurse into each property, and handle the special cases (NaN, Date, RegExp, Map, Set, circular references); JSON.stringify is not a safe shortcut.", "MEDIUM", ["Objects", "Recursion", "Equality", "Polyfill", "Algorithms"],
`deepEqual returns true when two values are the same, or when both are objects of the same kind with the same keys whose values are deeply equal, so I compare with Object.is first, then the prototype and number of keys, then recurse into each key. The shortcut JSON.stringify(a) === JSON.stringify(b) is wrong for key order, undefined, NaN, Date and cycles, so I write the recursion and handle those cases explicitly.`,
`**Solution (run and verified with 18 checks)**
§§§js
function deepEqual(a, b, seen = new WeakMap()) {
  if (Object.is(a, b)) return true;                           // same value, and NaN equals NaN
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;   // array vs object, Date vs plain object
  if (seen.get(a) === b) return true;                         // circular reference already being compared
  seen.set(a, b);

  if (a instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof RegExp) return String(a) === String(b);
  if (a instanceof Map) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a) if (!b.has(k) || !deepEqual(v, b.get(k), seen)) return false;
    return true;
  }
  if (a instanceof Set) {
    if (a.size !== b.size) return false;
    for (const v of a) if (!b.has(v)) return false;           // primitives only (objects need a pairing search)
    return true;
  }

  const keysA = Reflect.ownKeys(a);
  const keysB = Reflect.ownKeys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.hasOwn(b, key) || !deepEqual(a[key], b[key], seen)) return false;
  }
  return true;
}

console.log(deepEqual({ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 }));   // true (key order does not matter)
console.log(deepEqual({ a: [1, 2] }, { a: [1, 3] }));                              // false
console.log(deepEqual({ n: NaN }, { n: NaN }));                                    // true
const x = { name: "a" }; x.self = x;
const y = { name: "a" }; y.self = y;
console.log(deepEqual(x, y));                                                      // true (a cycle, no infinite loop)
§§§

**What it printed (every line matched the expectation)**
| Call | Result |
|---|---|
| §{ a: 1, b: { c: [1, 2, { d: 3 }] } }§ vs the same with the keys in another order | §true§ |
| §{ a: [1, 2] }§ vs §{ a: [1, 3] }§ | §false§ |
| §[1, 2]§ vs §[2, 1]§ | §false§ (array order matters) |
| §[]§ vs §{}§ | §false§ (different prototypes) |
| §{ a: undefined }§ vs §{}§ | §false§ (the key exists on one side only) |
| §{ n: NaN }§ vs §{ n: NaN }§ | §true§ |
| §0§ vs §-0§ | §false§ (§Object.is§ tells them apart; use §a === b§ first if you want them equal) |
| two §Date§ values with the same time, and with different times | §true§, §false§ |
| §/a/g§ vs §/a/g§ | §true§ |
| two equal §Map§ values, two equal §Set§ values | §true§, §true§ |
| two objects that each point to themselves | §true§ (no infinite recursion) |
| §null§ vs §{}§ | §false§ |

**Why JSON.stringify is not a safe shortcut (also measured)**
- Key order matters: §{ a: 1, b: 2 }§ and §{ b: 2, a: 1 }§ stringify differently, so they compare **unequal**.
- §{ a: undefined }§ and §{}§ stringify the same, so they compare **equal** (wrong).
- §{ a: NaN }§ and §{ a: null }§ stringify the same, so they compare **equal** (wrong).
- Dates become strings, functions and symbols disappear, a Map or Set becomes §{}§, and a circular object throws.

**How it works**
1. **Identical values and NaN:** §Object.is§ handles both in one check.
2. **Primitives and null that failed step 1** are different, so return false.
3. **Same kind of object:** comparing the **prototype** separates arrays from objects and a Date from a plain object.
4. **Cycles:** remember the pairs being compared in a §WeakMap§; meeting the same pair again means "equal so far".
5. **Built-ins** (Date, RegExp, Map, Set) need their own rule because they have no own enumerable properties to compare.
6. **Plain objects and arrays:** same number of own keys, and every key of §a§ exists in §b§ with a deeply equal value. Using §Reflect.ownKeys§ also covers symbol keys.

**Complexity:** O(n) time in the total size of the data (each node is visited once) and O(depth) stack space.

**Decisions to state out loud**
- Are **key order** and **prototypes** relevant? (Usually key order is not, array order is.)
- Do §undefined§ properties count as present? (Here yes.)
- Do you compare **functions** by reference? (Yes, §Object.is§ does.)
- **Set of objects:** a primitive-only §has§ check is shown; for objects you need to pair up deeply equal members.
- Very deep data can overflow the stack: convert to an explicit stack, or rely on §structuredClone§ only for copying, not comparing.

**Where it is used in real code**
Deciding whether a form is dirty, whether a query result changed (to skip a re-render or a save), and in tests (§toEqual§ is a deep equality). In React the default is a **shallow** comparison (§Object.is§ on each prop) because deep comparison on every render costs more than it saves.

**Common mistakes**
- §JSON.stringify(a) === JSON.stringify(b)§.
- §typeof null === "object"§: §null§ crashes §Object.keys§.
- Using §a === b§ for NaN (never equal).
- Comparing an array to an object with the same keys (§[]§ and §{}§).
- Recursing into a circular structure without protection.
- Forgetting that §Object.keys§ ignores symbol keys.

**One-line answer:** §Object.is§ first, then prototype and key count, then recurse over every key (with a WeakMap for cycles and special cases for Date, RegExp, Map and Set); §JSON.stringify§ is not a safe shortcut.`,
          ["Why is JSON.stringify not enough?", "How do you handle circular references?", "How would you compare two Sets of objects?", "What is the difference between shallow and deep equality in React?", "How would you avoid a stack overflow on very deep data?"], ["flatten-nested-array", "shallow-vs-deep-copy", "equality-operators", "react-find-and-fix-unnecessary-re-renders"]),
        iq("2. JavaScript internals and polyfills", "implement-custom-bind-call-apply", "Implement a custom bind() (and call and apply)", "call temporarily puts the function on the context object under a unique Symbol key and calls it as a method; apply is call with an array; bind returns a new function that remembers the context and the first arguments and also works with new.", "MEDIUM", ["bind", "call apply bind", "this", "Closures", "Polyfill", "Prototypes"],
`call runs a function with a chosen this by temporarily storing it on the context object under a unique Symbol key and calling it as a method, apply is the same with an array of arguments, and bind returns a new function that closes over the context and the first arguments and calls the original with them. A correct bind also handles new (the bound context is ignored when the bound function is used as a constructor) and keeps instanceof working.`,
`**Solution (run and verified with 16 checks against the native behaviour)**
§§§js
Function.prototype.myCall = function (context, ...args) {
  if (typeof this !== "function") throw new TypeError("myCall must be called on a function");
  const ctx = context === null || context === undefined ? globalThis : Object(context);   // primitives get boxed
  const key = Symbol("fn");                 // a unique key, so we never overwrite a real property
  ctx[key] = this;
  try {
    return ctx[key](...args);               // calling as a method makes §this§ equal ctx
  } finally {
    delete ctx[key];
  }
};
Function.prototype.myApply = function (context, args = []) {
  return this.myCall(context, ...(args ?? []));
};
Function.prototype.myBind = function (context, ...boundArgs) {
  if (typeof this !== "function") throw new TypeError("myBind must be called on a function");
  const target = this;
  function bound(...args) {
    // §new bound()§ must ignore the bound context and create an instance of the target
    const isNew = new.target !== undefined;
    return target.apply(isNew ? this : context, [...boundArgs, ...args]);
  }
  if (target.prototype) bound.prototype = Object.create(target.prototype);   // so instanceof works for new bound()
  return bound;
};

const t = (label, got, want) => console.log(got === want ? "ok  " : "FAIL", label, "->", got);
function greet(greeting, punctuation) { return §\${greeting}, \${this.name}\${punctuation}§; }
const user = { name: "Asha" };

t("myCall", greet.myCall(user, "Hello", "!"), "Hello, Asha!");
t("myApply", greet.myApply(user, ["Hi", "?"]), "Hi, Asha?");
const hello = greet.myBind(user, "Hello");
t("myBind + partial application", hello("!"), "Hello, Asha!");
t("native bind gives the same", greet.bind(user, "Hello")("!"), hello("!"));
t("bound this cannot be changed by call", hello.call({ name: "Ravi" }, "!"), "Hello, Asha!");
t("this = null falls back to globalThis in sloppy code", (function () { return this === globalThis; }).myCall(null), true);
t("primitive context is boxed", (function () { return typeof this; }).myCall(5), "object");
const key = Object.keys(user).length;
t("no leftover property on the context", key, 1);

function Point(x, y) { this.x = x; this.y = y; }
const BoundPoint = Point.myBind({ ignored: true }, 1);
const p = new BoundPoint(2);
t("new on a bound function ignores the context", §\${p.x},\${p.y}§, "1,2");
t("instanceof target", p instanceof Point, true);
t("instanceof bound", p instanceof BoundPoint, true);
const NativeBound = Point.bind({ ignored: true }, 1);
t("native: instanceof target", new NativeBound(2) instanceof Point, true);

// the classic traps
const counter = { n: 0, inc() { this.n++; return this.n; } };
const lost = counter.inc;
try { lost(); } catch (e) { console.log("lost this ->", e.constructor.name); }
t("fixed with myBind", counter.inc.myBind(counter)(), 1);
t("bind twice: the first bind wins", greet.myBind({ name: "A" }).myBind({ name: "B" })("Hey", "."), "Hey, A.");
console.log("bound.name:", greet.bind(user).name, "| myBind name:", hello.name, "| length:", greet.bind(user, 1).length, hello.length);
§§§

**How each one works**
- **myCall:** §this§ is decided by **how a function is called**. Calling §ctx[key](...args)§ calls it as a method of §ctx§, so §this§ is §ctx§. The key is a **Symbol**, so it cannot clash with a real property, and it is deleted in §finally§ (the checks confirmed the context object was left with only its own key). §null§ or §undefined§ falls back to §globalThis§, and a primitive context is boxed with §Object()§ (§typeof this§ was §"object"§ for §5§).
- **myApply:** the same, spreading the array.
- **myBind:** returns a function §bound§ that calls the target with the saved context and §[...boundArgs, ...args]§ (partial application: §greet.myBind(user, "Hello")("!")§ gave "Hello, Asha!").
- **§new§ support:** inside §bound§, §new.target§ tells you it was called with §new§. Then §this§ must be the new instance, **not** the bound context. Setting §bound.prototype = Object.create(target.prototype)§ makes §instanceof§ work: the checks showed §new BoundPoint(2)§ produced §{ x: 1, y: 2 }§ and was an instance of both §Point§ and §BoundPoint§, like the native version.

**The traps (measured)**
| Behaviour | Result |
|---|---|
| Calling §.call({ name: "Ravi" })§ on an already bound function | Still "Asha": **a bound function's this cannot be changed** |
| §greet.myBind({ name: "A" }).myBind({ name: "B" })§ | "A": the **first** bind wins |
| A method taken off its object (§const lost = counter.inc; lost()§) | §TypeError§: **this is lost** |
| §counter.inc.myBind(counter)()§ | §1§: fixed |

**Where it differs from the native bind (say these before they ask)**
- The native bound function's §name§ is §"bound greet"§ and its §length§ is the remaining parameter count (1); mine is named §bound§ with §length§ 0. You can set them with §Object.defineProperty§ if the interviewer asks.
- The native one works on any callable, including class constructors and built-ins, and has no visible extra property.
- In real code you would not patch §Function.prototype§; a polyfill is guarded with §if (!Function.prototype.bind)§. Writing it as a standalone function §myBind(fn, ctx, ...args)§ avoids touching built-ins.
- Arrow functions ignore the bound §this§ (they have a lexical §this§); bind only fixes their arguments.

**The rules of this you should be able to state**
1. §new§: a fresh object. 2. §call§, §apply§, §bind§: the given object. 3. Called as §obj.method()§: §obj§. 4. Plain call: §undefined§ in strict mode (or the global object in sloppy mode). 5. Arrow functions: the §this§ of the surrounding code, and it cannot be changed.

**Interview approach**
1. Start with call (the symbol trick), then apply, then bind.
2. Return a new function from bind and mention partial application.
3. Add the §new§ case and §instanceof§ when asked "what is missing?".
4. Mention §name§ and §length§, and never patching built-ins in production.

**Common mistakes**
- Adding a plain property like §ctx.fn = this§ (it can overwrite a real property and leaks if it throws).
- Forgetting to delete the temporary property, or not using §finally§.
- Using an arrow function for §myBind§ (its §this§ would not be the function).
- A bind that ignores partial arguments or does not combine the later ones.
- Letting §new§ use the bound context.
- Forgetting §null§ and primitive contexts.

**One-line answer:** call puts the function on the context under a unique Symbol and invokes it as a method; apply spreads an array into call; bind returns a function that applies the target with the saved context and the pre-filled arguments, and uses the new instance instead when called with new.`,
          ["Why use a Symbol for the temporary property in call?", "What happens when you use new on a bound function?", "What happens if you bind a function twice?", "Why does an arrow function ignore bind and call for this?", "How would you implement partial application without bind?"], ["this-keyword", "what-is-a-closure", "currying-and-function-composition", "prototypes-and-the-prototype-chain", "implement-once-and-memoize"]),
        iq("3. Arrays, strings and hash maps", "two-sum", "Two Sum: find two numbers that add up to a target", "Use a hash map of seen values to find the complement in one pass: O(n) time instead of O(n squared).", "EASY", ["Arrays", "Hash map", "Two Sum"],
`Given an array and a target, return the indices of the two numbers that add up to it. The brute force checks every pair in O(n squared); the standard solution walks the array once and, for each number, looks up its complement (target minus the number) in a hash map of values already seen, giving O(n) time and O(n) space. If the array is sorted, two pointers solve it in O(n) time and O(1) space.`,
`**Solution: one pass with a hash map (run and verified)**
§§§js
function twoSum(nums, target) {
  const seen = new Map();                       // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);                       // store AFTER checking, so an element is never paired with itself
  }
  return null;                                  // no pair
}
twoSum([2, 7, 11, 15], 9);   // [0, 1]
twoSum([3, 3], 6);           // [0, 1]  (duplicates work)
twoSum([3, 2, 4], 6);        // [1, 2]  (not [0, 0]: the same element is not used twice)
twoSum([1, 2], 10);          // null
§§§
**How to explain it:** for each number I need exactly one other number (§target - n§). If I have already seen it, I am done; if not, I remember this one for later elements.

**Complexity**
| Approach | Time | Space |
|---|---|---|
| Brute force (two loops) | O(n squared) | O(1) |
| Sort plus two pointers (loses original indices unless you keep them) | O(n log n) | O(1) to O(n) |
| **Hash map** | **O(n)** | O(n) |
Measured on 20,000 numbers with the answer at the end: **brute force 392 ms, hash map 3 ms**.

**Variant: sorted input, two pointers (O(1) space)**
§§§js
function twoSumSorted(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const sum = nums[l] + nums[r];
    if (sum === target) return [l, r];
    sum < target ? l++ : r--;                  // too small: move the left pointer up; too big: move the right pointer down
  }
  return null;
}
twoSumSorted([1, 3, 4, 6, 8], 10);   // [2, 3]  (4 + 6)
§§§

**Follow-ups interviewers ask**
- **Return all pairs, or values instead of indices?** Use a Set of seen values and a set of found pairs to avoid duplicates.
- **Three Sum:** sort, fix one number, run two pointers on the rest (O(n squared)), skipping duplicates.
- **Several answers, or none:** say what you return (the first pair, null).
- **Huge streams or memory limits:** sort externally or use a Bloom filter for approximate checks.
- **Negative numbers, zero, overflow:** the map approach handles negatives; JavaScript numbers are doubles, so very large integers lose precision (use BigInt).

**Interview approach**
1. Clarify: one solution or all? Can the same element be used twice? Sorted? Duplicates? Size?
2. State the brute force and its cost.
3. Improve with the map, write it, and **trace one example** aloud.
4. Give complexity and test edge cases (empty array, single element, duplicates, no answer).

**Common mistakes**
- Storing the value before checking (pairing a number with itself).
- Returning values instead of indices (or the reverse).
- Using §indexOf§ inside a loop (O(n squared) again).
- Forgetting that §0§ is a valid index (checking §if (seen.get(need))§ fails for index 0; use §has§).

**One-line answer:** one pass with a Map from value to index, checking the complement before inserting: O(n).`,
          ["Why store the value after checking the complement?", "What changes if the array is sorted?", "How do you extend it to Three Sum?", "What is the complexity and why?", "How do you handle duplicates and no answer?"], ["string-problems-palindrome-reverse-duplicates-frequency", "group-anagrams"]),
        iq("3. Arrays, strings and hash maps", "string-problems-palindrome-reverse-duplicates-frequency", "Palindrome check, reverse a string, remove duplicates, count frequency", "Four warm-up problems solved with two pointers, Set and Map in linear time, with the Unicode and ordering edge cases.", "EASY", ["Strings", "Arrays", "Set", "Map"],
`These are warm-up tasks: a palindrome check with two pointers after normalising the string, reversing with the spread operator so emoji are not broken, removing duplicates with a Set (or Map for objects by key) while keeping order, and counting frequency with a Map. All are O(n), and the points that earn marks are the edge cases: case, punctuation, Unicode, empty input and order.`,
`**1. Palindrome (two pointers)**
§§§js
const isPalindrome = (s) => {
  const t = s.toLowerCase().replace(/[^a-z0-9]/g, "");      // ignore case, spaces and punctuation
  let l = 0, r = t.length - 1;
  while (l < r) if (t[l++] !== t[r--]) return false;
  return true;
};
isPalindrome("A man, a plan, a canal: Panama");   // true
isPalindrome("race a car");                       // false
isPalindrome("");                                 // true (an empty string reads the same both ways)
§§§
O(n) time; O(n) for the cleaned copy (or skip non-alphanumerics with the pointers for O(1) extra space). Clarify the rules (case, punctuation, Unicode letters).

**2. Reverse a string**
§§§js
const reverse = (s) => [...s].reverse().join("");
reverse("hello");                                  // "olleh"
"a😀b".split("").reverse().join("") === "b😀a";   // false! split("") breaks the emoji into two halves (surrogate pairs)
reverse("a😀b") === "b😀a";                       // true: the spread iterates by code point
§§§
Mention: combining marks and complex emoji (a family emoji, flags) are several code points; use §Intl.Segmenter§ for grapheme-correct reversal. The manual loop version (§for (let i = s.length - 1; i >= 0; i--)§) has the same Unicode caveat. Strings are immutable, so building with §+=§ in a loop or §join§ is how you create the result.

**3. Remove duplicates**
§§§js
[...new Set([1, 2, 2, 3, 1])];                                       // [1, 2, 3]  (insertion order kept)
[1, 2, 2, 3, 1].filter((x, i, a) => a.indexOf(x) === i);            // same result, O(n squared)
const dedupeBy = (arr, key) => [...new Map(arr.map((o) => [o[key], o])).values()];
dedupeBy([{ id: 1, n: "a" }, { id: 1, n: "b" }, { id: 2, n: "c" }], "id");   // [{id:1,n:"b"},{id:2,n:"c"}]  (the LAST one wins)
§§§
Objects are never equal by value in a Set, so use a key (§id§) or a serialisation. To keep the **first** occurrence, build the map in reverse or check §has§ before §set§.

**4. Frequency count**
§§§js
const freq = (s) => { const m = new Map(); for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1); return m; };
const f = freq("mississippi");
Object.fromEntries(f);                              // { m: 1, i: 4, s: 4, p: 2 }
[...f].sort((a, b) => b[1] - a[1])[0];              // ["i", 4]   most frequent character (ties: first inserted wins)
[..."swiss"].find((c, _, a) => a.indexOf(c) === a.lastIndexOf(c));   // "w"   first non-repeating character
§§§
Use a §Map§ (keys of any type, insertion order, safe from §__proto__§ issues) or a plain object created with §Object.create(null)§.

**Complexity summary**
| Task | Time | Space |
|---|---|---|
| Palindrome | O(n) | O(1) to O(n) |
| Reverse | O(n) | O(n) |
| Dedupe with Set | O(n) | O(n) |
| Frequency | O(n) | O(k) distinct characters |
(All outputs above come from running the code.)

**More variations to practise**
Anagram check (compare frequency maps or sorted strings), longest substring without repeating characters (sliding window), valid parentheses (stack), first unique character, capitalise each word, count vowels, compress a string (aaabb to a3b2), longest common prefix.

**Common mistakes**
- Not normalising case and punctuation in palindromes.
- §split("")§ on strings with emoji.
- Using an object as a map and getting §toString§ or §__proto__§ clashes.
- Assuming §Set§ dedupes objects by value.
- O(n squared) §indexOf§ inside loops when a Set or Map would do.

**One-line answer:** two pointers for palindromes, spread to reverse, Set or Map to dedupe and count, all O(n), with the Unicode and case edge cases handled.`,
          ["Why does split('').reverse() break emoji?", "How do you dedupe an array of objects?", "How do you find the first non-repeating character?", "How would you check for anagrams?", "Map or plain object for counting?"], ["two-sum", "group-anagrams"]),
        iq("3. Arrays, strings and hash maps", "capitalize-first-letter-of-each-word", "Capitalize the first letter of each word: \"India is my country.\" becomes \"India Is My Country.\"", "Split on spaces, upper-case the first character of each word, join back; a regex is shorter but \\b\\w breaks on apostrophes and accents.", "EASY", ["Strings", "split map join", "Regex", "Unicode"],
`Split the sentence on spaces, upper-case the first character of each word, keep the rest, and join with spaces: §split(" ").map(...).join(" ")§, O(n). Splitting on a single space keeps the original spacing, and taking the first character with array destructuring (not §word[0]§) keeps accented letters and emoji intact; a regex like §/\\b\\w/g§ looks shorter but gives "Don'T" and "éClair".`,
`**Solution: split, map, join (run and verified)**
§§§js
function capitalizeWords(sentence) {
  return sentence
    .split(" ")
    .map((word) => {
      const [first = "", ...rest] = word;      // code points, so an emoji or accented letter is not cut in half
      return first.toUpperCase() + rest.join("");
    })
    .join(" ");
}

console.log(capitalizeWords("India is my country."));   // India Is My Country.
console.log(capitalizeWords("  hello   world "));       // "  Hello   World " (the spaces are kept)
console.log(capitalizeWords("don't stop"));             // Don't Stop
console.log(capitalizeWords("éclair au chocolat"));     // Éclair Au Chocolat
console.log(capitalizeWords(""));                       // "" (an empty string is fine)
§§§
**How to explain it:** a sentence is words separated by spaces. Break it into words, fix the first letter of each, put it back together. The default value §first = ""§ handles the empty words that appear when there are several spaces in a row.

**Shorter version with a regex that works**
§§§js
const capitalizeRegex = (s) => s.replace(/(^|\\s)\\S/g, (m) => m.toUpperCase());

console.log(capitalizeRegex("India is my country."));   // India Is My Country.
console.log(capitalizeRegex("don't stop"));             // Don't Stop
§§§
It matches "the start of the string or a space, followed by a non-space" and upper-cases that match.

**The regex that looks right but is not**
§§§js
const naive = (s) => s.replace(/\\b\\w/g, (c) => c.toUpperCase());

console.log(naive("don't stop"));    // Don'T Stop   (\\b matches between ' and t)
console.log(naive("éclair au"));     // éClair Au    (\\w is ASCII only, so \\b lands inside the word)
§§§

**Title case (also lower-case the rest)**
§§§js
const titleCase = (s) =>
  s.split(" ").map((w) => { const [f = "", ...r] = w; return f.toUpperCase() + r.join("").toLowerCase(); }).join(" ");

console.log(titleCase("iNDIA iS mY"));   // India Is My
§§§
Ask the interviewer which one they want: "capitalize the first letter" leaves the rest alone, "title case" lowers it.

**Edge cases to mention**
| Case | Behaviour |
|---|---|
| Several spaces | Kept, because we split on a single space |
| Empty string | Returns §""§ |
| Apostrophes and hyphens | §"don't"§ stays §"Don't"§; §"well-known"§ becomes §"Well-known"§ (the part after the hyphen is not a new word here) |
| Accents and emoji | Safe with destructuring; §word[0]§ would split a surrogate pair |
| §"ß".toUpperCase()§ | §"SS"§: upper-casing can change the length |

**For display only: CSS**
In a web page, §text-transform: capitalize§ does this visually without changing the text (no code, and the original string is kept for search and copy).

**Complexity:** O(n) time and O(n) extra space (strings are immutable).

**Interview approach**
1. Repeat the example and ask about spacing, punctuation and what happens to the other letters.
2. Write split, map, join. Trace "India is my country." once.
3. Mention the regex shortcut and its trap, and the CSS option.

**Common mistakes**
- §word[0].toUpperCase() + word.slice(1)§ crashes on an empty word when you split on several spaces (§undefined.toUpperCase§).
- §split(" ")§ followed by §join("")§ (forgetting the space).
- Using §\\b\\w§ and getting "Don'T".
- Mutating a string: strings are immutable, you must build a new one.

**One-line answer:** §sentence.split(" ").map((w) => { const [f = "", ...r] = w; return f.toUpperCase() + r.join(""); }).join(" ")§.`,
          ["How do you handle several spaces or punctuation?", "What is the difference between capitalizing and title case?", "Why does /\\b\\w/g give \"Don'T\"?", "How would you do it without split?", "How do you do it in CSS?"], ["string-problems-palindrome-reverse-duplicates-frequency"]),
        iq("3. Arrays, strings and hash maps", "group-anagrams", "Group anagrams", "Words that are anagrams share a canonical key (sorted letters or letter counts): group them in a Map by that key.", "MEDIUM", ["Strings", "Hash map", "Grouping"],
`Anagrams contain the same letters, so I compute a canonical key for each word (its letters sorted, or its 26 letter counts) and group words in a Map by that key, returning the map's values. The sorted-key version costs O(n k log k) for n words of length k; the count-key version is O(n k).`,
`**Solution with a sorted key (run and verified)**
§§§js
function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join("");                 // "eat", "tea", "ate" all become "aet"
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}
console.log(groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]));
// [["eat","tea","ate"], ["tan","nat"], ["bat"]]
§§§

**Faster key: letter counts (lowercase a to z)**
§§§js
function groupAnagrams2(words) {
  const groups = new Map();
  for (const w of words) {
    const counts = new Array(26).fill(0);
    for (const ch of w) counts[ch.charCodeAt(0) - 97]++;
    const key = counts.join("#");                       // e.g. "1#0#0#...": a unique signature per multiset of letters
    (groups.get(key) ?? groups.set(key, []).get(key)).push(w);
  }
  return [...groups.values()];
}
console.log(groupAnagrams2(["eat", "tea", "tan", "ate", "nat", "bat"]));   // same groups as above
§§§
Both produced the same grouping for the sample input.

**Complexity**
| Version | Time | Space |
|---|---|---|
| Sorted key | **O(n k log k)** (sorting each word) | O(n k) |
| Count key | **O(n k)** | O(n k) |
(n words, longest word length k.) Always separate counts with a delimiter (§"1#11"§ versus §"11#1"§), otherwise different count arrays can collide into the same string.

**Details to discuss**
- **Case and non-letters:** normalise (§toLowerCase()§) and decide what to do with spaces and punctuation.
- **Unicode:** the 26-slot array only supports a to z; use a Map of counts or sort code points for other alphabets.
- **Order of output:** the order of groups follows first appearance; sort if the problem requires it.
- **Duplicates:** repeated words stay in the group (the problem usually allows it).
- **Large inputs:** streaming into the Map is fine; memory is O(total characters).

**Related problems**
Valid anagram (two frequency maps or sorted equality), find all anagrams in a string (sliding window with counts), word patterns, grouping by any canonical form (rotations, shifted strings).

**Real-time example**
Detecting duplicate records that differ only in field order, normalising tags, or grouping "listen", "silent" and "enlist" in a search feature: compute a canonical form and group by it. The same "group by key" idea is how §reduce§ builds lookup tables and how SQL §GROUP BY§ works.

**Common mistakes**
- Comparing every pair of words (O(n squared)).
- Sorting words with default §sort()§ on an array (that sorts the array by string order, so spread the string first as above).
- Using an object as a map and having keys like §constructor§ clash.
- No delimiter in the count key.

**One-line answer:** group words in a Map by a canonical key (sorted letters or letter counts).`,
          ["Why are sorted letters a valid key?", "How would you make it O(n k)?", "Why do you need a delimiter in the count key?", "How do you handle uppercase and non-letter characters?", "What other problems use group-by-canonical-form?"], ["two-sum", "string-problems-palindrome-reverse-duplicates-frequency"]),
        iq("3. Arrays, strings and hash maps", "merge-two-objects-nested-spread", "Merge two objects so the second one's properties sit inside a nested object of the first", "Spread the first object, then rebuild the nested object with its own spread plus the second object.", "EASY", ["Objects", "Spread operator", "Immutability", "Shallow copy"],
`Spread the first object into a new one, and for the nested property create a new object by spreading the old nested object and then the second object: const obj3 = { ...obj1, emp: { ...obj1.emp, ...obj2 } }. Nothing is mutated, and because spread copies only one level, every level you want to change needs its own spread.`,
`**The task (asked in a Deloitte Angular/UI interview)**
Object 1 has a name and an §emp§ object (§empid§, §loc§); object 2 has §skills§. Build object 3 where §skills§ is **inside** §emp§.
§§§js
const obj1 = { name: "Asha", emp: { empid: 101, loc: "Pune" } };
const obj2 = { skills: ["JS", "Angular"] };

const obj3 = { ...obj1, emp: { ...obj1.emp, ...obj2 } };

console.log(JSON.stringify(obj3));
// {"name":"Asha","emp":{"empid":101,"loc":"Pune","skills":["JS","Angular"]}}
console.log(JSON.stringify(obj1));
// {"name":"Asha","emp":{"empid":101,"loc":"Pune"}}      obj1 is unchanged
§§§

**How it works**
1. §...obj1§ copies the top-level properties (§name§, §emp§) into the new object.
2. §emp: { ... }§ then **replaces** the copied §emp§ with a new object.
3. §...obj1.emp§ copies §empid§ and §loc§; §...obj2§ adds §skills§.

**Other ways**
§§§js
const obj1 = { name: "Asha", emp: { empid: 101, loc: "Pune" } };
const obj2 = { skills: ["JS", "Angular"] };

console.log(Object.assign({}, obj1, { emp: Object.assign({}, obj1.emp, obj2) }));   // the same result, older syntax
const skillsOnly = { ...obj1, emp: { ...obj1.emp, skills: obj2.skills } };   // explicit: only the skills key
console.log(skillsOnly);
§§§

**Common wrong answers (run and verified)**
| Code | Result | Why wrong |
|---|---|---|
| §{ ...obj1, ...obj2 }§ | §skills§ at the top level | Not nested inside §emp§ |
| §{ ...obj1, emp: obj2 }§ | §emp§ is only §{ skills }§ | Lost §empid§ and §loc§ |
| §obj1.emp.skills = obj2.skills§ | Works, but **mutates** obj1 | The original object changes |

**Shallow copy warning**
Spread copies **one level**. §obj3.emp§ is a new object, but §obj3.emp.skills === obj2.skills§ is §true§: the **same array** is shared. Change one and the other changes. For a fully independent copy use §structuredClone(obj3)§ (the clone's array can be changed without affecting the original).

**Common mistakes**
- Spreading only the top level and expecting the nested object to be merged (spread does not merge deeply).
- Mutating the original object.
- Forgetting that arrays and objects inside are still shared references.
- Using §JSON.parse(JSON.stringify(x))§ for a deep copy (loses functions, dates, §undefined§).

**One-line answer:** spread the first object, rebuild the nested object with its own spread plus the second object, and remember spread is shallow.`,
          ["What is the difference between a shallow and a deep copy?", "How would you merge two nested objects of any depth?", "Why does spread not merge nested objects?", "What is the difference between Object.assign and spread?", "How would you add skills only if the key does not already exist?"]),
        iq("3. Arrays, strings and hash maps", "group-array-of-objects-by-key", "Given an array of { name, city }, group the names by city", "reduce with an object accumulator: create the array for a city if it is missing, then push the name.", "EASY", ["reduce", "Grouping", "Objects", "Object.groupBy"],
`Use reduce with an empty object as the accumulator: for each person, create an array for their city if there is none yet, push the name, and return the accumulator. Newer engines also have Object.groupBy, but it groups whole objects, so I would map the names afterwards.`,
`**The task**
§§§js
const people = [
  { name: "Rahul", city: "Bangalore" },
  { name: "James", city: "Mumbai" },
  { name: "Rohit", city: "Bangalore" },
  { name: "Ram", city: "Bangalore" },
];
console.log(people.length);          // 4
// expected: { Bangalore: ["Rahul", "Rohit", "Ram"], Mumbai: ["James"] }
§§§

**Answer with reduce (run and verified)**
§§§js
const people = [
  { name: "Rahul", city: "Bangalore" },
  { name: "James", city: "Mumbai" },
  { name: "Rohit", city: "Bangalore" },
  { name: "Ram", city: "Bangalore" },
];

const byCity = people.reduce(function group(acc, person) {
  if (!acc[person.city]) {
    acc[person.city] = [];            // first person of this city: make the array
  }
  acc[person.city].push(person.name);
  return acc;                         // the next call receives this object
}, {});

console.log(byCity);
// { Bangalore: [ 'Rahul', 'Rohit', 'Ram' ], Mumbai: [ 'James' ] }
§§§
Shorter, with logical assignment: §(acc[person.city] ||= []).push(person.name);§

**Step by step**
| Person | acc after |
|---|---|
| Rahul | §{ Bangalore: ["Rahul"] }§ |
| James | §{ Bangalore: ["Rahul"], Mumbai: ["James"] }§ |
| Rohit | §{ Bangalore: ["Rahul", "Rohit"], Mumbai: ["James"] }§ |
| Ram | §{ Bangalore: ["Rahul", "Rohit", "Ram"], Mumbai: ["James"] }§ |

**The built-in way (recent engines, including Node 22)**
§§§js
const people = [
  { name: "Rahul", city: "Bangalore" },
  { name: "James", city: "Mumbai" },
  { name: "Rohit", city: "Bangalore" },
  { name: "Ram", city: "Bangalore" },
];

const grouped = Object.groupBy(people, function byCity(person) { return person.city; });
console.log(grouped);
// { Bangalore: [ {name, city}, ... ], Mumbai: [ {name, city} ] }   whole objects, and a null-prototype object
const names = Map.groupBy(people, function byCity(p) { return p.city; }).get("Bangalore").map(function getName(p) { return p.name; });
console.log(names);
// [ 'Rahul', 'Rohit', 'Ram' ]
§§§
- §Object.groupBy§ keeps **whole objects**, not just names, and returns an object with **no prototype**.
- §Map.groupBy§ does the same with a §Map§, so keys can be any type and insertion order is kept.

**Common mistakes**
- Forgetting §return acc§ inside reduce (the next call gets §undefined§).
- Forgetting the starting value §{}§ (the first item would be the accumulator).
- Pushing to an array that was never created (§acc[city] is undefined§).
- Using §map§ and pushing into an outside object instead of §reduce§ (works, but is a side effect in a transform).
- Expecting §Object.groupBy§ to return names only.

**One-line answer:** reduce into an object, create the array for a city when missing, push the name; or use Object.groupBy / Map.groupBy and map the names.`,
          ["How would you count people per city instead?", "What does Object.groupBy return, and how is it different from reduce?", "How would you sort the cities alphabetically?", "What if the key could be an object? (Map.groupBy)", "How do you group by a computed value, such as an age band?"]),
        iq("4. Browser coding tasks", "timer-hh-mm-ss-with-setinterval", "Build a timer with setInterval that shows hh:mm:ss starting from 0", "Count seconds in a variable, format them with padStart, update the display every second, and clear the interval to stop.", "EASY", ["setInterval", "Timers", "padStart", "DOM"],
`Keep the elapsed seconds in a variable, increase it inside a setInterval callback that runs every 1000 ms, and format it as hh:mm:ss by splitting into hours, minutes and seconds and padding each to two digits with padStart. Store the interval id so the timer can be stopped with clearInterval, and clear it on reset so two intervals never run together.`,
`**The pieces**
1. **State:** §elapsedSeconds§, starting at 0.
2. **Tick:** §setInterval(fn, 1000)§ adds one second and updates the display.
3. **Format:** hours = §floor(s / 3600)§, minutes = §floor((s % 3600) / 60)§, seconds = §s % 60§, each padded to 2 digits.
4. **Control:** keep the interval id; §clearInterval§ to stop.

**The formatting function (run and verified)**
§§§js
function formatTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map(function pad(n) {
    return String(n).padStart(2, "0");
  }).join(":");
}

formatTime(0);        // "00:00:00"
formatTime(59);       // "00:00:59"
formatTime(61);       // "00:01:01"
formatTime(3661);     // "01:01:01"
formatTime(86399);    // "23:59:59"
§§§

**The timer with start, stop and reset (run and verified with a short interval)**
§§§js
function createTimer(onTick, intervalMs) {
  let elapsedSeconds = 0;
  let timerId = null;

  function start() {
    if (timerId !== null) {
      return;                              // already running: do not start a second interval
    }
    timerId = setInterval(function tick() {
      elapsedSeconds = elapsedSeconds + 1;
      onTick(formatTime(elapsedSeconds));
    }, intervalMs);
  }

  function stop() {
    clearInterval(timerId);
    timerId = null;
  }

  function reset() {
    stop();
    elapsedSeconds = 0;
    onTick(formatTime(0));
  }

  return { start: start, stop: stop, reset: reset };
}

// In the browser, intervalMs is 1000 and onTick updates the page:
const timer = createTimer(function show(text) {
  document.getElementById("display").textContent = text;
}, 1000);
§§§
§§§html
<p id="display">00:00:00</p>
<button onclick="timer.start()">Start</button>
<button onclick="timer.stop()">Stop</button>
<button onclick="timer.reset()">Reset</button>
§§§
Calling §start()§ twice does nothing the second time (the guard); after §stop()§ a new §start()§ continues from the same second; §reset()§ goes back to §00:00:00§.

**Why not just count the callbacks? (the interviewer's follow-up)**
§setInterval§ is **not exact**: each callback can be late, and the delays add up, so a long-running timer **drifts**. For accuracy store the start time and calculate: §elapsedSeconds = Math.floor((Date.now() - startTime) / 1000)§ on every tick; the interval is then only a **trigger** to redraw. Browsers also slow timers in background tabs, which is another reason to use the clock instead of counting.

**Common mistakes**
- Not storing the interval id, so it can never be cleared.
- Calling §start§ twice and getting **two intervals** (the timer runs twice as fast).
- Forgetting §padStart§ and showing §1:5:3§.
- Counting ticks and trusting them for accuracy.
- Not clearing the interval when the component or page is destroyed (a leak).
- Using §setTimeout§ recursion without understanding the same drift problem.

**One-line answer:** keep elapsed seconds, tick with setInterval, format with padStart, keep the id for clearInterval, and compute from Date.now if accuracy matters.`,
          ["Why does setInterval drift, and how do you fix it?", "How do you prevent two intervals from running?", "How would you add lap times?", "How do you clean up the timer in a React or Angular component?", "How would you show days when the hours pass 24?"]),
].map(withCodingTag);

const reactMachineCoding: EntryDef[] = [
        iq("1. React machine coding", "react-machine-coding-autocomplete-debounce", "React machine coding: a search box with debounce and API call (autocomplete)", "Debounce the input, cancel stale requests, handle loading, empty and error states, support the keyboard and ARIA, and test the race conditions.", "HARD", ["Machine coding", "React", "Debounce", "Autocomplete"],
`I build the input as a controlled component, debounce its value with a small hook so the API is called only after typing pauses, fetch inside an effect that aborts the previous request in its cleanup so a slow old response can never overwrite a newer one, show loading, empty and error states, and add keyboard navigation with combobox ARIA attributes. I then demonstrate the protections by turning them off.`,
`**Try it live:** the [autocomplete demo](/examples/react/autocomplete) is exactly this component, with counters and switches that turn the protections off so you can see each bug. The numbers below were measured in it.

**Requirements to clarify first (say these aloud)**
Debounce time (300 ms), minimum characters, keyboard support, how many results, what happens on error and when nothing matches, accessibility, whether to cache results, and whether selecting a value should trigger another search.

**The core: a debounce hook**
§§§tsx
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);               // a new keystroke cancels the pending update
  }, [value, delay]);
  return debounced;
}
§§§

**The fetch effect (cancel stale requests)**
§§§tsx
const query = useDebouncedValue(text.trim(), 300);

useEffect(() => {
  if (query.length === 0) { setResults([]); setStatus("idle"); return; }
  const controller = new AbortController();
  setStatus("loading");
  searchCountries(query, controller.signal)
    .then((found) => { setResults(found); setStatus("done"); })
    .catch((err) => { if (err.name !== "AbortError") setStatus("error"); });   // an abort is not an error
  return () => controller.abort();               // cleanup: runs before the next query's effect, so the old request is cancelled
}, [query]);
§§§
(With §fetch§ you pass §signal§ to §fetch(url, { signal })§. A fake API that honours §signal§ is used in the demo. A simpler alternative to aborting is an §ignore§ flag set in the cleanup, which discards the old response but does not cancel the network call.)

**Measured in the demo (typing key by key, 60 ms apart)**
| Debounce | Cancel stale | Keystrokes | Requests | Cancelled | Result |
|---|---|---|---|---|---|
| ON | ON | 3 ("uni") | **1** | 0 | Results for "uni" |
| OFF | ON | 4 ("unit") | 4 | **3** | Results for "unit" |
| OFF | OFF | 3 ("uni") | 3 | 0 | **Stale:** results for "u" shown while "uni" is in the box (the slower first request answered last) |
That last row is the race condition. Debounce reduces the **number** of requests; cancelling (or ignoring) stale responses makes the **result correct**. You need both.

**Keyboard and accessibility**
- §ArrowDown§ / §ArrowUp§ move the highlight (wrapping), §Enter§ selects it, §Escape§ closes the list. In the test, two ArrowDowns then Enter on "uni" selected "United Kingdom" and closed the list.
- ARIA combobox pattern: the input has §role="combobox"§, §aria-expanded§, §aria-controls§ (the list id), §aria-autocomplete="list"§ and §aria-activedescendant§ (the highlighted option's id); the list has §role="listbox"§ and options §role="option"§ with §aria-selected§.
- Use §onMouseDown={(e) => e.preventDefault()}§ on options so the input does not lose focus before the click registers, and close the list on an outside pointer-down.
- **Choosing an option must not trigger another search** (a ref flag skips it; the test showed the request count unchanged after choosing).

**States to render**
Idle (nothing typed), loading ("Searching…"), results, **empty** ("No matches"), **error** (message with a Retry button; typing "error" in the demo triggers it).

**Improvements to mention (senior)**
- **Caching** recent queries (§Map§ or React Query) so deleting a character does not refetch.
- Use **TanStack Query** with §enabled: query.length > 0§ and the query key (it cancels and dedupes for you).
- **Highlight the matched text**, show recent searches, group results.
- **Minimum length** and trimming; **throttle** versus debounce discussion; handle **IME composition** (§onCompositionStart/End§).
- **Server side:** index, rate limit, limit results, return only needed fields.
- **Virtualise** long lists; **test** with fake timers (§jest.useFakeTimers§) and React Testing Library.
- **StrictMode** runs effects twice in development: this is why the cleanup must abort.

**Common mistakes**
- Calling the API on every keystroke.
- Debouncing but not handling out-of-order responses.
- Storing the debounced function in render (a new one each time, so it never debounces).
- Showing an error for an aborted request.
- No keyboard support, or losing focus when clicking an option.
- Searching again after the user picks an option.

**One-line answer:** debounce the value, abort the previous request in the effect cleanup, handle loading, empty and error states, and implement the combobox keyboard and ARIA pattern.`,
          ["Why do you need both debounce and request cancellation?", "How does the effect cleanup prevent a stale response?", "How would you do this with TanStack Query?", "How do you make it accessible?", "How do you test the debounce?"], ["custom-hooks", "react-useref"]),
        iq("1. React machine coding", "react-machine-coding-infinite-scroll", "React machine coding: infinite scroll", "Use an IntersectionObserver on a sentinel at the end of the list, guard against duplicate requests, handle the end, errors and retry, and mention virtualisation.", "HARD", ["Machine coding", "React", "Infinite scroll", "IntersectionObserver"],
`I render the items plus a sentinel element at the end of the list and observe it with an IntersectionObserver; when the sentinel becomes visible I load the next page using a cursor, guarded by a loading flag so fast scrolling cannot fire duplicate requests. I show loading, error-with-retry and end-of-list states, keep a button as a keyboard fallback, and for very long lists I add virtualisation so the DOM does not grow without limit.`,
`**Try it live:** the [infinite scroll demo](/examples/react/infinite-scroll) is this component, with counters and an option that makes page 3 fail once.

**Why IntersectionObserver (not the scroll event)**
A scroll listener fires dozens of times per second and forces layout reads (§scrollTop§, §getBoundingClientRect§); IntersectionObserver is asynchronous, does not block the main thread, and tells you only when an element enters or leaves a root. Use §rootMargin§ (for example §"100px"§) to start loading a little **before** the end is reached.

**The component (the demo's core, tested)**
§§§tsx
const PAGE_SIZE = 20;

function InfiniteList() {
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [done, setDone] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLLIElement>(null);
  const cursor = useRef(0);                    // where the next page starts (-1 = no more pages)
  const loading = useRef(false);               // blocks duplicate requests
  const statusRef = useRef(status); statusRef.current = status;

  const loadMore = useCallback(async () => {
    if (loading.current || cursor.current === -1) return;
    loading.current = true;
    setStatus("loading");
    try {
      const page = await fetchPage(cursor.current, PAGE_SIZE);        // { items, nextCursor }
      setItems((prev) => [...prev, ...page.items]);
      cursor.current = page.nextCursor ?? -1;
      setDone(page.nextCursor === null);
      setStatus("idle");
    } catch {
      setStatus("error");                      // stop: no automatic retry loop
    } finally {
      loading.current = false;
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && statusRef.current !== "error") void loadMore(); },
      { root: containerRef.current, rootMargin: "100px" },
    );
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => observer.disconnect();       // cleanup on unmount
  }, [loadMore]);

  return (
    <div ref={containerRef} className="h-80 overflow-y-auto">
      <ul>
        {items.map((item) => <li key={item.id}>{item.title}</li>)}
        <li ref={sentinelRef}>
          {status === "loading" && "Loading more…"}
          {status === "error" && <button onClick={() => void loadMore()}>Retry</button>}
          {status === "idle" && done && "You have reached the end."}
        </li>
      </ul>
    </div>
  );
}
§§§

**Measured in the demo (87 items, 20 per page)**
| Action | Items | Requests |
|---|---|---|
| Page opens (the sentinel is already visible, so page 1 loads itself) | 20 | 1 |
| After scrolling to the end four more times | 40, 60, 80, **87** | 2, 3, 4, **5** |
| End of data | "You have reached the end." | stays 5 |
| 60 rapid scroll jumps around the end | 87 | still **5** (no duplicates) |
| Third page forced to fail | error row with Retry, **no automatic retry** while scrolling | Retry loads page 3 (60 items) |

**Design points (what the interviewer looks for)**
- **Why refs:** the observer callback is created once; reading state from it would be stale, so it reads the latest values from refs (§loading§, §statusRef§, §cursor§).
- **Duplicate protection:** a ref flag (not state) is set synchronously, so two observer callbacks in the same frame cannot both start a request.
- **Cursor vs page number:** cursor (or last id) pagination stays correct when items are inserted while scrolling (see the pagination question); page numbers can repeat or skip items.
- **Stop conditions:** a null next cursor means the end; also stop on an empty page.
- **Error handling:** show a retry action; never loop automatically.
- **Accessibility:** a "Load more" button for keyboard and screen-reader users, §aria-live="polite"§ for status text, and keep focus stable when items are appended.
- **Scroll position:** appending items does not move the scroll position; for "load older" (chat), preserve the scroll offset when prepending.
- **Cleanup:** disconnect the observer; ignore results that arrive after unmount.

**Senior improvements**
- **Virtualisation** (§react-window§, TanStack Virtual): thousands of rows in the DOM make scrolling slow and eat memory; render only the visible rows.
- **TanStack Query's §useInfiniteQuery§** handles pages, caching, refetching, deduping and error states.
- **Prefetch** the next page, restore scroll on navigation back, SSR the first page for SEO (infinite scroll hurts SEO and footer access, so offer real pagination links where it matters).
- Add §content-visibility: auto§ or fixed row heights for performance, and measure with the Profiler.

**Common mistakes**
- Using the scroll event without throttling.
- Triggering the same page twice (no loading guard) or looping on errors.
- Reading stale state in the observer callback.
- Offset pagination with changing data.
- Never disconnecting the observer.
- Rendering every item forever (no virtualisation) and ignoring accessibility.

**One-line answer:** observe a sentinel with IntersectionObserver, load the next cursor page behind a loading guard, handle end and errors, keep a button fallback, and virtualise very long lists.`,
          ["Why use IntersectionObserver instead of a scroll listener?", "How do you prevent duplicate page requests?", "Why read refs inside the observer callback?", "How would you keep memory low with 10,000 items?", "How does useInfiniteQuery help?"], ["pagination-offset-vs-cursor-node", "react-useref"]),
        iq("1. React machine coding", "react-machine-coding-usefetch-custom-hook", "React live coding: fetch from an API with a custom hook, handle errors, list the titles, then return only the first item", "A useFetch hook that owns data, loading and error state, aborts stale requests, and takes an optional select function to reshape the result.", "MEDIUM", ["React", "Custom hooks", "Data fetching", "Live coding"],
`Write a §useFetch(url)§ hook that keeps §{data, loading, error}§ in state, calls §fetch§ inside §useEffect§, treats a non-OK status as an error, and aborts the request in the cleanup so a slow old response cannot overwrite a newer one. The component then only renders the three states, and "return only the first item" is a one-line change: an optional §select§ function applied to the JSON before it is stored.`,
`**The task as it was asked in a real interview (Synechron, Frontend/React)**
1. Fetch data from an API. 2. Put it in a custom data-fetching hook. 3. Handle API errors. 4. Display all titles. 5. Change the hook so it returns only the first item.

**Step 1 and 2: the hook (run and tested)**
§§§jsx
import { useEffect, useState } from "react";

export function useFetch(url, { select } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, error: null, loading: true });

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed: " + res.status);   // fetch does NOT reject on 404 or 500
        return res.json();
      })
      .then((json) => setState({ data: select ? select(json) : json, error: null, loading: false }))
      .catch((err) => {
        if (err.name === "AbortError") return;                           // we cancelled it ourselves
        setState({ data: null, error: err.message, loading: false });
      });

    return () => controller.abort();                                     // url changed or unmounted
  }, [url]);                                                             // select: see the note below

  return state;
}
§§§

**Step 3 and 4: show loading, error and the titles**
§§§jsx
function Titles({ url }) {
  const { data, loading, error } = useFetch(url);
  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  return <ul>{data.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}
§§§

**Step 5: return only the first item**
Quick answer in the interview: inside the hook, store §Array.isArray(json) ? json[0] : json§. The better answer keeps the hook generic and lets the caller choose, with the §select§ option shown above:
§§§jsx
const first = (list) => list[0];                  // defined outside the component so it is stable
function FirstTitle({ url }) {
  const { data, loading, error } = useFetch(url, { select: first });
  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  return <h2>{data.title}</h2>;
}
§§§

**What I ran (5 tests with Vitest and React Testing Library, all passed)**
- Shows "Loading..." first, then every title.
- A 500 response shows "Request failed: 500".
- A network failure shows the error message.
- §select§ returns only the first item.
- Changing the url aborts the previous request (its signal is aborted, the new one is not).

**What the interviewer is really checking**
- You know §fetch§ **does not reject on HTTP errors**, so you check §res.ok§.
- You model **three states** (loading, error, data), not just data.
- **Cleanup:** abort on change or unmount, so there is no state update on an unmounted component and no out-of-order overwrite (the race condition).
- The dependency array is right (§[url]§), and you can explain why §select§ is left out: an inline arrow function would change every render and cause an endless refetch. The fixes are a module-level function, §useCallback§, or storing it in a ref.
- You can say what you would improve with more time.

**What to say you would add next**
- Caching and de-duplication, retries, refetch on focus: use **TanStack Query** (§useQuery§) instead of a hand-written hook in a real project.
- A §refetch§ function, a typed generic (§useFetch<T>§), and request headers (auth).
- In Next.js, fetch on the **server** (Server Component) so the client does not need the hook for first load.

**Common mistakes**
- Forgetting §res.ok§ (a 404 page is parsed as data).
- No cleanup, so a slow first response replaces the newer one.
- Putting the object or function in the dependency array and causing an infinite loop.
- Using index as a key, or mutating the array while rendering.
- Setting §loading§ to false only on success, so an error leaves the spinner forever.

**One-line answer:** a hook that returns data, loading and error, checks the status, aborts on cleanup, and reshapes the result through a caller-supplied §select§.`,
          ["Why does fetch not reject on a 404 or 500?", "What bug does AbortController fix in this hook?", "Why is select not in the dependency array, and how would you make it safe?", "How would this change with TanStack Query?", "How would you test this hook?"], ["custom-hooks", "useeffect-cleanup", "react-machine-coding-autocomplete-debounce"]),
        iq("1. React machine coding", "react-machine-coding-timer-start-stop-pause-resume", "React machine coding: a counter with Start, Pause, Resume and Stop buttons that ticks every second", "Keep the count and a status (idle, running, paused) in state, run setInterval in a useEffect that depends on the status, and let the effect cleanup stop the interval on pause, stop and unmount.", "MEDIUM", ["Machine coding", "React", "useEffect", "setInterval", "Timers"],
`I keep two pieces of state, the count and a status of idle, running or paused. A useEffect that depends on the status starts a setInterval when the status is running and returns a cleanup that clears it, so Pause and Stop stop the ticking automatically, Pause keeps the count, Stop resets it to 0, and Resume just sets the status back to running.`,
`**The task:** a counter that starts at 0. **Start** begins counting up every second. **Pause** freezes it, **Resume** continues from the same number, **Stop** resets it to 0.

**Solution (built in the ReactExamples app and run in the browser)**
§§§tsx
import { useEffect, useState } from "react";

type Status = "idle" | "running" | "paused";

export function TimerControls() {
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000); // functional update: never a stale count
    return () => clearInterval(id);                              // runs on pause, stop and unmount
  }, [status]);

  const stop = () => {
    setStatus("idle");
    setSeconds(0);
  };

  return (
    <div>
      <p>{seconds}</p>
      {status === "idle" && <button onClick={() => setStatus("running")}>Start</button>}
      {status === "running" && <button onClick={() => setStatus("paused")}>Pause</button>}
      {status === "paused" && <button onClick={() => setStatus("running")}>Resume</button>}
      <button onClick={stop} disabled={status === "idle" && seconds === 0}>Stop</button>
    </div>
  );
}
§§§
The full component with styling is §apps/ReactExamples/src/examples/TimerControls.tsx§ (route §/examples/timer-controls§, run it with §yarn dev§ in §apps/ReactExamples§).

**How it works, step by step**
1. **Start:** §setStatus("running")§ re-renders; the effect sees §status === "running"§ and starts the interval.
2. **Each tick:** §setSeconds((s) => s + 1)§ re-renders with the next number.
3. **Pause:** the status becomes §"paused"§; React runs the old effect's cleanup (§clearInterval§) before running the effect again, which now returns early. The count stays.
4. **Resume:** the status becomes §"running"§ again; a new interval starts and continues from the kept count.
5. **Stop:** the status goes to §"idle"§ and the count to 0; the cleanup clears the interval.

**What I measured in the browser**
| Action | Count | Status | Buttons |
|---|---|---|---|
| Open the page | 0 | idle | Start, Stop (disabled) |
| Start, wait 3.3 s | 3 | running | Pause, Stop |
| Pause, wait 2.2 s | 3 (frozen) | paused | Resume, Stop |
| Resume, wait 2.2 s | 5 | running | Pause, Stop |
| Stop | 0 | idle | Start, Stop (disabled) |
| Start again, wait 1.2 s | 1 | running | Pause, Stop |

**Why status in state and the interval inside the effect**
- The effect depends on §[status]§, so React starts and stops the interval exactly when the status changes. No manual bookkeeping of "is it running".
- The interval id lives in the effect (a local §const§), so there is nowhere for a stale id to hide. The alternative is keeping the id in a §useRef§ and clearing it in the handlers; it works, but you must remember to clear it in three places and on unmount.
- §setSeconds((s) => s + 1)§ reads the latest count. §setSeconds(seconds + 1)§ would capture the count from the render that created the interval and get stuck at 1.

**Common mistakes**
- **No cleanup:** every Start adds an interval and nothing clears the old one, so the counter speeds up (two intervals, then three).
- **Stale closure:** §setSeconds(seconds + 1)§ inside the interval shows 1, 1, 1.
- **Stop does not reset** because only the interval was cleared, not the count.
- **Starting the interval in the click handler** and losing the id: Pause cannot clear it.
- **Resume restarts from 0** because the reset lives in Start.
- Forgetting §disabled§ rules, so Stop at 0 or Pause when idle does something odd.

**Senior notes**
- **Accuracy:** §setInterval§ ticks drift and are throttled in background tabs. For a real stopwatch, store the start time and the time already elapsed, and compute the display from §Date.now()§ on each tick (tick faster than 1 s, show the floor).
- **A reducer** (§START§, §PAUSE§, §RESUME§, §STOP§, §TICK§) is a good refactor when the rules grow (lap times, limits).
- **Testing:** use fake timers: render, click Start, advance the timers by 3000 ms inside §act§, expect 3; click Pause, advance again, expect it unchanged.
- **Strict Mode:** in development the effect mounts, cleans up and mounts again. It is safe here because the effect returns early when the status is idle and the cleanup always clears what it started.
- **Accessibility:** keep the number in a plain element, give the buttons real text, and avoid announcing every second to screen readers (the demo sets §aria-live="off"§).

**How to answer in an interview**
1. Say the states out loud: count and status (or "running" boolean plus "paused" if you want fewer states, but a status is clearer).
2. Write the effect with cleanup first, then the buttons.
3. Walk through Pause and Resume to show the cleanup does the work.
4. Mention drift, a reducer and a fake-timers test.

**One-line answer:** state for the count and the status, an effect on the status that starts an interval and clears it in its cleanup, a functional update for the count, and Stop resets both.`,
          ["Why is the interval inside useEffect and not in the click handler?", "Why setSeconds((s) => s + 1) and not setSeconds(seconds + 1)?", "How would you make the timer accurate?", "How would you add lap times or a countdown?", "How would you test it?"], ["useeffect-cleanup", "react-useref", "react-usereducer-cart", "timer-hh-mm-ss-with-setinterval"]),
        iq("1. React machine coding", "react-machine-coding-toast-notification-system", "React machine coding: build a Toast notification system (variants, auto-dismiss, queue, positions, dismiss by ref, no app-wide re-renders)", "Keep the toasts in a small external store read with useSyncExternalStore, expose a stable useToast() API through context, give the provider a ref (useImperativeHandle) for programmatic dismissal, and queue toasts beyond a maximum; then only the viewport re-renders when a toast appears.", "HARD", ["Machine coding", "React", "State management", "useSyncExternalStore", "useImperativeHandle", "Performance"],
`I put the toasts in a small store outside React (a list, a waiting queue and the timers) and read it in the viewport with useSyncExternalStore, so adding a toast re-renders only the viewport. The provider exposes a stable useToast() API (show, dismiss, clear) through context, a ref on the provider (useImperativeHandle) allows programmatic dismissal, and toasts beyond the maximum wait in a queue and are promoted as slots free up.`,
`**The task and what each requirement really tests**
| Requirement | What it tests | How it is solved here |
|---|---|---|
| Multiple variants | Props and styling | §variant§ (success, error, info, warning) becomes a class and a role |
| Auto-dismiss | Timers and cleanup | A timer per visible toast, cleared on dismiss; §duration: 0§ means sticky |
| A queue | Data structure | At most §maxVisible§ on screen, the rest wait in a FIFO list and are promoted |
| Custom positioning | Composition | One viewport container per position, in a portal on §document.body§ |
| Dismiss with a ref | §forwardRef§ and §useImperativeHandle§ | §ref.current.dismiss(id)§ and §ref.current.clear()§ |
| No unnecessary re-renders of the app | State architecture | State outside React, a stable context value, subscribe only in the viewport |
The last line of the post matters most: requirements keep **evolving**, so the design must absorb them without a rewrite.

**The solution (run in the browser and type-checked in strict mode)**
§§§tsx
import { createContext, forwardRef, memo, useContext, useImperativeHandle, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type Variant = "success" | "error" | "info" | "warning";
export type Position = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
export interface ToastOptions {
  message: string;
  variant?: Variant;
  duration?: number; // ms; 0 means "stay until dismissed"
  position?: Position;
}
export interface Toast extends Required<ToastOptions> {
  id: number;
}
export interface ToastActions {
  show: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
  clear: () => void;
}

// The toasts live in a small store outside React. Adding a toast re-renders only the components that subscribe to
// the store (the viewport), not the provider's children and not the components that merely call useToast().
function createToastStore(maxVisible = 3) {
  let nextId = 1;
  let visible: Toast[] = [];
  const waiting: Toast[] = []; // the queue: shown when a slot frees up
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  function promote() {
    while (visible.length < maxVisible && waiting.length > 0) {
      const toast = waiting.shift()!;
      visible = [...visible, toast];
      if (toast.duration > 0) timers.set(toast.id, setTimeout(() => dismiss(toast.id), toast.duration));
    }
  }
  function dismiss(id: number) {
    clearTimeout(timers.get(id));
    timers.delete(id);
    const queued = waiting.findIndex((t) => t.id === id);
    if (queued >= 0) waiting.splice(queued, 1);
    visible = visible.filter((t) => t.id !== id);
    promote();
    emit();
  }
  const actions: ToastActions = {
    show(options) {
      const toast: Toast = { id: nextId++, variant: "info", duration: 4000, position: "top-right", ...options };
      waiting.push(toast);
      promote();
      emit();
      return toast.id;
    },
    dismiss,
    clear() {
      waiting.length = 0;
      timers.forEach(clearTimeout);
      timers.clear();
      visible = [];
      emit();
    },
  };
  return {
    actions,
    subscribe: (listener: () => void) => (listeners.add(listener), () => listeners.delete(listener)),
    getSnapshot: () => visible,
  };
}
type Store = ReturnType<typeof createToastStore>;

const StoreContext = createContext<Store | null>(null);

/** Stable for the whole life of the provider: calling it never causes a re-render. */
export function useToast(): ToastActions {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useToast must be used inside <ToastProvider>");
  return store.actions;
}

const ToastItem = memo(function ToastItem({ toast, onClose }: { toast: Toast; onClose: (id: number) => void }) {
  return (
    <div className={§toast toast-\${toast.variant}§} role={toast.variant === "error" ? "alert" : "status"}>
      <span>{toast.message}</span>
      <button type="button" aria-label="Dismiss" onClick={() => onClose(toast.id)}>
        ×
      </button>
    </div>
  );
});

function ToastViewport({ store }: { store: Store }) {
  const toasts = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const positions = [...new Set(toasts.map((t) => t.position))];
  return createPortal(
    <>
      {positions.map((position) => (
        <div key={position} className="toast-viewport" data-position={position}>
          {toasts.filter((t) => t.position === position).map((t) => (
            <ToastItem key={t.id} toast={t} onClose={store.actions.dismiss} />
          ))}
        </div>
      ))}
    </>,
    document.body,
  );
}

export interface ToastHandle {
  dismiss: (id: number) => void;
  clear: () => void;
}

/** The ref gives programmatic control: ref.current.dismiss(id) or ref.current.clear(). */
export const ToastProvider = forwardRef<ToastHandle, { children: ReactNode; maxVisible?: number }>(function ToastProvider(
  { children, maxVisible },
  ref,
) {
  const [store] = useState(() => createToastStore(maxVisible));
  useImperativeHandle(ref, () => ({ dismiss: store.actions.dismiss, clear: store.actions.clear }), [store]);
  return (
    <StoreContext.Provider value={store}>
      {children}
      <ToastViewport store={store} />
    </StoreContext.Provider>
  );
});
§§§

**Using it**
§§§tsx
function SaveButton() {
  const toast = useToast();            // stable: calling it never re-renders this component
  return <button onClick={() => toast.show({ message: "Saved", variant: "success" })}>Save</button>;
}

function App() {
  const toasts = useRef<ToastHandle>(null);
  return (
    <ToastProvider ref={toasts} maxVisible={3}>
      <Page />
      <SaveButton />
      <button onClick={() => toasts.current?.clear()}>Clear all</button>
    </ToastProvider>
  );
}
§§§

**What I measured in the browser**
| Test | Result |
|---|---|
| Add 5 sticky error toasts with §maxVisible = 3§ | 3 visible, 2 waiting in the queue |
| Dismiss one by §ref.current.dismiss(id)§ | Still 3 visible: the next queued toast was promoted |
| §ref.current.clear()§ | 0 visible, queue emptied |
| A success toast with §duration: 600§ | Visible, then gone after the timeout |
| §toast.dismiss(id)§ with the id returned by §show§ | Removed immediately |
| §position: "bottom-center"§ and the default §"top-right"§ | Rendered in separate viewports with §data-position§ set |
| Roles | §status§ for normal toasts, §alert§ for errors |
| **Re-renders** after 5 more toasts | The page content stayed at **1 render** and the component calling §useToast()§ stayed at **1 render** |
| The usual first attempt (toasts in provider state and in the context value) | The consumer component re-rendered **5 times for 5 toasts** (2 renders before, 7 after) |

**Why the store design avoids re-renders**
- The provider's state is a **store object created once**; adding a toast changes the store, not the provider's state, so the provider and its §children§ prop do not re-render.
- The context value is that store and **never changes**, so components that only call §useToast()§ are not subscribed to the toast list.
- Only §ToastViewport§ calls §useSyncExternalStore§, so only it re-renders. Each §ToastItem§ is §memo§-ised with a stable §onClose§.
- The naive version (§useState§ list in the provider, list inside the context value) re-renders every consumer on every toast.

**How the queue works**
§show§ pushes onto §waiting§ and calls §promote§, which moves toasts to §visible§ while there is room and starts the timer **only when a toast becomes visible**, so a queued toast does not time out before the user sees it. §dismiss§ removes it (from the visible list or the queue), clears its timer and promotes the next.

**New requirements and where they fit**
| Requirement | Change |
|---|---|
| Pause the timer on hover | Store the remaining time; add §pause(id)§ and §resume(id)§ to the store; call them from §onMouseEnter§ and §onMouseLeave§ |
| A call from outside React (an axios interceptor) | Export the store as a module singleton and a plain §toast.show()§ function |
| Promise toast (loading, then success or error) | §show§ returns the id; add §update(id, patch)§ |
| De-duplicate identical messages | Look for the same message among visible toasts and restart its timer instead of adding |
| Progress bar | A CSS animation with §animation-duration: duration§ |
| Swipe to dismiss, animations | Keep a §leaving§ state so the exit animation can finish before removal |
| Server rendering (Next.js) | §document.body§ does not exist on the server: render the portal only after mount |
| Limit per position | Group the queue by position |

**Accessibility**
§role="status"§ is polite (announced when the user is idle); §role="alert"§ is assertive, so use it for errors only. Keep the toast in the DOM long enough to read (and let the user pause it), make the close button a real button with a label, respect §prefers-reduced-motion§, and never use a toast as the only place an important message appears.

**Known gaps in this sketch (say them before they ask)**
- The timers are not cleared if the provider unmounts; add a §destroy§ called from an effect cleanup.
- No exit animation, no hover pause, no de-duplication.
- The styling (§.toast§, §.toast-viewport§ and the variants) is plain CSS and not shown.

**Common mistakes**
- Keeping the list in provider state and the list in the context value: every consumer re-renders.
- Starting the timer when the toast is created, so queued toasts expire unseen.
- Not clearing timers on dismiss (a toast removed by the user is "removed" again later).
- A new function for §onClose§ on every render, which defeats §memo§.
- Index keys for toasts that are removed from the middle.
- Rendering the viewport inside a container with §overflow: hidden§ or a lower §z-index§ (use a portal).
- Calling §setState§ of an unmounted component from a stray timer.

**How to answer in the interview**
1. Ask which requirements matter (queue limit, positions, hover pause) and say what you will leave out.
2. Say the design first: a store, a stable context, a viewport that subscribes.
3. Build the store and the hook, then the viewport, then variants and styling.
4. Show the re-render count (React DevTools Profiler) to prove the isolation.

**One-line answer:** keep the toasts and timers in an external store, read it with §useSyncExternalStore§ in the viewport only, provide a stable §useToast()§ API and a provider ref for dismissal, and queue toasts beyond the maximum.`,
          ["Why useSyncExternalStore and not useState in the provider?", "How would you pause a toast while the mouse is over it?", "How would you call toast.show from an axios interceptor?", "Why start the timer when the toast becomes visible and not when it is created?", "How do you test the auto-dismiss?"], ["react-useref", "context-vs-redux-zustand-react-query", "react-find-and-fix-unnecessary-re-renders", "useeffect-cleanup", "memo-usememo-usecallback"]),
        iq("1. React machine coding", "react-machine-coding-otp-input-paste-keyboard", "React machine coding: a 6-box OTP input with paste and keyboard handling", "One array of digits in state and one ref per box; a single fill() function serves typing, paste and SMS autofill, Backspace clears and moves back, the arrows move focus, and onComplete fires when every box has a digit.", "MEDIUM", ["Machine coding", "React", "Forms", "Refs", "Accessibility", "Keyboard"],
`I keep the six digits in one array in state and a ref for each box so I can move focus. One fill(from, text) function handles typing, pasting and SMS autofill (it keeps only digits and spreads them across the boxes), Backspace clears the current box or steps back and clears the previous one, the arrow keys move focus, and an onComplete callback fires when all six boxes have a digit.`,
`**The task:** six boxes, one digit each. Typing moves to the next box. Backspace goes back. Pasting a code fills all the boxes. The code is reported when complete.

**The solution (run in the browser and type-checked in strict mode)**
§§§tsx
import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";

export function OtpInput({ length = 6, onComplete }: { length?: number; onComplete?: (code: string) => void }) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(""));
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => boxes.current[Math.min(Math.max(i, 0), length - 1)]?.focus();

  const commit = (next: string[]) => {
    setDigits(next);
    if (next.every(Boolean)) onComplete?.(next.join(""));
  };

  // One place for typing, pasting and SMS autofill: put the digits into the boxes starting at box §from§.
  const fill = (from: number, text: string) => {
    const incoming = text.replace(/\\D/g, "").slice(0, length - from);
    if (!incoming) return;
    const next = [...digits];
    [...incoming].forEach((d, k) => (next[from + k] = d));
    commit(next);
    focus(from + incoming.length); // the box after the last filled one (clamped to the last box)
  };

  const onChange = (i: number, value: string) => {
    if (value === "") {
      const next = [...digits];
      next[i] = "";
      commit(next);
    } else {
      fill(i, value); // one typed digit, or the whole code autofilled into one box
    }
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (digits[i]) {
        next[i] = ""; // clear this box
        commit(next);
      } else if (i > 0) {
        next[i - 1] = ""; // empty box: go back and clear the previous one
        commit(next);
        focus(i - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fill(i, e.clipboardData.getData("text"));
  };

  return (
    <div className="otp" role="group" aria-label="One-time code">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={§Digit \${i + 1} of \${length}§}
          onChange={(e) => onChange(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={(e) => onPaste(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}
§§§

**What I measured in the browser (events dispatched on the real component)**
| Action | Boxes | Focus |
|---|---|---|
| Type §1§ in box 0 | §1 _ _ _ _ _§ | box 1 |
| Type §2§ in box 1 | §1 2 _ _ _ _§ | box 2 |
| Type the letter §a§ in box 2 | unchanged (rejected) | box 2 |
| Backspace in the **empty** box 2 | box 1 cleared: §1 _ _ _ _ _§ | box 1 |
| ArrowRight, then ArrowLeft | unchanged | box 2, then box 1 |
| Paste §" 987-654 3"§ in box 0 | §9 8 7 6 5 4§ (only six digits fit) | box 5; §onComplete("987654")§ fired once |
| Backspace in the filled last box | last box cleared | box 5 |
| Paste §"12"§ in box 3 | §9 8 7 1 2 _§ | box 5 (after the last filled box) |
| Autofill §"246802"§ into box 0 | §2 4 6 8 0 2§ | box 5; §onComplete("246802")§ |

**Design decisions**
- **One function for three inputs.** Typing a digit, pasting text and an SMS autofill (the whole code arriving in the first box) are all "put these characters starting at box i", so §fill§ strips non-digits, clamps to the remaining boxes and moves focus to the box after the last one filled.
- **Controlled inputs from one array.** The state is the source of truth, so §onComplete§ is derived from it (§every(Boolean)§).
- **Refs for focus.** Focus moves are imperative, so keep a ref array; clamp the index.
- **Backspace is handled in §onKeyDown§, not §onChange§,** because on an empty box no change event fires.
- **§select()§ on focus,** so typing in a filled box replaces its digit instead of appending.
- **Mobile and autofill:** §inputMode="numeric"§ opens the number pad; §autoComplete="one-time-code"§ on the first box lets the OS offer the SMS code. Do **not** use §type="number"§: it drops leading zeros, adds spinners and accepts "e".
- **Accessibility:** a §role="group"§ with a label, and each box labelled "Digit 3 of 6".

**Requirements that tend to be added**
| Requirement | Change |
|---|---|
| Letters and digits | Change the §\\D§ filter to §[^a-z0-9]§ and §inputMode§ to §text§ |
| Mask the code | §type="password"§ on the boxes |
| Error state and shake | An §invalid§ prop that sets §aria-invalid§ and a CSS class |
| Resend code with a countdown | A timer in the parent (the same effect-with-cleanup pattern as a stopwatch) and a §reset()§ via ref |
| Controlled component | Accept §value§ and §onChange§ props and derive the digits from §value.padEnd(length)§ |
| Auto-submit | §onComplete§ already does it; disable the boxes while submitting |
| A different length | The §length§ prop already drives everything |

**An alternative worth mentioning:** a **single** input with large letter-spacing, styled to look like boxes. It gets paste, autofill, the cursor and screen readers right for free, at the cost of less control over per-box styling. Interviewers like hearing the trade-off.

**Common mistakes**
- §type="number"§ and §maxLength="1"§ together with paste: the paste is truncated or blocked.
- No Backspace handling on an empty box, so the user is stuck.
- Moving focus inside §setTimeout§ instead of right after the state update.
- Updating only the current box on paste.
- Not stripping spaces and dashes from the pasted text.
- Forgetting the autofill case (the OS puts all six digits in the first box).
- Firing the completion callback on every keystroke instead of once all boxes are filled.

**One-line answer:** an array of digits in state, a ref per box, one §fill§ function for typing, paste and autofill, Backspace and arrow handling in §onKeyDown§, and §onComplete§ when every box has a digit.`,
          ["How do you handle an SMS autofill that puts all six digits in the first box?", "Why not type=\"number\"?", "How would you make it a controlled component?", "How would you add a resend timer?", "Single input or six inputs: which would you choose?"], ["controlled-vs-uncontrolled", "react-useref", "react-machine-coding-timer-start-stop-pause-resume", "react-synthetic-events"]),
        iq("1. React machine coding", "react-machine-coding-star-rating-half-star", "React machine coding: a star rating component with half-star support", "Render each star as an empty star with a clipped filled star on top whose width is the filled fraction, put two hit areas (left half, right half) on every star, preview on hover, and expose it as an accessible slider with arrow-key support.", "MEDIUM", ["Machine coding", "React", "Components", "Accessibility", "State"],
`Each star is a hollow star with a filled star on top whose width is the filled fraction (0, 0.5 or 1), computed as clamp(value - index). Every star has a left-half and a right-half hit area that preview the value on hover and set it on click, clicking the same value clears it, and the whole control is an accessible slider that also responds to the arrow keys, Home and End.`,
`**The task:** a rating from 0 to 5 in steps of 0.5. Hover previews. Click sets. It works with the keyboard and can be read-only.

**The solution (run in the browser and type-checked in strict mode)**
§§§tsx
import { useState, type KeyboardEvent } from "react";

interface StarRatingProps {
  value: number; // 0 to max, in steps of 0.5
  onChange?: (value: number) => void;
  max?: number;
  readOnly?: boolean;
}

export function StarRating({ value, onChange, max = 5, readOnly = false }: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value; // while hovering, preview the value under the mouse

  const set = (next: number) => onChange?.(Math.min(max, Math.max(0, next)));
  const onKeyDown = (e: KeyboardEvent) => {
    if (readOnly) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") (e.preventDefault(), set(value + 0.5));
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") (e.preventDefault(), set(value - 0.5));
    else if (e.key === "Home") (e.preventDefault(), set(0));
    else if (e.key === "End") (e.preventDefault(), set(max));
  };

  return (
    <div
      role="slider"
      tabIndex={readOnly ? -1 : 0}
      aria-label="Rating"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={§\${value} out of \${max} stars§}
      aria-readonly={readOnly}
      onKeyDown={onKeyDown}
      onMouseLeave={() => setHover(null)}
      style={{ display: "inline-flex" }}
    >
      {Array.from({ length: max }, (_, i) => {
        const fill = Math.min(1, Math.max(0, shown - i)); // this star: 0, 0.5 or 1 filled
        return (
          <span key={i} className="star" style={{ position: "relative", display: "inline-block", cursor: readOnly ? "default" : "pointer" }}>
            <span aria-hidden>☆</span>
            <span className="star-fill" aria-hidden style={{ position: "absolute", left: 0, top: 0, width: §\${fill * 100}%§, overflow: "hidden", color: "#f59e0b" }}>
              ★
            </span>
            {!readOnly &&
              [0.5, 1].map((half) => (
                <span
                  key={half}
                  data-value={i + half}
                  aria-hidden
                  onMouseEnter={() => setHover(i + half)}
                  onClick={() => set(i + half === value ? 0 : i + half)} // clicking the same value clears it
                  style={{ position: "absolute", top: 0, bottom: 0, width: "50%", left: half === 0.5 ? 0 : "50%" }}
                />
              ))}
          </span>
        );
      })}
    </div>
  );
}
§§§

**What I measured in the browser**
| Action | Result |
|---|---|
| Initial | §0§, fills §0% 0% 0% 0% 0%§ |
| Hover the left half of star 3 | Preview fills §100% 100% 50% 0% 0%§; the real value is still §0§ |
| Click it | §2.5§, §aria-valuenow="2.5"§, §aria-valuetext="2.5 out of 5 stars"§ |
| Click the right half of star 4 | §4§, fills §100% 100% 100% 100% 0%§ |
| Click the same value again | cleared to §0§ |
| ArrowRight three times | §1.5§, fills §100% 50% 0% 0% 0%§ |
| ArrowLeft | §1§ |
| End, then ArrowRight at the maximum | §5§, stays §5§ |
| Home | §0§ |

**Why this design**
- **The fill is a number, not a state per star.** §fill = clamp(shown - i, 0, 1)§ gives 1 for stars fully below the value, 0.5 for the half star and 0 above it. The same formula would draw a fraction such as 3.7 as a read-only average (it follows from the formula; I measured the halves).
- **Two hit areas per star** (left half is §i + 0.5§, right half is §i + 1§) make half stars a pure data problem: no mouse-position maths.
- **Overlay, not images:** the filled star is clipped by §width§ and §overflow: hidden§, so there is one glyph per state and it scales with font size. An SVG with a §clipPath§ or two images work too.
- **Hover is separate state** (§hover ?? value§), so the preview never changes the real value and §onMouseLeave§ resets it.
- **Controlled:** the parent owns §value§; the component reports §onChange§.

**Accessibility (the part that gets you the offer)**
- A star rating is a **slider** in meaning: §role="slider"§, §aria-valuemin§, §aria-valuemax§, §aria-valuenow§ and a readable §aria-valuetext§. One tab stop instead of ten buttons.
- **Keyboard:** arrows change by 0.5, Home and End jump, and nothing happens when read-only.
- The hit-area spans are §aria-hidden§ because the slider is the interface; the glyphs are decoration.
- Do not rely on colour alone: the filled and empty shapes differ.

**Requirements that tend to be added**
| Requirement | Change |
|---|---|
| Whole stars only | Use a single hit area per star, or a §precision§ prop (1 or 0.5) |
| Different maximum | §max§ already drives it |
| Read-only average (3.7) | §readOnly§ plus a fractional §value§ |
| Custom icons | Pass the empty and filled icons as props |
| Clear button | §onChange(0)§ |
| Form integration | A hidden §input§ with the value, or controlled by react-hook-form's §Controller§ |
| Right-to-left | Mirror the fill side and the arrow keys |
| Touch devices | The same click targets work; hover simply never fires |

**Common mistakes**
- Storing a boolean per star, which makes half stars awkward.
- Computing the half from the mouse position and the star's bounding box on every move.
- Letting the hover preview overwrite the real value.
- Ten tabbable buttons and no keyboard model.
- Forgetting to reset the hover on §mouseleave§.
- Using the index as a value without the half step, so §value - i§ is wrong.
- No read-only mode for displaying an average.

**One-line answer:** each star is a clipped overlay whose fill is §clamp(value - i, 0, 1)§, two hit areas per star give the half steps, hover is separate preview state, and the whole control is an accessible slider with arrow-key support.`,
          ["How would you show a 3.7 average rating?", "How would you support a precision of 1 instead of 0.5?", "Why is a slider a better role than ten buttons?", "How would you make it work in a form?", "How would you support custom icons?"], ["react-machine-coding-timer-start-stop-pause-resume", "controlled-vs-uncontrolled", "react-machine-coding-otp-input-paste-keyboard"]),
];

/**
 * Coding questions. JavaScript coding questions (output prediction, polyfills, data problems, browser tasks) are
 * their own section in the JavaScript topic; the React machine-coding tasks stay in Coding Round and Machine Coding.
 * All code was run, and the React tasks are built as live demos.
 */
export const codingInterview: CategoryDef[] = [
  {
    slug: "javascript",
    name: "JavaScript",
    description: "",
    sections: [
      questions(
        "JavaScript coding questions: predict the output, implement polyfills, solve data problems and build small browser tasks. Every solution and every output was run.",
        javascriptCodingQuestions,
        "coding-questions",
        "Coding Questions",
      ),
    ],
  },
  {
    slug: "coding-round",
    name: "Coding Round and Machine Coding",
    description: "React machine coding tasks that are built as live demos.",
    sections: [interviewSection("React machine coding: every task is built as a live demo and its solution was run.", reactMachineCoding)],
  },
];

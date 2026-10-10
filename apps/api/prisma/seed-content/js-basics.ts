import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started";
const G2 = "2. Functions and scope";
const G3 = "3. Working with data";
const G4 = "4. Objects and classes";
const G5 = "5. Asynchronous JavaScript";
const G6 = "6. Modules and tooling";
const G7 = "7. JavaScript in the browser";
const G8 = "8. Writing better JavaScript";
const G9 = "9. JavaScript in PrepHub";

/** JavaScript from zero, in learning order. Template-literal examples use \${...} escaped for TypeScript. */
export const jsBasics: CategoryDef[] = [
  {
    slug: "javascript",
    name: "JavaScript",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn JavaScript from the basics, in order, from variables to async code and the browser.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "what-is-javascript", "What is JavaScript?", "The language of the web, now running almost everywhere.", ["Basics"],
`**JavaScript** is a programming language. It started as a way to make web pages interactive and is now used for websites, servers (Node.js), mobile and desktop apps, and tools.

Things worth knowing from day one:
- It is **interpreted by an engine** (V8 in Chrome and Node, SpiderMonkey in Firefox, JavaScriptCore in Safari) that compiles it while it runs.
- It is **dynamically typed**: variables do not have fixed types; values do.
- It is **single-threaded** with an **event loop**: one piece of code runs at a time, and waiting (network, timers) does not block it.
- The standard is called **ECMAScript (ES)**. "ES6 / ES2015" brought the modern features (let, const, classes, arrow functions, promises, modules), and a new version arrives every year.
- It is **not Java**: the name is historical.`, 3),
          lesson(G1, "running-javascript", "Running JavaScript", "The browser console, a script tag, and Node.", ["Basics", "Tooling"],
`Three easy ways to run code:

1. **Browser console**: open DevTools (F12 or Cmd+Option+I) and type code in the Console tab.
2. **A web page**: put a script in HTML.

§§§html
<script type="module" src="app.js"></script>
§§§

3. **Node.js**: run a file from the terminal.

§§§bash
node app.js
§§§

Output with §console.log(value)§. Other useful ones: §console.table(array)§, §console.error()§, §console.time("label")§ / §console.timeEnd("label")§.

Comments: §// one line§ and §/* many lines */§. Statements end with a semicolon (optional, but be consistent), and JavaScript is **case-sensitive** (§name§ and §Name§ are different).`, 3),
          lesson(G1, "variables-let-const-var", "Variables: let, const and var", "Declaring values, and why var is avoided.", ["Variables", "Scope"],
`§§§js
const pi = 3.14159;      // cannot be reassigned
let count = 0;           // can be reassigned
count = count + 1;
var old = "avoid";       // the old way
§§§

- **§const§**: the **binding** cannot be reassigned. It does not make objects immutable: §const list = []; list.push(1)§ is fine.
- **§let§**: for values that change (a counter, an accumulator).
- **§var§**: function-scoped, hoisted and re-declarable: a source of bugs. Do not use it in new code.

Default to **§const§**, and use §let§ only when you reassign. §let§ and §const§ are **block-scoped** (they live inside the nearest §{ }§) and cannot be used before their declaration line (the **temporal dead zone**).

Names: letters, digits, §_§ and §$§, not starting with a digit; use **camelCase** (§userName§), and UPPER_CASE for true constants.`, 4, ["var-let-const", "var-let-const"]),
          lesson(G1, "data-types", "Data types", "Primitives and objects.", ["Types"],
`JavaScript has **seven primitive types** and **objects**.

§§§js
typeof 42;            // "number"   (integers and decimals are the same type)
typeof "hi";          // "string"
typeof true;          // "boolean"
typeof undefined;     // "undefined"  a variable that has no value yet
typeof null;          // "object"     a historical bug: null means "intentionally empty"
typeof 10n;           // "bigint"     integers of any size
typeof Symbol("id");  // "symbol"     a unique key
typeof {};            // "object"     also arrays, dates, functions (typeof fn is "function")
§§§

**Primitives are immutable and compared by value**: §"a" === "a"§. **Objects are compared by reference**: §{} === {}§ is §false§, because they are two different objects. Copying an object variable copies the **reference**, so two variables can point to the same object and a change through one shows in the other.

Check arrays with §Array.isArray(x)§ (not §typeof§).`, 4),
          lesson(G1, "operators-and-coercion", "Operators, truthiness and type coercion", "How JavaScript compares and converts values.", ["Types", "Operators"],
`**Arithmetic**: §+ - * / % **§. **Comparison**: §> < >= <=§. **Logical**: §&& || !§. **Nullish**: §??§.

**Equality**
- §===§ (strict): same type **and** value. Use it by default.
- §==§ (loose): converts types first, giving surprises: §0 == ""§ and §"1" == 1§ are true.

**Truthy and falsy**: in a condition, these are **falsy**: §false§, §0§, §""§, §null§, §undefined§, §NaN§. Everything else is truthy, including §"0"§, §[]§ and §{}§.

§§§js
const name = input || "Guest";       // || falls back on ANY falsy value (0 and "" too)
const port = config.port ?? 3000;    // ?? falls back only on null or undefined
const city = user?.address?.city;    // ?. stops safely if something is null/undefined
§§§

**Coercion** gotchas: §"5" + 1§ is §"51"§ (string concatenation) but §"5" - 1§ is §4§. §NaN !== NaN§: test with §Number.isNaN(x)§.`, 5, ["equality-operators"]),
          lesson(G1, "control-flow", "Conditions and loops", "if, switch, for, while and for...of.", ["Basics", "Control flow"],
`§§§js
if (score >= 90) { grade = "A"; }
else if (score >= 80) { grade = "B"; }
else { grade = "C"; }

const label = isAdmin ? "Admin" : "User";        // ternary: a condition as an expression

switch (day) { case "sat": case "sun": type = "weekend"; break; default: type = "weekday"; }

for (let i = 0; i < 3; i++) { console.log(i); }   // classic loop
for (const item of items) { console.log(item); }  // values of an array, string, Map, Set
for (const key in object) { /* keys of an object: avoid for arrays */ }
while (queue.length > 0) { process(queue.shift()); }
§§§

§break§ leaves a loop; §continue§ skips to the next turn. Prefer **§for...of§** and array methods (§map§, §filter§) over index loops when you can; they read more clearly and avoid off-by-one mistakes.`, 4),

          // ------------------------------------------------------------------ 2. Functions and scope
          lesson(G2, "functions", "Functions", "Declarations, expressions, arrow functions and parameters.", ["Functions"],
`A **function** is a reusable block of code.

§§§js
function add(a, b) { return a + b; }                 // declaration (hoisted: usable before it appears)
const subtract = function (a, b) { return a - b; }; // expression
const multiply = (a, b) => a * b;                    // arrow function (short, and no own this)

function greet(name = "friend", ...rest) {           // default value, rest parameter
  return "Hello " + name + " " + rest.length;
}
§§§

- A function without §return§ returns §undefined§.
- Arguments are **passed by value**; for objects the value is the reference, so a function **can** change an object you pass in.
- Functions are **values**: store them in variables, pass them to other functions (**callbacks**), return them. This is called having **first-class functions**.
- An **IIFE** (§(() => { … })()§) runs immediately; it is mostly historical now that modules and block scope exist.

Keep functions **small and single-purpose**, and prefer returning a value over changing outside variables.`, 4),
          lesson(G2, "scope-and-hoisting", "Scope and hoisting", "Where a variable can be seen, and what \"hoisting\" really means.", ["Scope"],
`**Scope** is the region where a name is visible.

- **Global**: visible everywhere (avoid creating globals).
- **Function scope**: variables declared inside a function (and §var§ anywhere in it).
- **Block scope**: §let§ and §const§ inside §{ }§ (an §if§, a loop).

Lookups go **outward**: a name is searched in the current scope, then the one around it, up to the global one. This chain is the **scope chain**, and inner functions can see outer variables.

**Hoisting**: before running, JavaScript registers declarations. §var§ is hoisted and set to §undefined§; function declarations are hoisted with their body; §let§/§const§ are hoisted but unusable until their line (the **temporal dead zone**: touching them early throws §ReferenceError§).

§§§js
console.log(a);  // undefined (var hoisted)
var a = 1;
console.log(b);  // ReferenceError (TDZ)
let b = 2;
§§§`, 4, ["var-let-const"]),
          lesson(G2, "closures", "Closures", "A function that remembers the variables of the scope it was created in.", ["Closures", "Scope"],
`A **closure** is a function bundled together with the variables from the place where it was defined.

§§§js
function counter() {
  let count = 0;            // lives on after counter() returns
  return () => ++count;     // the inner function "closes over" count
}

const next = counter();
next(); // 1
next(); // 2
§§§

Why it matters:
- **Private state** without classes: nothing outside can touch §count§.
- It powers **callbacks**, **event handlers**, memoization, debounce and React hooks.
- The classic loop bug: with §var§, every callback shares the **same** variable.

§§§js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);   // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);   // 0 1 2  (let makes a new i each turn)
§§§

A closure keeps what it references alive, so holding a big object in one can keep it in memory.`, 5, ["what-is-a-closure"]),
          lesson(G2, "this-keyword-lesson", "The this keyword", "It depends on how a function is called.", ["Functions"],
`§this§ is decided **when a function is called**, not where it is written:

§§§js
const user = { name: "Ada", hi() { return this.name; } };
user.hi();                    // "Ada"   method call: this = user
const f = user.hi;
f();                          // undefined (or error in strict mode): the call has no object
user.hi.call({ name: "Bob" });// "Bob"   call/apply/bind set this explicitly
new Person();                 // this = the new object
§§§

- **Arrow functions have no own §this§**: they use the one from the surrounding code, which makes them ideal for callbacks inside methods.
- §bind§ returns a **new function** with §this§ fixed: §const g = user.hi.bind(user)§.
- In event handlers (§addEventListener§ with a normal function) §this§ is the element.

Classic bug: passing §obj.method§ as a callback loses §this§. Fix with §bind§ or an arrow function.`, 5, ["this-keyword"]),

          // ------------------------------------------------------------------ 3. Working with data
          lesson(G3, "strings-and-templates", "Strings and template literals", "Building and searching text.", ["Strings"],
`§§§js
const name = "Ada";
const msg = \`Hello, \${name}! 2 + 2 = \${2 + 2}\`;       // template literal: interpolation and multi-line text

msg.length;                       // number of characters (UTF-16 units)
msg.toUpperCase();  msg.trim();  msg.slice(0, 5);
msg.includes("Ada");  msg.startsWith("Hello");  msg.indexOf("!");
msg.split(", ");                  // ["Hello", "Ada! 2 + 2 = 4"]
["a", "b"].join("-");             // "a-b"
msg.replaceAll("a", "A");
"5".padStart(3, "0");             // "005"
§§§

**Strings are immutable**: every method returns a **new** string. Compare with §===§. Use **template literals** instead of §+§ concatenation. For user-visible sorting use §localeCompare§, and remember emoji and some letters take **two** UTF-16 units, so §length§ is not always the number of visible characters.`, 4),
          lesson(G3, "numbers-and-math", "Numbers and Math", "Floating point, rounding and parsing.", ["Numbers"],
`All normal numbers are **64-bit floating point**, so decimals are approximate:

§§§js
0.1 + 0.2;                    // 0.30000000000000004
(0.1 + 0.2).toFixed(2);       // "0.30"  (a string!)
Math.round(2.5);  Math.floor(2.9);  Math.ceil(2.1);  Math.trunc(-2.9);
Math.max(1, 5, 3);  Math.min(...list);  Math.abs(-4);  Math.random();   // random: 0 <= x < 1
Number("42");  Number("abc");        // 42, NaN
parseInt("42px", 10);  parseFloat("3.5kg");
Number.isInteger(5);  Number.isNaN(NaN);  Number.MAX_SAFE_INTEGER;
§§§

Rules: **never use floating point for money**; store cents as integers (or use a decimal library). Integers are exact only up to §Number.MAX_SAFE_INTEGER§ (2^53 − 1); use **BigInt** (§123n§) beyond that. §Math.random()§ is **not secure**: use §crypto.getRandomValues()§ for tokens.`, 4),
          lesson(G3, "arrays-and-array-methods", "Arrays and array methods", "map, filter, reduce and friends.", ["Arrays"],
`§§§js
const nums = [3, 1, 2];
nums.push(4);  nums.pop();  nums.unshift(0);  nums.shift();     // change the array (end / start)
nums.length;  nums[0];  nums.at(-1);                            // at(-1) = last item

nums.map((n) => n * 2);                    // [6, 2, 4]   transform each item
nums.filter((n) => n > 1);                 // [3, 2]      keep some
nums.reduce((sum, n) => sum + n, 0);       // 6           fold to one value
nums.find((n) => n > 1);                   // 3           first match (or undefined)
nums.some((n) => n > 2);  nums.every((n) => n > 0);        // booleans
nums.includes(2);  nums.indexOf(2);
[...nums].sort((a, b) => a - b);           // sort needs a compare function for numbers!
nums.flat();  nums.flatMap(fn);  Array.from({ length: 3 }, (_, i) => i);
§§§

Gotchas: **§sort()§ changes the array** and sorts as **strings** by default (§[10, 9, 1].sort()§ gives §[1, 10, 9]§); copy first (§[...arr]§ or §toSorted()§). §map§, §filter§ and §reduce§ do **not** change the original. Do not use §map§ just for side effects: use §forEach§ or §for...of§.`, 5),
          lesson(G3, "objects-and-destructuring", "Objects, destructuring and spread", "Key-value data and the modern syntax around it.", ["Objects"],
`§§§js
const user = { name: "Ada", age: 36, address: { city: "London" } };

user.name;  user["age"];                    // read
user.email = "ada@example.com";             // add / change
delete user.age;                            // remove
"name" in user;  Object.keys(user);  Object.values(user);  Object.entries(user);

const { name, address: { city } = {}, role = "guest" } = user;   // destructuring, with a default
const copy = { ...user, name: "Grace" };                          // spread: shallow copy with a change
const first = [a, b] = [1, 2];                                    // array destructuring
const fn = ({ id, ...rest }) => rest;                             // rest in parameters
§§§

- **Shorthand**: §{ name, age }§ means §{ name: name, age: age }§. **Computed keys**: §{ [key]: value }§.
- Spread and §Object.assign§ make **shallow** copies: nested objects are still shared. For a deep copy use **§structuredClone(obj)§**.
- Optional chaining (§user?.address?.city§) avoids errors on missing data.
- §Object.freeze(obj)§ prevents changes (shallowly).`, 5),
          lesson(G3, "maps-sets-and-weak-collections", "Map, Set and friends", "When a plain object or array is not the right tool.", ["Collections"],
`§§§js
const seen = new Set([1, 2, 2, 3]);   // unique values: {1, 2, 3}
seen.add(4);  seen.has(2);  seen.delete(1);  seen.size;
[...new Set(list)];                    // de-duplicate an array

const ages = new Map();               // key-value pairs, ANY type of key, keeps insertion order
ages.set("Ada", 36);  ages.get("Ada");  ages.has("Bob");  ages.size;
for (const [name, age] of ages) { /* ... */ }
§§§

Use a **Map** instead of an object when keys are not simple strings, when you add and remove keys often, or when you need the size. Use a **Set** for membership checks and uniqueness (§set.has(x)§ is fast).

**WeakMap** and **WeakSet** hold their keys **weakly**: if nothing else references a key object, it can be garbage collected. They are used to attach private data to objects without causing memory leaks.`, 4),
          lesson(G3, "json", "JSON", "Converting data to text and back.", ["JSON"],
`**JSON** is a text format for data, used by almost every API.

§§§js
const text = JSON.stringify({ name: "Ada", tags: ["a", "b"] });   // '{"name":"Ada","tags":["a","b"]}'
const data = JSON.parse(text);                                    // back to an object
JSON.stringify(data, null, 2);                                    // pretty-printed
§§§

- §JSON.parse§ **throws** on invalid text: wrap it in §try/catch§.
- Not preserved: §undefined§, functions, symbols (dropped), §Date§ (becomes a string), §NaN§/§Infinity§ (become §null§), and circular references (throw).
- Keys must be **double-quoted strings**; no comments, no trailing commas.
- Data from outside is **untrusted**: valid JSON does not mean it has the fields you expect. Validate its shape (Zod) before using it.`, 4),
          lesson(G3, "dates-and-time", "Dates and time", "The Date object, and how to avoid its traps.", ["Dates"],
`§§§js
const now = new Date();                       // the current moment
const d = new Date("2026-10-05T09:30:00Z");   // ISO strings are the safe input format
d.toISOString();                              // "2026-10-05T09:30:00.000Z" (always UTC)
d.getTime();                                  // milliseconds since 1970: good for comparing and math
d.toLocaleDateString("en-GB", { dateStyle: "long" });   // formatting for people
Intl.DateTimeFormat("en", { timeZone: "UTC" }).format(d);
§§§

Traps: months are **0-based** (§new Date(2026, 0, 1)§ is January); non-ISO strings parse differently across browsers; local time vs UTC causes off-by-one-day bugs. **Store and send UTC (ISO strings)** and convert to local time only for display. For heavy date work use a library (date-fns, Luxon) or the new **Temporal** API as it becomes available.`, 4),

          // ------------------------------------------------------------------ 4. Objects and classes
          lesson(G4, "prototypes-lesson", "Prototypes and the prototype chain", "How JavaScript objects inherit.", ["Objects", "Prototypes"],
`Every object has a hidden link to another object, its **prototype**. When you read a property that is not on the object, JavaScript looks at the prototype, then the prototype's prototype, until it reaches §null§: the **prototype chain**.

§§§js
const animal = { eats: true, speak() { return "..."; } };
const dog = Object.create(animal);   // dog's prototype is animal
dog.barks = true;
dog.eats;                            // true  (found on the prototype)
Object.getPrototypeOf(dog) === animal;   // true
dog.hasOwnProperty("eats");          // false (own properties only)
§§§

Arrays get §map§ from §Array.prototype§; functions get §call§ from §Function.prototype§. Methods defined on a prototype are **shared**, not copied for every object, which is memory-efficient.

§class§ syntax (next lesson) is a cleaner way to write the same mechanism.`, 5, ["prototypes-lesson"]),
          lesson(G4, "classes", "Classes", "Blueprints for objects, with inheritance.", ["Classes", "OOP"],
`§§§js
class Animal {
  #energy = 10;                          // private field: only usable inside the class
  static count = 0;

  constructor(name) { this.name = name; Animal.count++; }
  speak() { return this.name + " makes a sound"; }
  get energy() { return this.#energy; }  // getter: read like a property
}

class Dog extends Animal {
  constructor(name) { super(name); }     // must call super() before using this
  speak() { return super.speak() + ": woof"; }
}

const d = new Dog("Rex");
d.speak();   // "Rex makes a sound: woof"
§§§

- Classes are **syntax over prototypes**: §typeof Dog§ is §"function"§.
- §#name§ is **truly private**; a leading underscore is only a convention.
- Methods that use §this§ lose it when passed as callbacks; use arrow-function fields or §bind§.
- Prefer **composition** (objects that use other objects) over deep inheritance trees.`, 5),
          lesson(G4, "iterators-and-generators", "Iterators and generators", "How for...of works, and functions that can pause.", ["Iterators"],
`An **iterable** is anything §for...of§, spread (§[...x]§) and destructuring can loop over (arrays, strings, Map, Set). It provides a §[Symbol.iterator]()§ method returning an **iterator**: an object with §next()§ giving §{ value, done }§.

A **generator** function (§function*§) writes an iterator the easy way: §yield§ pauses it and hands out a value.

§§§js
function* range(from, to) {
  for (let i = from; i < to; i++) yield i;
}
[...range(0, 3)];        // [0, 1, 2]

function* ids() { let id = 1; while (true) yield id++; }   // an infinite sequence is fine: it is lazy
§§§

Generators are **lazy**: values are produced only when asked for. **Async generators** (§async function*§ with §for await§) read streams of asynchronous data, such as paginated API results.`, 4),

          // ------------------------------------------------------------------ 5. Asynchronous JavaScript
          lesson(G5, "call-stack-and-async", "The call stack and why async exists", "One thing at a time, and what to do about waiting.", ["Async", "Event Loop"],
`JavaScript runs on **one thread** with a **call stack**: calling a function pushes a frame; returning pops it. Only the top frame runs.

If a call takes a long time (a big loop), **nothing else can happen**: the page freezes, a server stops answering. So slow things (network, timers, files) are **not done on the stack**: the environment does them in the background and later schedules a **callback** when they finish.

§§§js
console.log("1");
setTimeout(() => console.log("2"), 1000);   // handed off; the stack is free again
console.log("3");
// 1 3 2
§§§

This style of programming (start something, handle the result later) is **asynchronous**. JavaScript evolved three tools for it: **callbacks**, **promises** and **async/await**. The next lessons cover them, and the **event loop** that makes it all work.`, 4),
          lesson(G5, "the-event-loop", "The event loop", "How a single-threaded language handles many things at once.", ["Event Loop", "Async"],
`JavaScript runs one piece of code at a time on the **call stack**. Everything that waits (timers, network, files) is handed to the environment, and when it finishes its callback is queued.

1. Run the code on the call stack until it is empty.
2. Run **all** microtasks (promise callbacks, §queueMicrotask§).
3. Run **one** macrotask (§setTimeout§, I/O, UI events), then go back to step 2.

§§§js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");
// A D C B
§§§

Microtasks always run before the next macrotask, which is why §C§ beats §B§. A microtask that keeps scheduling microtasks **starves** timers and rendering. In a browser the page can only repaint when the stack is empty, so long synchronous work freezes the UI.`, 6, ["explain-the-event-loop", "explain-the-event-loop"]),
          lesson(G5, "js-callbacks", "Callbacks", "Passing a function to be called later.", ["Async", "Functions"],
`A **callback** is a function passed to another function to be called when something happens.

§§§js
function loadUser(id, callback) {
  setTimeout(() => callback(null, { id, name: "Ada" }), 500);   // pretend this is a network call
}

loadUser(1, (err, user) => {
  if (err) return console.error(err);
  console.log(user.name);
});
§§§

Not all callbacks are async: §array.map(fn)§ calls §fn§ synchronously. Async callbacks are used by timers, events and older APIs.

The problem: dependent steps nest deeper and deeper (**callback hell**), and each level must handle errors by hand. Promises solve both.`, 3),
          lesson(G5, "js-promises", "Promises", "An object for a value that arrives later.", ["Async", "Promises"],
`A **promise** is **pending**, then either **fulfilled** (with a value) or **rejected** (with an error). It never changes after that.

§§§js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

wait(500)
  .then(() => fetch("/api/user"))     // returning a promise makes the chain wait for it
  .then((res) => res.json())
  .then((user) => console.log(user))
  .catch((err) => console.error(err)) // handles a rejection anywhere above
  .finally(() => console.log("done"));
§§§

Combinators: §Promise.all§ (all succeed, or the first failure), §Promise.allSettled§ (every outcome), §Promise.race§ (first to settle), §Promise.any§ (first success).

A promise starts working **as soon as it is created**. A rejection nobody handles becomes an **unhandled rejection**, which crashes modern Node.`, 5, ["promises-vs-async-await", "promises-vs-async-await"]),
          lesson(G5, "js-async-await", "async and await", "Asynchronous code that reads like normal code.", ["Async", "Promises"],
`§§§js
async function showUser(id) {
  try {
    const res = await fetch("/api/users/" + id);     // pauses THIS function, not the page
    if (!res.ok) throw new Error("HTTP " + res.status);
    const user = await res.json();
    return user.name;                                 // an async function always returns a promise
  } catch (err) {
    console.error("Failed:", err);
  }
}

const [a, b] = await Promise.all([loadA(), loadB()]);   // run independent calls together
§§§

- §await§ works on any promise; it can only be used inside an §async§ function (or at the top level of an ES module).
- **Do not await in a loop** for independent work: it makes the calls run one after another.
- Forgetting §await§ gives you a promise instead of the value, and the error escapes your §try/catch§.
- §fetch§ only rejects on network failure; **a 404 or 500 still resolves**, so check §res.ok§.`, 5, ["promises-vs-async-await"]),
          lesson(G5, "timers", "Timers", "setTimeout, setInterval and their traps.", ["Async", "Timers"],
`§§§js
const id = setTimeout(() => console.log("later"), 1000);   // once, after about 1 s
clearTimeout(id);                                           // cancel it

const tick = setInterval(() => console.log("tick"), 1000); // repeatedly
clearInterval(tick);
§§§

- The delay is a **minimum**: the callback runs when the stack is free, so it can be late.
- §setTimeout(fn, 0)§ means "after the current code and all microtasks", not "now".
- Always **clear** intervals and timeouts you no longer need (a classic leak), for example when a component is removed.
- For repeated work whose duration varies, schedule the next §setTimeout§ when the previous run ends instead of using §setInterval§, so runs never overlap.
- In browsers, use §requestAnimationFrame§ for animations.`, 3),
          lesson(G5, "fetch-api", "Talking to servers with fetch", "Requests, responses, JSON and errors.", ["Async", "HTTP"],
`§§§js
const res = await fetch("/api/posts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Hello" }),
  credentials: "include",           // send cookies (for same-site APIs)
});

if (!res.ok) throw new Error("Request failed: " + res.status);
const post = await res.json();      // or res.text(), res.blob()
§§§

- §fetch§ returns a promise that **resolves for any HTTP response**, including 404 and 500. Always check §res.ok§.
- It **rejects** only for network errors.
- **Cancel** a request with an §AbortController§: §const c = new AbortController(); fetch(url, { signal: c.signal }); c.abort();§.
- From a different **origin** the server must allow it with **CORS** headers.
- Build query strings with §new URLSearchParams({ q: "js" })§ so values are encoded.`, 5),
          lesson(G5, "js-error-handling", "Error handling", "try/catch, custom errors and what to do with them.", ["Errors"],
`§§§js
try {
  JSON.parse(text);
} catch (err) {
  if (err instanceof SyntaxError) showMessage("That is not valid JSON");
  else throw err;                      // do not swallow what you cannot handle
} finally {
  cleanup();                           // always runs
}

class ValidationError extends Error {
  constructor(message, field) { super(message); this.name = "ValidationError"; this.field = field; }
}
throw new ValidationError("Email is required", "email");

throw new Error("Could not save", { cause: originalError });   // keep the original as the cause
§§§

- Throw **Error objects** (they carry a stack trace), never strings.
- §try/catch§ catches **synchronous** errors and errors from an **awaited** promise, but not errors in a callback that runs later.
- Distinguish **expected failures** (bad input: tell the user) from **bugs** (log them; fix the code).
- In a browser, §window.onerror§ and §unhandledrejection§ are the last safety net for reporting.`, 4),

          // ------------------------------------------------------------------ 6. Modules and tooling
          lesson(G6, "js-modules", "Modules", "Split code into files with import and export.", ["Modules"],
`§§§js
// math.js
export const PI = 3.14159;
export function add(a, b) { return a + b; }
export default function subtract(a, b) { return a - b; }

// app.js
import subtract, { add, PI } from "./math.js";     // default import, then named imports
import * as math from "./math.js";                  // everything as one object
const { heavy } = await import("./heavy.js");       // dynamic import: loaded when needed
§§§

- A module has **its own scope**: nothing leaks into globals unless exported.
- Modules run **once** and are cached; imports are **live bindings**, and are **static** (analysable by tools, which enables tree-shaking).
- In the browser use §<script type="module">§; in Node use §.mjs§ or §"type": "module"§.
- Prefer **named exports**: they are easier to refactor and auto-import than default exports.
- The older Node style is **CommonJS** (§require§ / §module.exports§).`, 4),
          lesson(G6, "js-tooling", "Tooling: npm, bundlers, linters and TypeScript", "What a modern JavaScript project uses.", ["Tooling"],
`- **npm / yarn / pnpm**: install libraries from the registry (§package.json§ lists them, the lockfile pins exact versions).
- **Bundlers and dev servers** (**Vite**, webpack, esbuild): combine modules, compile modern syntax for older browsers, minify, and give hot reload.
- **ESLint**: finds bugs and enforces rules. **Prettier**: formats code so nobody argues about style.
- **TypeScript**: JavaScript plus **types**, checked before running. Types disappear when compiled, so data from outside still needs run-time validation.
- **Testing**: Vitest or Jest; Playwright for end to end.
- **Browser DevTools**: breakpoints, network tab, performance profiler.

Learn the language first; add tools one at a time when you feel the need for them.`, 3),

          // ------------------------------------------------------------------ 7. JavaScript in the browser
          lesson(G7, "dom-basics", "The DOM", "Finding and changing elements on the page.", ["Browser", "DOM"],
`The **DOM** is the browser's live tree of the page. JavaScript reads and changes it.

§§§js
const title = document.querySelector("h1");              // first match (CSS selector)
const items = document.querySelectorAll(".item");        // all matches (a NodeList)

title.textContent = "Hello";                             // set text (safe)
title.classList.add("active");  title.classList.toggle("hidden");
title.setAttribute("aria-label", "Page title");  title.dataset.id = "7";
title.style.color = "red";                               // inline style (prefer classes)

const li = document.createElement("li");
li.textContent = "New item";
document.querySelector("ul").append(li);
§§§

**Security:** use §textContent§ for user text. §innerHTML§ with untrusted input is the classic **XSS** hole; if you must insert HTML, sanitize it first.

DOM changes are expensive when repeated: batch them, or build a fragment and insert once. Frameworks like React exist to manage this for you.`, 5),
          lesson(G7, "dom-events", "Events, bubbling and delegation", "Reacting to clicks, typing and more.", ["Browser", "Events"],
`§§§js
button.addEventListener("click", (event) => {
  event.preventDefault();          // stop the default action (a link navigating, a form submitting)
  console.log(event.target);       // the element that was actually clicked
});
button.removeEventListener("click", handler);   // needs the same function reference
§§§

**Bubbling:** an event fires on the target and then **travels up** through its parents. **Capturing** is the downward phase before it. §event.stopPropagation()§ stops it.

**Event delegation:** one listener on a parent handles all its children, including ones added later.

§§§js
list.addEventListener("click", (e) => {
  const row = e.target.closest("li[data-id]");
  if (row) select(row.dataset.id);
});
§§§

It uses less memory and works for dynamic lists. Common events: §click§, §input§, §change§, §submit§, §keydown§, §focus§/§blur§, §scroll§ (throttle it), §DOMContentLoaded§.`, 5),
          lesson(G7, "browser-storage", "Storing data in the browser", "localStorage, sessionStorage, cookies and IndexedDB.", ["Browser", "Storage"],
`- **§localStorage§**: key-value strings, kept until cleared. Good for preferences (a theme).
- **§sessionStorage§**: the same, but gone when the tab closes.
- **Cookies**: small, sent to the server with **every request**; the right place for login sessions (with §HttpOnly§, §Secure§, §SameSite§).
- **IndexedDB**: a real database for larger structured data and offline apps.

§§§js
localStorage.setItem("theme", "dark");
localStorage.getItem("theme");                       // "dark" (always a string, or null)
localStorage.setItem("user", JSON.stringify(user));  // objects must be serialised
§§§

**Security:** any script on the page can read §localStorage§, so **never store tokens or secrets there**: an XSS bug would leak them. Wrap access in §try/catch§ because it can be blocked (private mode).`, 4),
          lesson(G7, "browser-apis", "Useful browser APIs", "Observers, clipboard, geolocation and more.", ["Browser"],
`The browser provides many APIs beyond the DOM:

- **IntersectionObserver**: know when an element enters the screen (lazy loading, infinite scroll) without scroll listeners.
- **ResizeObserver** and **MutationObserver**: react to size and DOM changes.
- **History API / URL**: change the address without reloading (single-page apps).
- **Clipboard** (§navigator.clipboard.writeText§), **Geolocation**, **Notifications**: need the user's permission.
- **Web Workers**: run heavy JavaScript on another thread so the page stays responsive.
- **Service Workers**: offline support and caching.
- **WebSocket / Server-Sent Events**: live updates.
- **Intl**: formatting dates, numbers and plurals for any locale.

Check support before using a newer API, and always provide a fallback.`, 4),

          // ------------------------------------------------------------------ 8. Writing better JavaScript
          lesson(G8, "functional-programming-basics", "Functional programming basics", "Pure functions, higher-order functions and composition.", ["Functional"],
`Ideas that make code easier to reason about and test:

- **Pure function**: the same inputs always give the same output and it changes nothing outside. §add(a, b)§ is pure; one that edits a global is not.
- **Immutability**: create new values instead of changing old ones (§[...list, item]§, §{ ...obj, a: 1 }§).
- **Higher-order function**: takes or returns a function (§map§, §filter§, §reduce§, a debounce wrapper).
- **Composition**: build big behaviour from small functions.

§§§js
const compose = (...fns) => (x) => fns.reduceRight((acc, fn) => fn(acc), x);
const slug = compose((s) => s.replaceAll(" ", "-"), (s) => s.toLowerCase(), (s) => s.trim());
slug("  Hello World ");   // "hello-world"

const add = (a) => (b) => a + b;      // currying: one argument at a time
const add5 = add(5);  add5(3);        // 8
§§§

You do not need to be dogmatic: keep the **core logic pure** and push side effects (network, storage, DOM) to the edges.`, 5),
          lesson(G8, "memoization-debounce-throttle", "Memoization, debounce and throttle", "Three closures every developer writes.", ["Performance", "Closures"],
`§§§js
function memoize(fn) {                          // remember results for the same input
  const cache = new Map();
  return (arg) => (cache.has(arg) ? cache.get(arg) : cache.set(arg, fn(arg)).get(arg));
}

function debounce(fn, ms) {                     // run only after a pause in calls
  let id;
  return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), ms); };
}

function throttle(fn, ms) {                     // run at most once per interval
  let last = 0;
  return (...args) => { const now = Date.now(); if (now - last >= ms) { last = now; fn(...args); } };
}
§§§

- **Memoize** pure, expensive functions (limit the cache size to avoid a leak).
- **Debounce** search-as-you-type and window resizing: wait until the user stops.
- **Throttle** scroll and pointer-move handlers: keep a steady rate.

All three work because a **closure** keeps §cache§, §id§ and §last§ alive between calls.`, 4, ["debounce-vs-throttle", "debounce-a-search-box"]),
          lesson(G8, "memory-and-garbage-collection", "Memory and garbage collection", "How memory is freed, and how leaks happen.", ["Memory", "Performance"],
`JavaScript manages memory for you. A **garbage collector** frees values that are **no longer reachable** from the running program (from globals and the call stack).

Leaks happen when you keep a reference you no longer need:
- **Forgotten timers and listeners** (an §addEventListener§ or §setInterval§ never removed).
- **Growing caches or arrays** with no limit.
- **Closures** that capture big objects.
- **Detached DOM nodes** still referenced from JavaScript.
- Accidental **globals**.

Find them with the DevTools **Memory** tab (heap snapshots: compare before and after). Fix by cleaning up when done (§removeEventListener§, §clearInterval§, §AbortController§), bounding caches, and using **WeakMap/WeakSet** for metadata attached to objects.`, 4),
          lesson(G8, "modern-javascript-features", "Modern JavaScript at a glance", "Features from recent years worth knowing.", ["Modern JS"],
`A quick tour of things that make today's code shorter and safer:

- **ES2015**: §let§/§const§, arrow functions, classes, template literals, destructuring, spread/rest, modules, promises, §Map§/§Set§.
- **ES2017–2020**: §async/await§, §Object.entries§, §?.§ optional chaining, §??§ nullish coalescing, §BigInt§, §Promise.allSettled§.
- **ES2021–2022**: §??=§ and §||=§, §replaceAll§, §Array.prototype.at§, private class fields (§#x§), top-level §await§, §Object.hasOwn§.
- **ES2023–2024**: non-mutating array methods §toSorted§, §toReversed§, §with§, §findLast§; §Object.groupBy§; §structuredClone§; §Promise.withResolvers§.
- **Strict mode** (§"use strict"§; automatic in modules and classes) turns silent mistakes into errors.

Check support (caniuse, your Node version) before relying on the newest ones, and let a build step handle older browsers.`, 4),
          lesson(G8, "writing-testable-javascript", "Testing and writing clean code", "Small functions, clear names, and tests that protect you.", ["Testing", "Clean code"],
`Habits that pay off quickly:

- **Small, single-purpose functions** with clear names (§getActiveUsers§, not §process§).
- **Avoid shared mutable state**; pass data in and return data out.
- **Early returns** instead of deep nesting; **named constants** instead of magic numbers.
- **Handle errors** deliberately and **validate inputs** at the edges.

Tests make change safe:

§§§js
import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "./slugify.js";

test("slugify lowercases and joins with dashes", () => {
  assert.equal(slugify("Hello World"), "hello-world");
});
§§§

Test **behaviour** (inputs and outputs), not implementation. Pure functions are the easiest to test, which is another reason to keep logic pure.`, 4),

          // ------------------------------------------------------------------ 9. JavaScript in PrepHub
          lesson(G9, "prephub-javascript-in-practice", "PrepHub: JavaScript ideas in real code", "Where the lessons above show up in this project.", ["Basics"],
`The ideas you just learned are in PrepHub's code:

- **ES modules and TypeScript**: every file uses §import§/§export§; the API's relative imports end in §.js§ because the compiler does not rewrite paths.
- **async/await and promises**: every request handler is async; independent calls run with §Promise.all§; errors travel to one global handler.
- **Closures**: the §asyncHandler§ wrapper, middleware factories (§authorize("entry.edit")§) and the debounce hook all keep values alive in closures.
- **Optional chaining and nullish coalescing**: reading permissions and optional fields safely (§user?.role.name ?? "none"§).
- **Destructuring and spread**: building new state objects instead of mutating them (immutability in React state).
- **Map and Set**: grouping entries by their group heading for the side panel.
- **Higher-order functions**: sorting a table with a comparator, filtering and mapping rows.
- **JSON**: every API response; validated with Zod because types disappear at run time.`, 4),
          lesson(G9, "prephub-debounce-and-sorting", "PrepHub: debounce and table sorting", "Two small pieces of logic, built from the basics.", ["Closures", "Functions"],
`**Debounced search.** The search box keeps the typed text in state at once, but only updates the URL after the visitor pauses typing. The hook is the debounce idea from the closures lesson, expressed with React: a timer is set when the value changes and **cleared** if it changes again before the delay ends.

**Click-to-sort tables.** A column click picks a **comparator** function: numbers compare by subtraction, text with §localeCompare§ (numeric aware), and empty values always sort last. The rows are **copied** before sorting (§[...rows].sort(…)§) because §sort§ mutates the array, and React state must never be mutated. A third click clears the sort and returns to the server's order.

Both are good practice exercises: write them yourself, then compare.`, 4, ["debounce-vs-throttle"]),
        ],
      },
    ],
  },
];

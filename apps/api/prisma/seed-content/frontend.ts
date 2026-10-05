import { q, questions, type CategoryDef } from "./types.js";

/** More JavaScript, React and Next.js questions. They are merged into the categories that already exist. */
export const frontend: CategoryDef[] = [
  {
    slug: "javascript",
    name: "JavaScript",
    description: "",
    sections: [
      questions("Questions you are likely to be asked, with answers you can say out loud.", [
        q("this-keyword", "How does the this keyword work?", "It is decided by how a function is called, not where it is written.", "MEDIUM", ["Scope", "Functions"],
`§this§ is set **at call time**:

- §obj.method()§ → §this§ is §obj§.
- A plain call §fn()§ → §undefined§ in strict mode (global object otherwise).
- §new Fn()§ → the new object.
- §fn.call(x)§ / §apply§ / §bind§ → whatever you pass.
- **Arrow functions** have no own §this§; they use the one from where they were defined, which is why they suit callbacks.

Classic bug: passing §obj.method§ as a callback loses §this§. Fix with §bind§ or an arrow function.`,
          ["What do call, apply and bind do?", "Why does an arrow function not work as an object method that needs this?"]),
        q("hoisting-and-tdz", "What is hoisting, and what is the temporal dead zone?", "Declarations are known before the code runs; let and const cannot be used until their line.", "MEDIUM", ["Scope"],
`Before running, JavaScript registers declarations in the scope.

- §var§ is hoisted and set to §undefined§.
- Function declarations are hoisted **with their body**.
- §let§ / §const§ are hoisted but uninitialised: touching them before the declaration throws a §ReferenceError§. That gap is the **temporal dead zone**.

Prefer §const§ by default, §let§ when you reassign, and avoid §var§.`),
        q("equality-operators", "== vs ===", "Loose equality converts types first; strict equality does not.", "EASY", ["Basics"],
`§===§ compares value **and** type. §==§ first converts types, giving surprises like §0 == ""§ and §null == undefined§ (both true).

Use §===§ everywhere. The one common exception: §x == null§ checks for both §null§ and §undefined§ in one go.`),
        q("prototypes", "Explain prototypal inheritance", "Objects delegate missing properties to another object, their prototype.", "HARD", ["Objects"],
`Every object has a hidden link to another object, its **prototype**. When you read a property that is not on the object, JavaScript follows the link, then the next one, until it finds it or reaches §null§: the **prototype chain**.

§class§ is syntax on top of this: methods live on §Class.prototype§ and instances link to it. That is why methods are shared, not copied per instance.

§Object.create(proto)§ makes an object with a chosen prototype; §Object.getPrototypeOf(obj)§ reads it.`,
          ["Difference between __proto__ and prototype?", "How does instanceof work?"]),
        q("promise-combinators", "Promise.all vs allSettled vs race vs any", "Four ways to wait for several promises.", "MEDIUM", ["Async", "Promises"],
`- **all**: resolves with every result; **rejects at the first failure**.
- **allSettled**: waits for all and reports each outcome; never rejects.
- **race**: settles as soon as the first one settles (success or failure).
- **any**: resolves with the first **success**; rejects only if all fail.

Use §all§ for things that must all work, §allSettled§ for "try everything and report", §race§ for timeouts.`),
        q("microtask-output-order", "What is the output order of setTimeout, a promise and sync code?", "Sync first, then microtasks, then timers.", "HARD", ["Event Loop", "Async"],
`§§§js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
§§§

Output: **1, 4, 3, 2**. The call stack runs the synchronous lines (1, 4). Then the **microtask queue** (promise callbacks) is emptied (3). Only then does the loop take a **macrotask** such as the timer (2).`,
          [], ["explain-the-event-loop"]),
        q("debounce-vs-throttle", "Debounce vs throttle", "Wait for a pause, or allow at most one call per interval.", "EASY", ["Performance", "Closures"],
`**Debounce** delays the call until the user has stopped for N ms (search-as-you-type). **Throttle** lets a call through at most once per N ms (scroll or resize handlers).

Both are small closures around a timer.`, [], ["debounce-a-search-box"]),
      ]),
    ],
  },
];

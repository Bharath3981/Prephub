import { iq, interviewSection } from "./interview.js";
import type { CategoryDef } from "./types.js";

/** JavaScript interview questions (rewritten, run and verified; replaces the earlier short set). */
export const jsInterview: CategoryDef[] = [
  {
    slug: "javascript",
    name: "JavaScript",
    description: "",
    sections: [
      interviewSection("JavaScript interview questions with tested examples and answers you can say out loud.", [
        iq("1. Language fundamentals", "what-is-a-closure", "What is a closure, and where would you use one?", "A function bundled with the variables of the scope where it was created, kept alive after that scope ends.", "MEDIUM", ["Closures", "Scope"],
`A closure is a function together with the variables of the scope where it was created, so the function can still read and change those variables after the outer function has returned. I use closures for private state, callbacks and event handlers that need context, and for patterns like memoization, debounce and once; the traps are the var-in-a-loop bug and holding large objects alive.`,
`**What it is**
- Every function remembers the **lexical environment** (the variables visible where it was written) that existed when it was created. That remembered environment, plus the function, is the closure.
- It is not special syntax: **every function in JavaScript is a closure**. It only becomes interesting when the function **outlives** the scope that created it.
§§§js
function createCart() {
  let items = [];                  // private: nothing outside can touch it
  return {
    add: (item) => items.push(item),
    count: () => items.length,
  };
}
const cart = createCart();
cart.add("shoe");
cart.count();        // 1      cart.items is undefined: the array is only reachable through the closures
§§§
After §createCart()§ returns, its scope would normally be thrown away. But §add§ and §count§ still reference §items§, so the engine keeps it alive. Each call creates a **separate** environment, so two carts never share state.

**Why it matters**
- **Private state without classes** (encapsulation, the module pattern).
- **Function factories:** configuration remembered by a returned function (partial application, currying, §withPrefix("[WARN] ")§).
- The mechanism behind **callbacks, event handlers, timers, promise §.then§, memoization, debounce and throttle, and React hooks**.

**How it works**
1. A function stores a hidden reference to the scope it was defined in.
2. A variable lookup goes from the function's own scope outwards along the **scope chain** to the global scope.
3. Variables stay in memory as long as a function that references them is reachable; then they can be garbage collected.

**Where to use it (all run and verified)**
§§§js
const once = (fn) => { let done = false, result; return (...a) => (done ? result : ((done = true), (result = fn(...a)))); };
const init = once(() => { console.log("init ran"); return 42; });
init(); init();                       // "init ran" printed once, both calls return 42

const memoize = (fn) => { const cache = new Map(); return (x) => cache.has(x) ? cache.get(x) : (cache.set(x, fn(x)), cache.get(x)); };
let computed = 0; const square = memoize((x) => (computed++, x * x));
square(4); square(4); square(5);      // computed === 2: the repeat was served from the cache
§§§
- **Debounce** keeps a timer id in a closure (see the debounce question).
- **React:** each render's functions close over that render's props and state, which is why §setInterval(() => console.log(count), 1000)§ inside §useEffect(..., [])§ keeps logging the first count (a **stale closure**). Fix with a functional update, correct dependencies, or a ref.

**The classic loop bug**
§§§js
const withVar = []; for (var i = 0; i < 3; i++) withVar.push(() => i);
const withLet = []; for (let j = 0; j < 3; j++) withLet.push(() => j);
withVar.map((f) => f());   // [3, 3, 3]   one shared i, which is 3 when the callbacks finally run
withLet.map((f) => f());   // [0, 1, 2]   let creates a new binding per iteration
§§§
The old fix was an IIFE capturing §i§ as a parameter; today use §let§.

**Memory**
- A closure keeps its captured variables alive. A long-lived closure that references a big array or DOM node keeps it in memory: forgotten listeners, timers that are never cleared and ever-growing caches are the usual leaks. Remove listeners, clear timers, use §WeakMap§ for object-keyed caches.

**Common mistakes**
- Expecting a closure to **copy** a value: it captures the **variable**, so later changes are visible.
- The var loop bug; stale closures in React.
- Thinking only returned functions are closures: a callback passed to §setTimeout§ is one too.

**In my own words (to remember it):** a closure is a function together with its scope. It happens when there is a function inside another function: the inner function keeps access to the outer function's variables, even after the outer function has finished. Code outside cannot read or change those variables; only the inner function can, so they are private.

**Precision points:** the variables are private to the outside world, not "only inside the function" in the sense of one call: the inner function (and any sibling closures) keeps them alive and shares them between calls. A nested function is the usual way to *see* a closure, but every function is a closure over the scope it was written in (even a top-level one closes over module and global variables); it matters when the inner function **outlives** the outer call (returned, stored, or passed as a callback). And the closure holds the **variable**, not a copy of its value.

**Common slips to avoid:** the word is *closure*, not "closer"; "inside a function inside a function" is how it is formed, not the definition (the definition is function + remembered scope); and privacy comes from the outside having no reference, not from a language keyword.

**One-line answer:** a closure is a function bundled with its surrounding variables, used for private state, callbacks, factories and caching.`,
          ["Can closures cause memory leaks? How do you avoid them?", "What is the output of the var loop example, and three ways to fix it?", "How would you implement debounce, once or memoize?", "How are React hooks related to closures?", "What is the difference between scope and closure?"], ["var-let-const", "debounce-vs-throttle"]),
        iq("1. Language fundamentals", "execution-context-lexical-environment-scope-chain", "What are the execution context, the lexical environment and the scope chain?", "An execution context is the environment a piece of code runs in; its lexical environment holds the variables and a link to the outer one; the scope chain is those links followed outwards.", "MEDIUM", ["Execution context", "Lexical environment", "Scope", "Closures"],
`An execution context is the environment JavaScript creates to run code (one for the whole program and one for every function call), and it holds the variables, the value of this and a link to its outer environment. The lexical environment is that variable storage plus a reference to the environment where the code was written, and following those references from inner to outer is the scope chain used to look up every name.`,
`**What each word means**
| Term | Plain meaning | When it is created |
|---|---|---|
| **Execution context** | The "room" where code runs: its variables, §this§, and a link to the outside | Once for the program (global), then once **per function call** |
| **Lexical environment** | The variables of one scope (name to value) **plus a reference to the outer scope**. "Lexical" means decided by **where the code is written** | One per execution context, and one per block that declares §let§ or §const§ |
| **Scope chain** | The chain of lexical environments linked by their outer references. A name is searched from the inside outwards | Fixed when a function is **created**, not when it is called |

**How they fit together**
1. When a function is **called**, JavaScript creates an execution context for it and pushes it on the **call stack**; when the function returns, the context is popped.
2. Creating it has two phases. **Creation:** the variables are set up (§var§ starts as §undefined§, function declarations are ready with their body, §let§ and §const§ exist but cannot be used yet) and the outer link is set. **Execution:** the code runs line by line.
3. The outer link of a function's environment points to the environment **where the function was written**. That is the scope chain.
4. Looking up a name walks the chain: current scope, then the next one out, up to the global scope. The first match wins (**shadowing**); no match throws a §ReferenceError§.

**The scope chain in code (run and verified)**
§§§js
const planet = "Earth";                  // outermost scope

function outer() {
  const country = "India";               // outer's scope

  function inner() {
    const city = "Hyderabad";            // inner's scope
    console.log(city);                   // found in inner
    console.log(country);                // not in inner: found in outer
    console.log(planet);                 // not in inner or outer: found outside
  }

  inner();
}
outer();                                 // Hyderabad, India, Earth

try { console.log(galaxy); } catch (error) { console.log(error.name + ": " + error.message); }
// ReferenceError: galaxy is not defined
§§§

**Lexical, not dynamic**
§§§js
const name = "outer";

function show() { return name; }         // written next to the outer name

function run() {
  const name = "inner";
  return show();                         // called where name is "inner"
}

run();                                   // "outer": the chain is decided by where show is WRITTEN
§§§
If JavaScript used **dynamic scope** (looking where the function is called from) this would return §"inner"§. It does not; that is why a closure keeps working after the outer function has returned.

**What exists before the code runs (the creation phase)**
§§§js
function demo() {
  console.log(a);                        // undefined: var is created first, its value comes later
  console.log(hello());                  // "hi": a function declaration is hoisted with its body
  try { console.log(b); } catch (e) { console.log(e.name); }   // ReferenceError: let is in the temporal dead zone
  var a = 1;
  let b = 2;
  function hello() { return "hi"; }
}
demo();
§§§
"Hoisting" is just this creation phase: names are registered before execution, but only §var§ and function declarations are usable early.

**Where closures come from**
A function keeps a hidden reference to the lexical environment where it was created. That reference is what keeps §items§ alive in §createCart()§: the function is called later, in a new execution context whose outer link still points to the old environment. **A closure is a function plus its saved lexical environment.**

**Real-time example**
In PrepHub's API, §authorize("entry.edit")§ is a function that returns a middleware. The returned function is called later, for each request, in its own execution context, but it finds §required§ (the permission list) by walking the scope chain to the environment where it was created. Each route gets its own §required§ list, and nothing global is shared.

**Try it live**
Five small programs (a search box, a leading debounce for a double click, auto-save with cancel, using the latest value, and the common mistake) are on the Examples page: JavaScript, Debouncing (§/examples/javascript/debouncing§). The throttle side (scroll events, throttle vs debounce on the same events, a refresh button limited to one request per second, and the mistakes) is on JavaScript, Throttling (§/examples/javascript/throttling§).

**Common mistakes**
- Thinking scope is decided by where a function is **called**; it is decided by where it is **written**.
- Confusing the **call stack** (who called whom, at run time) with the **scope chain** (who is written inside whom).
- Believing §let§ and §const§ are not hoisted; they are created early but cannot be used until their line (the temporal dead zone).
- Thinking a block does not create a scope: §let§ and §const§ are block-scoped, §var§ is not.
- Assuming a function's variables disappear when it returns; they stay if an inner function still references them.

**One-line answer:** every call gets an execution context; its lexical environment holds the variables and points to the outer environment, and following those pointers outwards is the scope chain.`,
          ["What is the difference between the call stack and the scope chain?", "What does the creation phase do, and how does it explain hoisting and the temporal dead zone?", "Why would this code return \"outer\" and not \"inner\"? (the lexical scope example)", "How does a closure relate to the lexical environment?", "What is shadowing, and how do you read the outer variable when it is shadowed?"]),
        iq("1. Language fundamentals", "prototypes-and-the-prototype-chain", "What are prototypes and the prototype chain? How do new, Object.create and class relate to them?", "Every object links to another object, its prototype, and a missing property is looked up along that chain; new, Object.create and class are three ways to set the link.", "MEDIUM", ["Prototypes", "Prototype chain", "Inheritance", "Classes", "new", "Object.create"],
`Every JavaScript object has a hidden link to another object, its prototype. When a property is not found on the object itself, the engine looks on its prototype, then on that object's prototype, and so on up the prototype chain until it reaches null; that is how objects share methods and how inheritance works. new, Object.create and class are three ways to set that link, and class is only syntax over the same mechanism.`,
`**What it is**
- Every object has an internal link called **[[Prototype]]** that points to another object or to §null§. You read it with §Object.getPrototypeOf(obj)§ (the older §obj.__proto__§ does the same).
- **Reading** a property: the engine checks the object itself, then its prototype, then the prototype's prototype, until it finds the name or reaches §null§ (then the result is §undefined§). This walk is the **prototype chain**.
- **Writing** a property always creates (or changes) an **own** property of the object. It never changes the prototype.

**Why it exists**
Methods can live in **one place** and be shared by every object linked to it, instead of copying them into each object. It is also how inheritance works without copying: a child object simply links to its parent object.

**Lookup in code (run and verified): default settings**
§§§js
const defaultSettings = { theme: "light", pageSize: 20, language: "en" };

const userSettings = Object.create(defaultSettings);   // the prototype is the defaults
userSettings.theme = "dark";                           // the user's own choice

userSettings.theme;                                    // "dark"   found on userSettings itself
userSettings.pageSize;                                 // 20       not own, found on the defaults
Object.hasOwn(userSettings, "pageSize");               // false    inherited, not copied

defaultSettings.pageSize = 50;                         // change a default later ...
userSettings.pageSize;                                 // 50       ... everyone who did not override it sees it
delete userSettings.theme;                             // userSettings.theme is "light" again
§§§

**prototype versus __proto__ (the classic confusion)**
| | What it is | Where it lives |
|---|---|---|
| **§[[Prototype]]§** (read with §Object.getPrototypeOf§ or §__proto__§) | The link from an object to its prototype | On **every object** |
| **§Constructor.prototype§** | The object that **new** will use as the link for instances | Only on **functions** |

§§§js
function ApiClient(baseUrl, token) {
  this.baseUrl = baseUrl;                    // data: one copy per client
  this.token = token;
}
ApiClient.prototype.buildRequest = function buildRequest(path) {   // method: stored once, shared
  return { url: this.baseUrl + path, headers: { Authorization: "Bearer " + this.token } };
};

const publicApi = new ApiClient("https://api.example.com", "token-1");
const adminApi = new ApiClient("https://admin.example.com", "token-2");

Object.getPrototypeOf(publicApi) === ApiClient.prototype;   // true
ApiClient.prototype.constructor === ApiClient;              // true
publicApi.buildRequest === adminApi.buildRequest;           // true: one function, shared
§§§

**What new does, step by step**
1. Create an empty object.
2. Set its [[Prototype]] to §Constructor.prototype§.
3. Call the constructor with §this§ set to that object.
4. If the constructor returns an object, use it; otherwise return the new object.
§§§js
function myNew(Constructor, ...args) {
  const object = {};
  Object.setPrototypeOf(object, Constructor.prototype);
  const result = Constructor.apply(object, args);
  return (typeof result === "object" && result !== null) ? result : object;
}
§§§

**Inheritance with prototypes: custom errors**
§§§js
function AppError(message, statusCode) {
  this.name = "AppError"; this.message = message; this.statusCode = statusCode;
}
AppError.prototype = Object.create(Error.prototype);       // an AppError is an Error
AppError.prototype.constructor = AppError;                 // repair the constructor property

function NotFoundError(resource) {
  AppError.call(this, resource + " not found", 404);       // run the parent constructor
  this.name = "NotFoundError";
}
NotFoundError.prototype = Object.create(AppError.prototype);
NotFoundError.prototype.constructor = NotFoundError;

function toResponse(error) {
  return error instanceof AppError ? error.statusCode + " " + error.message : "500 Something went wrong";
}
toResponse(new NotFoundError("Entry"));                    // "404 Entry not found"
toResponse(new Error("database is down"));                 // "500 Something went wrong"
// chain: error -> NotFoundError.prototype -> AppError.prototype -> Error.prototype -> Object.prototype -> null
§§§

**class is syntax over the same thing: repositories**
§§§js
class Repository {
  constructor(name, rows) { this.name = name; this.rows = rows; }
  findById(id) { return this.rows.find(function match(row) { return row.id === id; }); }
}
class UserRepository extends Repository {
  constructor(rows) { super("users", rows); }
  findById(id) {
    const user = super.findById(id);                       // reuse the parent's method
    return user ? { id: user.id, name: user.name } : null;  // never expose the password hash
  }
}

typeof Repository;                                                  // "function": a class is a function
Object.hasOwn(Repository.prototype, "findById");                    // true: methods live on the prototype
Object.getPrototypeOf(UserRepository.prototype) === Repository.prototype;   // true: extends links the prototypes
Object.getPrototypeOf(UserRepository) === Repository;               // true: statics are inherited too
§§§
What §class§ adds: methods are non-enumerable, the body is strict, calling the class without §new§ throws, §super§ works, and private fields (§#x§) are not on the prototype. The runtime model is still prototypes.

**Built-ins use it everywhere**
- An array is §arr -> Array.prototype -> Object.prototype -> null§. That is why §[1,2].map§ and §[1,2].toString§ both work.
- A function is §fn -> Function.prototype -> Object.prototype -> null§ (that is where §call§, §apply§ and §bind§ come from).
- §Object.create(null)§ gives an object with **no prototype**: no inherited keys, which makes it a safe dictionary.

**Checking and listing**
| Tool | Looks at |
|---|---|
| §obj.x§ | Own **and** inherited (walks the chain) |
| §"x" in obj§ | Own **and** inherited |
| §Object.hasOwn(obj, "x")§ | **Own** only |
| §Object.keys(obj)§ | Own enumerable only |
| §for (k in obj)§ | Own **and** inherited enumerable |
| §a instanceof F§ | Whether §F.prototype§ is somewhere on a's chain |
| §F.prototype.isPrototypeOf(a)§ | The same, without a constructor call |

**Applications**
- **Sharing methods** (memory): one function on the prototype instead of a copy per object.
- **Inheritance** and **class hierarchies**, including custom errors (§class NotFoundError extends AppError§).
- **Delegation:** an object that forwards what it does not know to another (§Object.create§).
- **Polyfills and shims:** adding a missing method to a built-in prototype so older environments behave like newer ones (done carefully and only if absent).
- **Mixins:** copying methods onto a prototype (§Object.assign(Class.prototype, mixin)§).
- **Dictionaries and safe maps:** §Object.create(null)§ (or a §Map§) so user-supplied keys like §"constructor"§ or §"toString"§ are plain data and not inherited functions.
- **Libraries and frameworks:** plugin systems (jQuery's §$.fn§ is a prototype), and the reason every object has §toString§ and §hasOwnProperty§.

**Real-time example (PrepHub)**
The API defines §AppError extends Error§ and subclasses such as §NotFoundError§ and §ForbiddenError§. When one is thrown, the error middleware checks §err instanceof AppError§ and uses its status code. That check works because §instanceof§ walks the prototype chain: §NotFoundError.prototype -> AppError.prototype -> Error.prototype§. The same is true of §err instanceof Error§ for every error.

**Common mistakes**
- Putting **mutable data** (an array or object) on a prototype: every instance shares it. Methods go on the prototype, data goes in the constructor.
- Confusing §__proto__§ (an object's link) with §prototype§ (the property of a function used by §new§).
- Forgetting §new§ with a constructor function: §this§ becomes §undefined§ (strict) or the global object.
- Using arrow functions as prototype methods or constructors: they have no own §this§ and no §.prototype§, so §new§ fails.
- Changing built-in prototypes carelessly (§Array.prototype.last = ...§): it can clash with future features and shows up in §for...in§.
- Reassigning a prototype after creating instances: existing instances keep the old link.
- Using §for...in§ without §Object.hasOwn§ and being surprised by inherited keys.
- Replacing §Constructor.prototype§ and forgetting to restore §constructor§.
- Overusing §Object.setPrototypeOf§ on hot objects: engines optimise objects by their shape, so changing it late is slow.

**One-line answer:** every object has a hidden link to a prototype; lookups walk that chain, so objects share behaviour without copying, and §new§, §Object.create§ and §class§ are three ways to set the link.`,
          ["What is the difference between __proto__ and prototype?", "What exactly does the new operator do?", "How does instanceof work, and when can it give a surprising answer?", "What is the difference between Object.create(proto) and new Constructor()?", "Why should methods go on the prototype and data in the constructor?", "Is a JavaScript class the same as a class in Java? What does it compile down to?", "What does Object.create(null) give you, and when is it useful?"]),
        iq("1. Language fundamentals", "prototypal-inheritance-in-javascript", "How does prototypal inheritance work in JavaScript? How do you implement it and when would you not use it?", "An object inherits by linking to another object; lookups walk that link, so a child reuses and overrides the parent's behaviour without copying it.", "MEDIUM", ["Inheritance", "Prototypes", "Classes", "super", "Composition", "Object.create"],
`In JavaScript an object inherits from another object: it holds a link to its prototype, and a property that is not found on the object is looked up along that link, so a child reuses the parent's methods and overrides them by defining the same name closer in the chain. You implement it with a constructor and Object.create(Parent.prototype), with class and extends (the same thing in nicer syntax), or by delegating with Object.create(object); and I prefer composition when the relationship is not a clear is-a.`,
`**What it is**
- **Classical** inheritance (Java, C#): a class is a blueprint, and a subclass is a new blueprint copied from a parent blueprint.
- **Prototypal** inheritance (JavaScript): there are only objects. An object gets behaviour from **another live object** through its prototype link. Nothing is copied; the lookup goes up the chain each time.
- §class§ in JavaScript is syntax that sets up those same prototype links.

| | Classical (Java style) | Prototypal (JavaScript) |
|---|---|---|
| Building block | Classes | Objects |
| How a child gets behaviour | Copied into the subclass at compile time | Looked up through the prototype link at run time |
| Change the parent later | Needs a rebuild; existing objects unchanged | Existing children see the change at once |
| Multiple parents | Usually not allowed | One prototype, but mixins can copy more in |

**Four ways to implement it**
1. **Constructor + Object.create** (the original way, what §class§ does underneath)
§§§js
function Payment(amount) { this.amount = amount; }
Payment.prototype.fee = function fee() { return 0; };
Payment.prototype.total = function total() { return this.amount + this.fee(); };

function CardPayment(amount) { Payment.call(this, amount); }       // run the parent constructor
CardPayment.prototype = Object.create(Payment.prototype);          // link the chains
CardPayment.prototype.constructor = CardPayment;                   // repair the constructor property
CardPayment.prototype.fee = function fee() { return this.amount * 0.02; };   // override

new CardPayment(100).total();                                      // 102
// chain: instance -> CardPayment.prototype -> Payment.prototype -> Object.prototype -> null
§§§
2. **class and extends**
§§§js
class Notifier {
  send(user, message) { return this.deliver(user, this.format(user, message)); }
  format(user, message) { return "Hello " + user.name + ", " + message; }
  deliver() { throw new Error(this.constructor.name + " must implement deliver()"); }
}
class SmsNotifier extends Notifier {
  format(user, message) { return super.format(user, message).slice(0, 40); }   // reuse, then adjust
  deliver(user, text) { return "SMS to " + user.phone + ": " + text; }
}
§§§
3. **Delegation with Object.create(object)**: no constructors, no classes, just one object delegating to another.
§§§js
const baseContext = { log: function log(m) { console.log("[" + this.requestId + "] " + m); } };
const context = Object.create(baseContext);        // context delegates to baseContext
context.requestId = "req-1";
context.log("handled");                            // [req-1] handled
§§§
4. **Mixins**: copy reusable methods onto a prototype with §Object.assign(Target.prototype, mixin)§ when behaviour does not fit a single parent.

**Overriding and calling the parent**
- A child overrides a method by defining the same name **closer** in the chain; the lookup stops at the first match.
- With §class§, §super.method()§ calls the parent version. With constructors, call it explicitly: §Parent.prototype.method.call(this)§.
- Inside a method, §this§ is the **instance**, so §this.fee()§ chooses the most specific version (the base method works for every child).

**What §class§ gives you over constructor functions**
- §extends§ sets both chains for you (instances **and** statics), §super§ works, and the parent constructor must run before §this§ is used.
- Methods are non-enumerable and the body is strict; calling a class without §new§ throws.
- It is the same prototype mechanism, so §instanceof§ and the chain behave identically.

**When not to use inheritance: composition**
Inheritance models **is-a**. When the relationship is "has a" or "can do", combine small pieces instead. A hierarchy that has to represent every combination (a logged CSV exporter, a logged JSON exporter, a cached logged CSV exporter ...) explodes; wrapping does not:
§§§js
function withLogging(exporter, label) {
  return {
    export: function loggedExport(rows) {
      console.log(label + ": exporting " + rows.length + " rows");
      return exporter.export(rows);
    },
  };
}
withLogging(createJsonExporter(), "json").export(rows);
§§§
Rule of thumb: prefer **composition**, use inheritance for a shallow, stable is-a relationship (one or two levels), and keep subclasses honest: a child must be usable wherever the parent is.

**Real-time example (PrepHub)**
The API has §AppError extends Error§ and §NotFoundError§, §ForbiddenError§, §ConflictError§ extending §AppError§. The error middleware checks §err instanceof AppError§ and reads its status code, so a controller just throws §new NotFoundError("Entry")§. A shallow hierarchy with one shared behaviour is the case where inheritance is the right tool. The permission checks (§authorize(...)§) are **not** inheritance: they are small functions composed into the route.

**Common mistakes**
- **§Child.prototype = new Parent()§**: the parent's per-instance data (arrays, objects) lands on the shared prototype and every child shares it. Use §Object.create(Parent.prototype)§ and §Parent.call(this)§.
- Forgetting to **call the parent constructor**: the fields it sets are missing (§this.history§ is §undefined§).
- Forgetting to restore §constructor§ after replacing §prototype§.
- Using §this§ before §super()§ in a class constructor: ReferenceError.
- **Deep hierarchies** and "inheriting to reuse code" when there is no real is-a relationship; use composition.
- Putting mutable data on a prototype (shared by all instances).
- Overriding a method and changing its meaning so the child can no longer stand in for the parent.
- Extending built-ins (§Array§, §Error§) without checking the pitfalls; extending §Error§ is fine and common, extending §Array§ often is not.

**One-line answer:** a child object delegates to its prototype, so it reuses and overrides behaviour without copying; use constructors with Object.create, class with extends, or plain delegation, and prefer composition when it is not a true is-a relationship.`,
          ["What is the difference between classical and prototypal inheritance?", "Why use Object.create(Parent.prototype) instead of new Parent() for the child prototype?", "How do you call a parent method from an overriding method, with and without class?", "What does super do, and why must it run before this in a derived constructor?", "Composition vs inheritance: when would you choose each?", "How does instanceof work with inheritance?", "How is a mixin different from inheritance?"]),
        iq("1. Language fundamentals", "property-descriptors-freeze-seal-defineproperty", "What are property descriptors? What is the difference between Object.defineProperty, Object.freeze and Object.seal?", "A descriptor holds a property's settings (value, writable, enumerable, configurable); defineProperty sets them for one property, seal and freeze lock a whole object.", "MEDIUM", ["Property descriptors", "Object.defineProperty", "Object.freeze", "Object.seal", "Immutability"],
`Every property has a descriptor, a small object with its value and three switches: writable (can the value change), enumerable (does it show in loops, Object.keys and JSON) and configurable (can it be deleted or redefined), or a getter and setter instead of a value. Object.defineProperty sets those switches on one property, Object.seal stops adding and deleting, and Object.freeze also stops changing values, all shallowly.`,
`**What a descriptor is**
Read it with §Object.getOwnPropertyDescriptor(obj, "name")§:
§§§js
const user = { name: "Asha" };
Object.getOwnPropertyDescriptor(user, "name");
// { value: 'Asha', writable: true, enumerable: true, configurable: true }
§§§

| Attribute | When it is off |
|---|---|
| **writable** | The value cannot be changed (assignment fails) |
| **enumerable** | Skipped by §for...in§, §Object.keys§, spread and §JSON.stringify§ (still readable) |
| **configurable** | Cannot be deleted, and its attributes cannot be changed (with one exception: a writable value can still be set, and §writable§ can be turned **off** once) |
| **get / set** | Instead of §value§ and §writable§ an accessor runs functions on read and write |

**Defaults matter**
- A property created by **assignment or an object literal** has all three switches **on**.
- A property created with **§Object.defineProperty§** has every switch you do not mention **off**.
§§§js
Object.defineProperty(user, "id", { value: 101 });
Object.getOwnPropertyDescriptor(user, "id");
// { value: 101, writable: false, enumerable: false, configurable: false }
Object.keys(user);          // [ 'name' ]   id is hidden
user.id = 202;              // TypeError in strict mode, silently ignored otherwise
§§§

**Hiding a field (enumerable: false)**
§§§js
const account = { id: 7, email: "asha@example.com" };
Object.defineProperty(account, "passwordHash", { value: "x9f2c1...", enumerable: false, writable: true, configurable: true });

account.passwordHash;               // still readable by our code
JSON.stringify(account);            // {"id":7,"email":"asha@example.com"}   never leaks into a response
{ ...account };                     // spread copies enumerable properties only
Object.getOwnPropertyNames(account) // lists it: hidden, not private
§§§

**Getters and setters (accessor properties)**
§§§js
Object.defineProperty(item, "quantity", {
  enumerable: true,
  get: function getQuantity() { return this._quantity; },
  set: function setQuantity(value) {
    if (!Number.isInteger(value) || value < 1) throw new RangeError("quantity must be at least 1");
    this._quantity = value;
  },
});
§§§
Leave out §set§ to make a computed, read-only property.

**preventExtensions vs seal vs freeze**
| | Add a property | Delete a property | Change a value | What it does |
|---|---|---|---|---|
| normal object | yes | yes | yes | |
| §Object.preventExtensions§ | **no** | yes | yes | Stops new properties |
| §Object.seal§ | **no** | **no** | yes | + every property becomes non-configurable |
| §Object.freeze§ | **no** | **no** | **no** | + every data property becomes non-writable |

- Check with §Object.isExtensible§, §Object.isSealed§, §Object.isFrozen§.
- All three are **shallow**: nested objects and arrays stay changeable unless you freeze them too (a recursive §deepFreeze§).
- Accessor properties are not made read-only by §freeze§ (a setter can still run and change other state).
- A frozen object cannot be unfrozen.

**Strict mode decides whether a blocked change throws**
In sloppy mode a blocked write or delete is **silently ignored**. In strict mode (ES modules, classes, §"use strict"§) it throws a §TypeError§. Array methods such as §push§ on a frozen array throw in both. This is why a frozen object can look "broken" in old code and be caught in new code.

**defineProperty vs freeze: which tool**
- **§defineProperty§**: one property, any combination of switches, getters and setters.
- **§freeze§ / §seal§**: the whole object in one call, for constants, configuration and state.

**Where it is used (real work)**
- **Constants and enums:** §Object.freeze({ PENDING: "pending", SHIPPED: "shipped" })§ so nobody changes them at run time.
- **Configuration** loaded at start-up: freeze it so no module can modify shared settings.
- **Immutable state** in React and Redux: a frozen state cannot be mutated in place, so you copy with spread and unchanged parts are shared.
- **Hiding internals:** non-enumerable fields (hashes, tokens, caches) so they never reach §JSON.stringify§ or logs.
- **Computed and validated properties** with getters and setters.
- **Library internals:** class methods are non-enumerable for exactly this reason.

**Real-time example (PrepHub)**
The list of permissions in §config/permissions.ts§ is a fixed object. TypeScript's §as const§ makes it read-only at **compile time** only; the compiled JavaScript can still be changed at run time. §Object.freeze§ is the run-time guard. Likewise, an Express error response must not include internal fields, and a non-enumerable property is one way to keep them out of §JSON.stringify§.

**Common mistakes**
- Believing §freeze§ is deep.
- Using §const§ to mean immutable: it protects the variable, not the object.
- Forgetting that §defineProperty§ defaults are **false** (the property comes out hidden and read-only).
- Relying on a non-enumerable property for secrecy: §Object.getOwnPropertyNames§ and direct access still see it.
- Not testing in strict mode and missing silent failures.
- Expecting a copy (§{...frozen}§ or §Object.assign§) to be frozen: copies are normal objects.
- Freezing an object inside a hot loop or freezing huge structures at every update.
- Trying to freeze a class instance and then having its constructor or methods set fields later.

**One-line answer:** a descriptor holds a property's value and its writable, enumerable and configurable switches; defineProperty sets them on one property, seal blocks adding and deleting, and freeze also blocks changing, all shallowly.`,
          ["What are the defaults when you use defineProperty, and why does that surprise people?", "What is the difference between const, Object.freeze and Object.seal?", "How do you make an object deeply immutable?", "What happens when you change a frozen object in strict and non-strict mode?", "What is an accessor property, and when would you use one?", "How does enumerable: false affect JSON.stringify, Object.keys and spread?", "How would you make the PrepHub permissions list safe from changes at run time?"]),
        iq("1. Language fundamentals", "map-set-weakmap-weakset-vs-objects-and-arrays", "Map, Set, WeakMap and WeakSet: what are they and when do you prefer them over objects and arrays?", "Map is a key-value store with any key type, Set holds unique values, and the Weak versions hold objects without keeping them alive.", "MEDIUM", ["Map", "Set", "WeakMap", "WeakSet", "Garbage collection", "Collections"],
`A Map stores key-value pairs where the key can be any value and the order is kept, a Set stores unique values with fast lookup, and WeakMap and WeakSet do the same for objects only while holding them weakly, so they never stop the garbage collector from freeing those objects. I choose a Map when the keys are dynamic or not strings, a Set for uniqueness and membership checks, and a Weak collection for data that must live and die with an object, such as private data or a per-object cache.`,
`**The four in one table**
| | Holds | Keys / values | Iterable, §size§ | Keeps objects alive |
|---|---|---|---|---|
| **Map** | key-value pairs | **any** key type; insertion order | yes | yes |
| **Set** | unique values | any value; insertion order | yes | yes |
| **WeakMap** | key-value pairs | keys must be **objects** | **no**, no §size§, no §clear§ | **no** (weak) |
| **WeakSet** | unique objects | objects only | **no** | **no** (weak) |

**Map vs an object**
| | Object | Map |
|---|---|---|
| Key types | Strings and symbols only (everything else becomes a string) | **Any** value: objects, numbers, functions |
| Prototype keys | Inherits §constructor§, §toString§... (a key clash is possible) | **None** |
| Order | Integer-like keys first, then insertion order | **Insertion order**, always |
| Size | §Object.keys(o).length§ | **§map.size§** |
| Frequent add and delete | Slower, can deoptimise | **Built for it** |
| Serialising | §JSON.stringify§ works | Not directly (convert first) |
| Best for | A **fixed shape** record (§user.name§), JSON data | A **dynamic collection** of entries |

§§§js
const itemA = { id: 1 }, itemB = { id: 2 };
const asObject = {};  asObject[itemA] = true;  asObject[itemB] = false;
Object.keys(asObject);          // [ '[object Object]' ]: both collided into one key
const asMap = new Map([[itemA, true], [itemB, false]]);
asMap.size;                     // 2   and  asMap.get(itemA) is true
§§§

**What a Map can and cannot do, compared with an object**
| | Object | Map |
|---|---|---|
| Use **any value as a key** (an object, a number, a function) | No: keys become text | **Yes** |
| Keep the order you added entries | Mostly (number-like keys jump to the front) | **Always** |
| Count entries | §Object.keys(o).length§ | **§map.size§** |
| Safe for any key a user types (§"constructor"§) | No: inherited keys clash | **Yes** |
| Add and remove many entries often | Possible, not its purpose | **Built for it** |
| Read a value | **§o.name§** (short) | §m.get("name")§ |
| Turn into **JSON** | **§JSON.stringify(o)§** | **No**: gives §{}§ (use §Object.fromEntries§ first) |
| Copy and change | **§{ ...o, age: 31 }§** | §new Map(m)§ then §set§ |
| Take values out (**destructuring**) | **§const { name } = o§** | **No** |
| Best for | A **fixed record**: §user.name§, §user.age§ | A **changing collection** of entries |

**Set vs an array**
- **Uniqueness:** §new Set(list)§ removes duplicates in one step.
- **Speed of membership:** §set.has(x)§ is a direct lookup; §array.includes(x)§ scans the array (slower as it grows).
- **Use an array** when you need an index, duplicates, sorting or §map§/§filter§/§reduce§ chains.
§§§js
const owned = new Set(["entry.edit", "entry.create"]);
owned.has("entry.edit");                 // true: a direct lookup
const missing = ["entry.edit", "entry.publish"].filter(function isMissing(p) { return !owned.has(p); });
// [ 'entry.publish' ]: the same check an authorization middleware makes
§§§

**WeakMap and WeakSet: why "weak"**
A normal Map keeps its keys alive, so an object used as a key can never be garbage collected while the Map exists (a **memory leak**). A WeakMap holds the key **weakly**: when nothing else references the object, the entry is removed automatically.
- **Private data per object:** §privateData.set(this, { balance })§ in a class, readable only by code that holds the WeakMap.
- **A cache or metadata keyed by object** (for example a computed value per DOM node or per user object).
- **WeakSet:** "have I seen this object?" for cycle detection or marking objects as processed.
- Because the engine may remove entries at any time, they are **not iterable** and have **no size**.
§§§js
const computedFor = new WeakMap();
function getDisplayName(user) {
  if (!computedFor.has(user)) computedFor.set(user, user.first + " " + user.last);
  return computedFor.get(user);
}
// when "user" is no longer referenced anywhere, its cache entry can be collected too
§§§

**LRU cache: Map's insertion order at work**
Delete and re-set a key to move it to the end; the first key (§map.keys().next().value§) is the least recently used one to evict. This is the standard short answer to "implement an LRU cache" in JavaScript.

**Quick decision guide**
| Need | Use |
|---|---|
| Fixed fields, JSON, config | **Object** |
| Dynamic key-value data, non-string keys, frequent changes, order matters | **Map** |
| Ordered list, duplicates allowed, index, array methods | **Array** |
| Unique values, fast has(), set operations | **Set** |
| Data or cache attached to an object that must not leak | **WeakMap** |
| Mark or track objects without keeping them alive | **WeakSet** |

**Real-time example (PrepHub)**
The §authorize(...required)§ middleware keeps a user's permissions in an array and checks each required key with §includes§. That is fine for a handful of keys, but with many permissions a §Set§ of the user's keys makes each check a direct lookup, and §[...required].filter(p => !owned.has(p))§ finds what is missing.

**Common mistakes**
- Using a plain object as a dictionary for user-supplied keys (§"constructor"§, §"__proto__"§ clash): use a §Map§ or §Object.create(null)§.
- Expecting object keys to match by contents: Map and Set compare by **reference** (§new Map().set({a:1}, 1).get({a:1})§ is §undefined§).
- A Set of objects does not remove look-alikes.
- §JSON.stringify(map)§ gives §{}§: convert with §Object.fromEntries(map)§ or §Array.from(set)§.
- Trying to iterate or size a WeakMap, or use a string as its key (§TypeError§).
- Using a WeakMap to "count" cache hits or inspect GC: it is not observable by design.
- Using Map for a tiny fixed record where an object literal is simpler.
- Forgetting that a normal Map as a cache **never frees** its entries (use an LRU or a WeakMap).

**In my own words (to remember it):** a WeakMap works like a Map, but the key must be an object. When that object is gone, the value stored with it is removed too. You cannot iterate a WeakMap, you cannot get its size, and you cannot see the insertion order. It is generally used to hold private data.

**Precision points:** the entry is removed when **nothing else references** the key object and the garbage collector frees it; this is not immediate and its timing cannot be predicted. The order and contents are hidden on purpose, because entries can vanish at any moment. Besides private data, WeakMaps are used for **per-object caches** and for **extra data about objects you do not own** (DOM nodes, library objects).

**Common slips to avoid:** saying the entry is "removed" the moment the variable is set to §null§ (it only becomes eligible for collection); trying to loop over a WeakMap or read §size§; and using a string or number as a key (§TypeError§).

**One-line answer:** Map for dynamic or non-string keys, Set for unique values and fast lookup, WeakMap and WeakSet for data tied to an object's lifetime without preventing garbage collection.`,
          ["Why can a Map key be an object but an object key cannot?", "When would you still prefer a plain object over a Map?", "How does a WeakMap prevent memory leaks, and why can you not iterate it?", "How would you implement an LRU cache with a Map?", "What is the difference between Set.has and Array.includes in terms of cost?", "How do you serialise a Map or a Set to JSON?", "How would you implement private instance data with a WeakMap, and how does that compare to #private fields?"]),
        iq("1. Language fundamentals", "var-let-const", "What is the difference between var, let and const? What are hoisting and the Temporal Dead Zone?", "var is function-scoped and initialised to undefined; let and const are block-scoped and unusable until their declaration runs.", "EASY", ["Variables", "Hoisting", "Scope"],
`var is function-scoped, hoisted and initialised as undefined; let and const are block-scoped, hoisted but not initialised, so touching them before the declaration throws a ReferenceError (the Temporal Dead Zone). const prevents reassignment of the binding, not mutation of an object. I use const by default, let when I must reassign, and never var.`,
`**Comparison**
| | var | let | const |
|---|---|---|---|
| Scope | **Function** (ignores blocks) | **Block** | **Block** |
| Hoisted | Yes, initialised as §undefined§ | Yes, but **uninitialised** (TDZ) | Yes, but **uninitialised** (TDZ) |
| Re-declare in the same scope | Allowed | Error | Error |
| Reassign | Yes | Yes | **No** |
| Global object property (in scripts) | Yes (§window.x§) | No | No |

**Hoisting**
Declarations are processed before the code runs. The difference is what exists before the declaration line:
§§§js
console.log(typeof v);          // "undefined"   (var is hoisted and initialised)
var v = 1;

try { console.log(x); } catch (e) { console.log(e.name + ": " + e.message); }
let x = 1;                       // ReferenceError: Cannot access 'x' before initialization  (the TDZ)
§§§
- **Temporal Dead Zone:** the time between entering the scope and executing the §let§ or §const§ line. Reading the name there throws, which turns silent bugs into visible errors.
- **Function declarations** are hoisted **with their body** (callable before the line). **Function expressions** assigned to a variable are not: §var fe = function(){}§ called early throws §TypeError: fe is not a function§ (it is §undefined§).

**const is not immutability**
§§§js
const c = 1;  c = 2;                       // TypeError: Assignment to constant variable.
const obj = { a: 1 }; obj.a = 2;           // allowed: the binding is constant, the object is not
Object.freeze(obj);                        // shallow freeze if you need immutability
§§§

**Why var causes bugs**
§§§js
if (true) { var leaked = "I escape the block"; }
console.log(leaked);                        // works, which surprises people
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 3 3 3 (one shared variable)
§§§

**Real-time example**
A loop that attaches click handlers: with §var i§ every handler reads the last index; with §let i§ each handler gets its own. In a React component, §const [count, setCount] = useState(0)§ uses §const§ because the **binding** never changes (a new render creates a new one).

**Rules of thumb**
- Default to **§const§**; switch to §let§ only when you reassign; avoid §var§.
- Declare variables **at first use**, in the smallest scope.

**Common mistakes**
- Thinking let and const are not hoisted (they are, but unusable in the TDZ).
- Thinking const makes objects immutable.
- Using var in loops with async callbacks.
- Relying on global properties created by var.

**One-line answer:** var is function-scoped and hoisted as undefined; let and const are block-scoped and throw in the TDZ; use const by default.`,
          ["What is the output of the var loop with setTimeout, and why?", "Why does a function expression fail when called before its definition?", "Is const immutable?", "What is the TDZ and why does it exist?", "What happens to var declarations at global scope?"], ["what-is-a-closure", "equality-operators"]),
        iq("1. Language fundamentals", "equality-operators", "== vs ===? Which values are falsy?", "=== compares without conversion; == converts types first; there are exactly eight falsy values.", "EASY", ["Equality", "Type coercion"],
`=== (strict equality) compares value and type with no conversion, while == (loose equality) converts the operands to a common type first, which produces surprising results; I use === by default and == null only to check for null or undefined together. The falsy values are false, 0, -0, 0n, the empty string, null, undefined and NaN; everything else, including '0', 'false', [] and {}, is truthy.`,
`**Strict vs loose**
- **§===§** returns §true§ only if the type **and** value match. No conversion.
- **§==§** applies the abstract equality algorithm: it converts types (strings to numbers, booleans to numbers, objects to primitives) and then compares.
Results from running them:
§§§js
0 == ""            // true       0 == "0"      // true         "" == "0"       // false  (not transitive!)
null == undefined  // true       null === undefined // false
NaN == NaN         // false      Object.is(NaN, NaN) // true
[] == false        // true       "1" == 1      // true         [1] == 1        // true
§§§
§0 == ""§ and §0 == "0"§ are true but §"" == "0"§ is false: loose equality is **not transitive**, which is why it is avoided.

**The falsy values (exactly eight)**
§false§, §0§, §-0§, §0n§ (BigInt zero), §""§ (empty string), §null§, §undefined§, §NaN§.
**Surprisingly truthy:** §"0"§, §"false"§, §[]§, §{}§, §-1§, §new Boolean(false)§ (an object).

**Other equality tools**
- **§Object.is(a, b)§:** like §===§ but §Object.is(NaN, NaN)§ is §true§ and §Object.is(0, -0)§ is §false§.
- **§==  null§** is the one accepted use of loose equality: §x == null§ is true for both §null§ and §undefined§.
- **Objects compare by reference:** §{} === {}§ is §false§; compare fields or use a utility for deep equality.

**Coercion gotchas worth knowing**
§§§js
typeof null          // "object"   (a historical bug)
[] + []              // ""
[] + {}              // "[object Object]"
1 + "2"              // "12"       3 - "1" // 2    ("+" prefers strings, "-" converts to numbers)
"5" * "2"            // 10
§§§

**Real-time example**
A form field value is always a string. §if (age == 18)§ happens to work when §age§ is §"18"§, but §if (age === Number(age))§ style code and explicit conversion make the intent clear and avoid §"" == 0§ style bugs (an empty field equals zero loosely).

**What to do in practice**
- Use **§===§ and §!==§** everywhere (lint rule §eqeqeq§ with the "null" exception).
- Convert explicitly (§Number(x)§, §String(x)§, §Boolean(x)§) instead of relying on coercion.
- Check emptiness deliberately: §value === ""§, §value == null§, §Array.isArray(a) && a.length === 0§.
- Beware truthiness checks on numbers: §if (count)§ treats §0§ as missing; use §count != null§ or §count !== undefined§.

**Common mistakes**
- §if (arr == false)§ or §if (str)§ where §"0"§ or §0§ is a valid value.
- Comparing objects and arrays with §===§ and expecting equal contents.
- §NaN === NaN§ (use §Number.isNaN§ or §Object.is§).

**One-line answer:** use === to avoid coercion, know the eight falsy values, and compare objects by reference.`,
          ["Why is == not transitive? Give an example.", "What are the falsy values?", "How do you compare two objects for equality?", "How is Object.is different from ===?", "When is x == null a good idea?"], ["var-let-const", "what-is-a-closure"]),
        iq("1. Language fundamentals", "iterators-generators-and-symbol-iterator", "What are iterators, generators and Symbol.iterator?", "An iterable has a [Symbol.iterator]() method that returns an iterator with next() giving { value, done }; a generator function (function*) is a shortcut that builds such an iterator, runs lazily, pauses at each yield and can receive values back.", "MEDIUM", ["Iterators", "Generators", "Symbol.iterator", "for...of", "Lazy evaluation", "JavaScript"],
`An iterable is any object with a method under Symbol.iterator that returns an iterator, an object whose next() returns { value, done }; for...of, spread, destructuring, Array.from, Map and Set all consume that protocol. A generator function (function*) is a shortcut for writing iterators: it runs lazily, pauses at every yield, can receive values through next(value), and also underlies async/await.`,
`**The two protocols**
| Term | What it is | Required shape |
|---|---|---|
| **Iterable** | An object you can loop over | A method at §[Symbol.iterator]§ that returns an iterator |
| **Iterator** | The thing that produces values one at a time | §next()§ returning §{ value, done }§ (optionally §return()§ and §throw()§) |
Everything that works with §for...of§ follows this: arrays, strings, Maps, Sets, NodeLists, §arguments§ and generators.

**Writing an iterable by hand, and what consumes it (run and verified)**
§§§js
// 1) the iterator protocol by hand
const range = {
  from: 1, to: 4,
  [Symbol.iterator]() {
    let current = this.from;
    const last = this.to;
    return { next: () => (current <= last ? { value: current++, done: false } : { value: undefined, done: true }) };
  },
};
console.log([...range], Array.from(range), Math.max(...range));
const [first, second] = range;
console.log(first, second);
for (const n of range) if (n > 2) break;           // break calls iterator.return() if it exists
§§§
The object printed as §[1, 2, 3, 4]§ through spread and §Array.from§, §Math.max§ received 4, and destructuring took the first two values. A plain object is **not** iterable (spreading §{ a: 1 }§ throws a §TypeError§), while arrays, Maps and strings are.

**Generators, laziness and two-way communication (run and verified)**
§§§js
// 2) a generator is an iterator factory (lazy, pausable)
function* count(from, to) { for (let i = from; i <= to; i++) yield i; }
console.log([...count(1, 5)]);
const it = count(1, 2);
console.log(it.next(), it.next(), it.next());
console.log("generator is its own iterator:", it[Symbol.iterator]() === it);

// 3) lazy and infinite
function* naturals() { let n = 1; while (true) yield n++; }
function* take(iterable, n) { let i = 0; for (const x of iterable) { if (i++ >= n) return; yield x; } }
function* map(iterable, fn) { for (const x of iterable) yield fn(x); }
console.log([...take(map(naturals(), (x) => x * x), 5)]);

// 4) two-way communication, return and throw
function* conversation() {
  const name = yield "what is your name?";
  const age = yield §hello \${name}, your age?§;
  return §\${name} is \${age}§;
}
const c = conversation();
console.log(c.next().value, "|", c.next("Asha").value, "|", c.next(30));
function* cleanup() { try { yield 1; yield 2; } finally { console.log("cleanup ran"); } }
const k = cleanup(); k.next(); console.log(k.return("stopped"));
function* guarded() { try { yield 1; } catch (e) { console.log("caught inside:", e.message); yield "recovered"; } }
const gd = guarded(); gd.next(); console.log(gd.throw(new Error("injected")));

// 5) yield* delegates; objects are not iterable by default
function* inner() { yield "a"; yield "b"; }
function* outer() { yield 1; yield* inner(); yield 2; }
console.log([...outer()]);
try { [...{ a: 1 }]; } catch (e) { console.log(e.constructor.name + ":", e.message); }
console.log(typeof [][Symbol.iterator], typeof new Map()[Symbol.iterator], typeof ""[Symbol.iterator]);
console.log([..."a😀b"].length, "a😀b".length);   // string iteration is by code point
§§§
What it showed:
- A generator object is **its own iterator** (§it[Symbol.iterator]() === it§ is §true§), and once finished it stays finished (§done: true§).
- It is **lazy**: §naturals()§ is infinite, but §take(map(naturals(), square), 5)§ produced §[1, 4, 9, 16, 25]§ and stopped, because values are pulled one at a time.
- **Two-way:** the value passed to §next(value)§ becomes the result of the §yield§ expression, so the generator received "Asha" and 30 and returned "Asha is 30".
- §return()§ ended the generator early and ran its §finally§ block ("cleanup ran"), which is how §for...of§ cleans up on §break§. §throw()§ raised an error **inside** the generator, where it was caught.
- §yield*§ delegates to another iterable: §[1, "a", "b", 2]§.
- Strings iterate by **code point**: §[..."a😀b"].length§ is 3 while §"a😀b".length§ is 4.

**Async iterators and a class that is iterable (run and verified)**
§§§js
// 6) async generator and for await
async function* ticks() { for (let i = 1; i <= 3; i++) { await new Promise((r) => setTimeout(r, 5)); yield i; } }
const got = []; for await (const t of ticks()) got.push(t);
console.log("for await:", got);

// 7) a linked list made iterable; spread and destructuring just work
class List {
  #items = [];
  add(x) { this.#items.push(x); return this; }
  *[Symbol.iterator]() { yield* this.#items; }
}
const list = new List().add("x").add("y");
console.log([...list], new Set(list).size);
§§§
§for await...of§ consumed an async generator (values arriving over time) and printed §[1, 2, 3]§. A class can implement §*[Symbol.iterator]()§ with §yield*§ and then works with spread, §Set§ and destructuring.

**Where you use them**
- **Custom collections:** make a list, tree or graph iterable so it works with §for...of§ and spread.
- **Lazy pipelines and infinite sequences:** ids, pagination, "take the first n matches" without building arrays.
- **Paging through an API:** an async generator that fetches page after page and yields items.
- **Streams and large files** (async iteration over chunks).
- **State machines and coroutines:** pausing and resuming logic, the same mechanism behind async/await.
- **Redux-saga** style flows (generators as a way to describe effects).

**Common mistakes**
- Iterating an object with §for...of§ (use §Object.entries§ or make it iterable).
- Expecting a generator to restart: it is **single-use**; call the generator function again.
- Spreading or collecting an **infinite** generator (it never ends).
- Thinking §return§ values appear in §for...of§: the value of §return§ is ignored by §for...of§ and spread.
- Forgetting §function*§ and §yield§ must be inside a generator function (a callback inside it cannot yield).
- Using §for...in§ (keys) instead of §for...of§ (values).

**One-line answer:** an iterable returns, from §[Symbol.iterator]§, an iterator whose §next()§ gives §{ value, done }§; a generator is the easy way to write one, lazy, pausable and two-way, and it is what async/await is built on.`,
          ["What is the difference between an iterable and an iterator?", "How does a generator pause and resume?", "How does for...of clean up when you break out of the loop?", "How would you page through an API with an async generator?", "How are generators related to async/await?"], ["map-set-weakmap-weakset-vs-objects-and-arrays", "how-async-await-works-internally", "higher-order-functions", "map-filter-reduce"]),
        iq("2. Functions and this", "higher-order-functions", "What is a higher-order function? Give examples.", "A function that takes a function as an argument, returns a function, or both.", "EASY", ["Higher-order functions", "Callbacks", "Closures", "Functional programming"],
`A higher-order function is a function that either takes another function as an argument, returns a function, or does both. JavaScript allows this because functions are values (first-class), and it is how map, filter, reduce, sort, setTimeout, event listeners and wrappers like once or withLogging work.`,
`**What it is (simple words)**
- In JavaScript a function is a **value**, like a number or a string. You can store it in a variable, pass it to another function, or return it from a function.
- A **higher-order function** is a function that works with other functions: it **takes** one, **returns** one, or both.
- The function you pass in is often called a **callback**.

**Two kinds**
| Kind | What it does | Example |
|---|---|---|
| **Takes a function** | Calls the function you give it | §[1,2,3].map(double)§, §setTimeout(fn, 100)§ |
| **Returns a function** | Builds and returns a new function | §createMultiplier(2)§ returns a function that doubles |

**1. Takes a function (run and verified)**
§§§js
function repeat(times, action) {
  for (let i = 1; i <= times; i++) {
    action(i);                       // calls the function it was given
  }
}

function showStar(number) { console.log("*".repeat(number)); }
repeat(3, showStar);                 // *   **   ***   (pass the function itself, no brackets)
§§§
§repeat§ does not know what to do; the **caller** decides by passing a function.

**2. Returns a function (a closure)**
§§§js
function createMultiplier(factor) {
  return function multiply(number) { return number * factor; };   // remembers factor
}

const double = createMultiplier(2);
const triple = createMultiplier(3);
double(10);                          // 20
triple(10);                          // 30
§§§

**3. Wrapping: add behaviour around a function**
§§§js
function withLogging(fn, label) {
  return function logged(...args) {
    console.log("calling " + label + " with", args);
    const result = fn(...args);
    console.log(label + " returned", result);
    return result;
  };
}
const loggedAdd = withLogging(function add(a, b) { return a + b; }, "add");
loggedAdd(2, 3);                     // calling add with [ 2, 3 ]   add returned 5
§§§

**Built-in higher-order functions you already use**
| Function | The function you pass decides... |
|---|---|
| §map§ | What each item becomes |
| §filter§ | Which items to keep |
| §reduce§ | How to combine items |
| §sort§ | The order |
| §forEach§, §some§, §every§, §find§ | What to do or test for each item |
| §setTimeout§, §setInterval§ | What to run later |
| §addEventListener§ | What to run on an event |
| §Promise.then§ | What to do with the result |

**Why they are useful**
- **Reuse:** one §repeat§ or §map§ for many jobs; only the small function changes.
- **Abstraction:** hide the loop or the plumbing, keep the intent.
- **Composition:** small functions combine into bigger ones.
- **Cross-cutting behaviour:** logging, retry, caching, permission checks, error handling added without touching the original function.

**Real-time example (PrepHub)**
The API's §asyncHandler(handler)§ takes a function (an async route handler) and **returns a new function** that catches a rejected promise and passes it to §next§. §authorize("entry.edit")§ **returns** a middleware function that remembers the required permissions. Both are higher-order functions, and Express itself is built on them (§app.use(fn)§, §router.get(path, fn)§).

**Try it live**
Seven small programs on the Examples page (including §debounce§ as a real higher-order function): JavaScript, Higher-order functions (§/examples/javascript/higher-order-functions§). For the wrappers you meet in real projects (logging, timing, retry, cache, error handling, permission check, validation and a call limit) see JavaScript, Real-world function wrappers (§/examples/javascript/real-world-wrappers§).

**Common mistakes**
- **Calling instead of passing:** §setTimeout(sayHi(), 100)§ runs §sayHi§ now and passes its result; write §setTimeout(sayHi, 100)§.
- Forgetting to wrap a function that needs arguments: §setTimeout(function () { greet("Asha"); }, 100)§.
- §["10","10","10"].map(parseInt)§ gives §[10, NaN, 2]§ because map also passes the index.
- A method loses §this§ when passed as a callback: use §bind§ or wrap it.
- Using §map§ for side effects (use §forEach§).
- Not returning a value from the callback in §map§, §filter§ or §reduce§.

**One-line answer:** a higher-order function takes a function, returns a function, or both; map, filter, reduce, sort, setTimeout and event listeners are the everyday examples.`,
          ["What is a callback?", "What is the difference between a first-class function and a higher-order function?", "Write a function that takes a function and runs it twice.", "How does a function that returns a function remember its argument?", "Why does setTimeout(sayHi(), 100) run immediately?", "How would you implement map using a loop?", "How do you add logging to a function without changing it?"]),
        iq("2. Functions and this", "currying-and-function-composition", "What are currying, partial application and function composition? When would you use them?", "Currying turns f(a, b, c) into f(a)(b)(c); composition joins small functions so one's output is the next one's input.", "MEDIUM", ["Currying", "Composition", "Partial application", "Higher-order functions", "Functional programming"],
`Currying turns a function that takes several arguments into a chain of functions that each take one argument, so f(a, b, c) becomes f(a)(b)(c) and a partly filled function can be reused. Function composition joins small functions so that the output of one is the input of the next, written as pipe(f, g, h) for left to right or compose(f, g, h) for right to left.`,
`**Currying (simple words)**
- A curried function takes **one argument at a time**. Each call returns a **new function** that waits for the next argument; the last call returns the result.
- It is built from **closures**: each returned function remembers the arguments already given.
§§§js
function buildUrl(baseUrl) {
  return function withVersion(version) {
    return function withResource(resource) {
      return baseUrl + "/" + version + "/" + resource;
    };
  };
}

buildUrl("https://api.example.com")("v1")("users");   // "https://api.example.com/v1/users"

const forMyApiV1 = buildUrl("https://api.example.com")("v1");   // stop half way and reuse
forMyApiV1("users");                                  // .../v1/users
forMyApiV1("orders");                                 // .../v1/orders
§§§

**Why it is useful**
- **Ready-made functions:** §discount(10)§ returns a function that takes 10% off; §log("ERROR")§ returns an error logger; §hasRole("admin")§ returns a filter.
- **It fits map, filter and sort**, which call your function with **one** item: §prices.map(discount(10))§.
- **Setting first, data last** is the rule that makes functions reusable and composable.

**Partial application**
- **Currying** always gives one argument per call. **Partial application** fixes **some** arguments now and the rest later.
- §Function.prototype.bind§ does it: §const sayHello = greet.bind(null, "Hello")§.

**A generic curry helper**
§§§js
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {         // fn.length: how many arguments fn declares
      return fn(...args);
    }
    return function next(...more) {
      return curried(...args, ...more);
    };
  };
}

const total = curry(function calculateTotal(price, quantity, taxPercent) {
  return (price * quantity * (100 + taxPercent)) / 100;
});
total(100)(2)(10);        // 220
total(100, 2)(10);        // 220: mixed calls also work
§§§
§fn.length§ ignores default and rest parameters, so the helper does not work for those.

**Function composition**
- **Composition** builds a bigger function from small single-purpose ones. The result of each is passed to the next.
- **§pipe§** runs left to right (easier to read); **§compose§** runs right to left (like the maths §f(g(x))§).
§§§js
function pipe(...functions) {
  return function run(input) {
    return functions.reduce(function step(value, fn) { return fn(value); }, input);
  };
}

const makeSlug = pipe(trim, toLowerCase, replaceSpaces);
makeSlug("  Hello Big World  ");           // "hello-big-world"
§§§

**Currying and composition together**
Curried helpers that take the **setting first and the data last** are what fit in a pipe:
§§§js
const orderTotal = pipe(
  filterBy(isInStock),       // keep what is in stock
  mapWith(lineTotal),        // price x quantity per line
  sum,                       // add the lines
  withDiscount(10),          // take 10% off
  formatRupees               // "Rs 288.00"
);
§§§

**Where they are used (real work)**
| Place | How |
|---|---|
| **Configured functions** | §validate(schema)§, §authorize("entry.edit")§, §createLogger("auth")§: "configure first, use per request" |
| **Data pipelines** | Cleaning input, building reports, formatting output |
| **Redux and React** | §connect(mapState)(Component)§, middleware chains, §compose(...)§ for enhancers |
| **Libraries** | Lodash/fp, Ramda and RxJS §pipe§ are built on it |
| **Event handlers** | §onChange("email")§ returning a handler per field |

**Real-time example (PrepHub)**
§authorize(...required)§ in the API has the same shape as currying: you give the permission first (the setting) and get back the middleware that handles each request (the data). Express itself composes: a route is a chain of functions (§validate(schema)§, §authorize(...)§, the controller), each passing control to the next with §next()§.

**Common mistakes**
- **Wrong argument order:** data first and setting last makes the function hard to reuse (§discount(price, percent)§ vs §discount(percent)(price)§).
- §fn.length§ ignoring default and rest parameters.
- Mixing up **§pipe§ and §compose§** order: §pipe(addOne, double)(5)§ is 12, §pipe(double, addOne)(5)§ is 11.
- A step in a pipe that **does not return a value** (a §console.log§ only) turns the next input into §undefined§.
- Every step must take **one** argument; a step that needs two must be curried first.
- Over-currying simple code: a plain function with two parameters is clearer.
- Hard-to-debug pipelines: log inside a small tap function: §function tap(label) { return function (v) { console.log(label, v); return v; }; }§.

**One-line answer:** currying makes a function take its arguments one at a time and return a function for the rest; composition chains small functions so each result feeds the next, and the two work best together with the setting first and the data last.`,
          ["What is the difference between currying and partial application?", "Write add(1)(2)(3) and explain how it remembers the earlier arguments.", "What is the difference between pipe and compose?", "Why should the data be the last argument?", "How would you debug a long pipe?", "How does bind relate to partial application?", "Where in a Node.js or React codebase have you seen function composition?"]),
        iq("2. Functions and this", "this-keyword", "How does this work? call vs apply vs bind? How do arrow functions differ?", "this is decided by how a function is called; arrows capture it from where they are written.", "MEDIUM", ["this", "call apply bind", "Arrow functions"],
`For regular functions this is set at call time: the object before the dot for a method call, the new object for new, the value you pass to call, apply or bind, and undefined (strict mode) or the global object (sloppy mode) for a plain call. Arrow functions have no own this: they use the this of the surrounding scope where they were written, which cannot be changed by call, apply or bind.`,
`**The binding rules (highest priority first)**
1. **§new Fn()§:** §this§ is the newly created object.
2. **Explicit binding:** §fn.call(obj, a, b)§, §fn.apply(obj, [a, b])§, §fn.bind(obj)§ set §this§ to §obj§.
3. **Implicit binding:** §obj.method()§ sets §this§ to §obj§ (the object left of the dot **at the call site**).
4. **Default binding:** a plain call §fn()§ gives §undefined§ in strict mode and modules, the global object in sloppy mode.
5. **Arrow functions** ignore all of the above and use the **enclosing** §this§ (lexical).

**call vs apply vs bind**
| | Runs now? | Arguments | Returns |
|---|---|---|---|
| §fn.call(obj, a, b)§ | Yes | Listed | The result |
| §fn.apply(obj, [a, b])§ | Yes | As an array | The result |
| §fn.bind(obj, a)§ | **No** | Can pre-fill (partial application) | A **new function** with fixed §this§ |
§§§js
function greet(g, p) { return g + ", " + this.name + p; }
greet.call({ name: "Ravi" }, "Hi", "!");        // "Hi, Ravi!"
greet.apply({ name: "Ravi" }, ["Hello", "?"]);  // "Hello, Ravi?"
greet.bind({ name: "Meera" }, "Hey")(".");      // "Hey, Meera."
§§§

**Losing this (the classic bug)**
§§§js
const user = { name: "Asha", hello() { return this.name; } };
user.hello();                 // "Asha"
const detached = user.hello;
detached();                   // TypeError in strict mode / modules (this is undefined); undefined name in sloppy mode
§§§
Passing a method as a callback (§button.onclick = user.hello§, §setTimeout(user.hello)§, §arr.map(user.hello)§) detaches it. Fixes: §user.hello.bind(user)§, a wrapper arrow §() => user.hello()§, or define the method as an arrow class field.

**Arrow functions**
§§§js
function Counter() {
  this.n = 0;
  setTimeout(() => { this.n++; }, 0);      // arrow: this is the Counter instance
}
new Counter();                              // n becomes 1; with a normal function callback, this would be wrong
§§§
- Arrows have **no own §this§, §arguments§, §super§ or §new.target§**, and cannot be used with §new§.
- Great for callbacks and React class fields; **avoid them as object methods** (§this§ would not be the object) and as prototype methods.

**Real-time example**
In a React class component, §onClick={this.handleSave}§ lost §this§ until it was bound in the constructor or written as an arrow class field (§handleSave = () => {...}§). Function components and hooks avoid the problem because they do not use §this§.

**Try it live**
Nine small programs (§call§, §apply§, §bind§, borrowing array methods, §bind§ with arguments, real use cases for each, and the common mistakes) are on the Examples page: JavaScript, call, apply and bind (§/examples/javascript/call-apply-bind§).

**Common mistakes**
- Passing methods as callbacks without binding.
- Using an arrow function as an object method.
- Thinking §bind§ calls the function.
- Forgetting that §bind§ cannot change an arrow function's §this§.

**In my own words (to remember it):** §call§ and §apply§ run a function immediately with the context (§this§) I select. §call§ takes the arguments one by one and §apply§ takes the arguments as an array. §bind§ does not run the function; it returns one more function with the context fixed, and I can run it later.

**Precision points:** the new function from §bind§ can also have the first arguments fixed (partial application), and calling §bind§ again on a bound function does not change §this§. Arrow functions ignore all three for §this§, because they keep the §this§ of the place where they were written.

**Common slips to avoid:** expecting §bind§ to run the function (it only returns a new one); passing separate values to §apply§ instead of one array; and forgetting that a bound function is a different function each time (store it if you need to remove a listener later).

**One-line answer:** this depends on how a function is called; call, apply and bind set it explicitly; arrow functions inherit it from where they are written.`,
          ["What is this in a plain function call in strict mode?", "How do you fix a method that loses this when passed as a callback?", "Can bind change the this of an arrow function?", "How do call and apply differ?", "Why shouldn't you use arrow functions for object methods?"], ["what-is-a-closure", "debounce-vs-throttle"]),
        iq("2. Functions and this", "debounce-vs-throttle", "Debounce vs throttle: when do you use each? Implement both", "Debounce waits for a pause then runs once; throttle runs at most once per interval.", "MEDIUM", ["Debounce", "Throttle", "Closures", "Performance"],
`Debounce delays a function until the calls have stopped for a given time and then runs it once with the last arguments, which suits search-as-you-type and auto-save. Throttle lets the function run at most once per interval while events keep arriving, which suits scroll, resize and mousemove handlers. Both are closures that remember a timer or timestamp.`,
`**The difference in one example**
Five calls, 20 ms apart, with a 50 ms limit (measured by running the code below):
- **Debounce(50):** runs **once**, after the last call, with the last value: §[5]§.
- **Throttle(50):** runs on the first call and then again once 50 ms has passed: §[1, 4]§.

| | Debounce | Throttle |
|---|---|---|
| Runs | After calls **stop** for N ms | At most **once per N ms** while calls continue |
| Calls during a burst | Collapsed into one (the last) | Sampled at a steady rate |
| Typical use | Search box, auto-save, validate on pause, window resize end | Scroll position, mousemove, drag, resize updates, rate-limited button |
| Feels like | "Wait until they finish" | "Keep up, but not too fast" |

**Implementation**
§§§js
function debounce(fn, ms) {
  let timer;                                    // closure: remembered between calls
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function throttle(fn, ms) {
  let last = 0;                                 // closure: time of the last run
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn(...args); }
  };
}
§§§
**Variations interviewers ask for**
- **Leading and trailing options** (run on the first call, the last, or both; Lodash §debounce§ and §throttle§ support them).
- **§cancel()§ and §flush()§** methods; preserving §this§ with a regular function wrapper.
- In **React**, create the debounced function once (§useMemo§/§useRef§) or debounce the **value** with a §useDebounce§ hook; recreating it each render breaks the timer.

**Real-time example**
A search box that calls the API on every keystroke sends many requests and shows results out of order. Debouncing the input by about 300 ms sends one request after typing pauses, and cancelling the previous request (§AbortController§) prevents stale results. A scroll listener that updates a progress bar is throttled (or uses §requestAnimationFrame§) so it runs a few times a second instead of hundreds.

**Common mistakes**
- Creating a new debounced function on every render or call (each has its own timer, so nothing is debounced).
- Using debounce for scroll tracking (the update only appears after scrolling stops).
- Throttling with §setInterval§ and forgetting to clear it.
- Debouncing a click that must be handled immediately (use leading edge or disable the button).

**One-line answer:** debounce waits for silence and runs once; throttle runs at a steady maximum rate; both rely on a closure holding a timer or timestamp.`,
          ["How do you add leading and trailing options?", "Why does a debounced function created inside a React component often fail?", "When would you use requestAnimationFrame instead of throttle?", "How do you cancel a pending debounced call?", "How would you debounce an async search and ignore stale responses?"], ["what-is-a-closure", "this-keyword"]),
        iq("3. Async JavaScript", "explain-the-event-loop", "Explain the event loop. What is the output of this code?", "One call stack plus task and microtask queues: sync code first, then all microtasks, then one task at a time.", "MEDIUM", ["Event loop", "Async", "Microtasks"],
`JavaScript runs on one thread with a call stack; asynchronous work is handled by the runtime (browser or Node) and its callbacks wait in queues. The event loop takes a task from the macrotask queue only when the stack is empty, runs it, then drains the whole microtask queue (promise callbacks, queueMicrotask) before the next task, which is why promise callbacks run before setTimeout callbacks.`,
`**The pieces**
- **Call stack:** where synchronous code runs. One frame at a time.
- **Web APIs / runtime (libuv in Node):** timers, network, file I/O and DOM events run **outside** the stack and, when ready, queue a callback.
- **Macrotask (task) queue:** callbacks from §setTimeout§, §setInterval§, §setImmediate§ (Node), I/O and UI events.
- **Microtask queue:** promise reactions (§.then§, §.catch§, code after §await§) and §queueMicrotask§.
- **The loop:** run one task to completion -> **drain all microtasks** (including ones queued while draining) -> render if needed (browser) -> next task.

**What is the output? (run and verified)**
§§§js
console.log("start");
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("promise 1")).then(() => console.log("promise 2"));
queueMicrotask(() => console.log("microtask"));
(async () => { console.log("async body"); await null; console.log("after await"); })();
console.log("end");
§§§
Output:
§§§text
start
async body          (the async function runs synchronously until its first await)
end
promise 1
microtask
after await         (microtasks run in the order they were queued)
promise 2           (queued when promise 1 finished, so it goes to the back of the microtask queue)
timeout             (the macrotask runs last)
§§§
**How to reason:** 1) all synchronous code, top to bottom; 2) then every microtask in FIFO order, including new ones; 3) then the next macrotask.

**Why §setTimeout(fn, 0)§ is not immediate**
It queues a task for **after** the current stack and all microtasks, with a minimum delay (browsers clamp nested timers to about 4 ms). A long synchronous loop **blocks** timers, rendering and clicks, because nothing else can run until the stack is empty.

**Node.js specifics**
- Node's loop has **phases** (timers, pending, poll, check, close). §setImmediate§ runs in the check phase, after I/O.
- **§process.nextTick§** has its own queue that runs **before** promise microtasks. Running a CommonJS script that schedules a nextTick, a promise and a timeout printed: §start, end, nextTick, promise, timeout§. (In an ES module the order of nextTick and promise can differ because module evaluation itself runs inside a microtask, so do not depend on it.) The order of §setTimeout(0)§ against §setImmediate§ in the main module is not guaranteed.
- Starving the loop: endless microtasks or nextTicks prevent timers and I/O from ever running.

**Real-time example**
A page does §fetch§ and then updates the DOM: the response callback is a promise microtask, so UI updates happen right after the network result, while a heavy §for§ loop in a click handler freezes scrolling because it holds the stack. Fixes: split the work into chunks with §setTimeout§, use a Web Worker, or §requestIdleCallback§.

**Try it live**
Five real-work examples you can run, change and debug (request order, a long task blocking timers, fixing it with chunks, how §await§ splits a function, and the async §forEach§ bug) are on the Examples page: JavaScript, The event loop (§/examples/javascript/event-loop§).

**Common mistakes**
- Thinking JavaScript is multi-threaded (workers are separate threads with message passing).
- Believing §setTimeout(0)§ runs before promises.
- Writing CPU-heavy code in the event loop thread.
- Forgetting that §await§ splits a function: the rest becomes a microtask.

**One-line answer:** sync code first, then all microtasks, then one macrotask, then repeat.`,
          ["Why do promise callbacks run before setTimeout callbacks?", "What is the difference between a microtask and a macrotask?", "What does process.nextTick do and why can it starve the loop?", "How would you avoid freezing the UI with a heavy computation?", "What does await do to the rest of an async function?"], ["promises-vs-async-await", "what-is-a-closure"]),
        iq("3. Async JavaScript", "javascript-web-apis", "What are Web APIs in JavaScript? How are they different from the language itself, and how do they connect to the event loop?", "Web APIs are features the browser provides for JavaScript to call (DOM, timers, fetch, storage); they run outside the JavaScript engine and return results through the event loop.", "EASY", ["Web APIs", "Browser", "Event loop", "DOM", "fetch"],
`Web APIs are features provided by the browser, not by the JavaScript language itself, that your JavaScript can call: the DOM, timers like setTimeout, fetch, storage, geolocation and more. They do their work outside the JavaScript engine, which is why slow things do not block the page, and when they finish their callbacks come back through the event loop queues.`,
`**Language vs Web API**
| | The language (ECMAScript) | Web APIs (provided by the browser, the "host") |
|---|---|---|
| Examples | §Array§, §Map§, §Promise§, §JSON§, §Math§, §class§ | §document§, §window§, §setTimeout§, §fetch§, §localStorage§ |
| Defined by | The ECMAScript specification | WHATWG / W3C web standards |
| Available in Node.js | Yes | Only some (§fetch§, §URL§, §AbortController§, timers); no §document§ or §window§ |

In Node 22 §typeof setTimeout§, §typeof fetch§, §typeof URL§ are §"function"§ while §typeof document§, §typeof window§ and §typeof localStorage§ are §"undefined"§ (run and verified).

**The main groups**
| Group | Examples | Used for |
|---|---|---|
| DOM and events | §document.querySelector§, §addEventListener§ | Reading and changing the page, handling clicks |
| Timers and frames | §setTimeout§, §setInterval§, §requestAnimationFrame§ | Delays, animations |
| Network | §fetch§, §WebSocket§, §EventSource§ | Calling servers, live data |
| Storage | §localStorage§, §sessionStorage§, §IndexedDB§, cookies | Saving data in the browser |
| Observers | §IntersectionObserver§, §MutationObserver§, §ResizeObserver§ | Reacting to visibility, DOM changes, size |
| Workers and messaging | §Web Worker§, §postMessage§, §BroadcastChannel§ | Work off the main thread, talking between tabs |
| Utilities | §URL§, §URLSearchParams§, §AbortController§, §structuredClone§, §crypto§, §performance§ | Everyday helpers |
| Device and browser | §navigator.geolocation§, §Clipboard§, §history§, §location§ | Hardware and navigation |

**How they connect to the event loop**
1. Your code calls a Web API, for example §setTimeout(fn, 1000)§ or §fetch(url)§.
2. JavaScript does **not** wait. The browser does the timing or the network work **outside** the JavaScript engine (other threads in the browser).
3. When it finishes, the browser puts the callback in a queue: a **macrotask** for timers and events, a **microtask** for promise results.
4. The **event loop** moves it to the call stack when the stack is empty.
§§§js
console.log("1 start");
setTimeout(function afterTimer() { console.log("3 timer callback"); }, 0);   // handed to the browser's timer
console.log("2 end");                                                       // keeps going: nothing is blocked
§§§

**Why it matters**
- It is how a single-threaded language does network calls, timers and animations **without freezing the page**.
- Knowing the boundary explains errors such as §ReferenceError: window is not defined§ when browser code runs on a server (for example in a Next.js Server Component).

**Real-time example (PrepHub)**
The site uses several of them: §fetch§ through the §/api§ proxy for data, §localStorage§ to remember study-checklist ticks and the theme, §IntersectionObserver§ in the infinite-scroll demo, §AbortController§ to cancel stale searches in the autocomplete demo, and §setTimeout§ for the debounce. None of these are JavaScript itself; they are the browser's.

**Try it live**
Seven small programs on promises (a later value, chaining, errors, callback timing, all, allSettled, race and any, wrapping a callback, mistakes) are on the Examples page: JavaScript, Promises (§/examples/javascript/promises§). The basics question is §what-is-a-promise-in-javascript§.

**More on the combinators**
The question §promise-allsettled-race-any§ explains allSettled, race and any with seven runnable examples on the Examples page: JavaScript, allSettled, race and any (§/examples/javascript/promise-allsettled-race-any§).

**Common mistakes**
- Thinking §setTimeout§, §fetch§ or §console§ are part of the language: they are host features.
- Using §window§, §document§ or §localStorage§ in code that runs on the server or in a worker (they do not exist there).
- Treating §localStorage§ as fast: it is **synchronous** and blocks the main thread; do not store large data in it.
- Not checking for support or permission (geolocation and notifications need the user's consent).
- Forgetting to clean up: event listeners, observers and timers keep their callbacks (and what they close over) alive.

**In my own words (to remember it):** Web APIs are features that come from the browser, not from the JavaScript language. JavaScript calls them to fetch data from a server, use timers, work with the DOM and more, and that is what makes JavaScript so much more powerful. The slow ones run in the background, so JavaScript can look as if it does many things at the same time.

**Precision points:** JavaScript still runs **one thing at a time**; the browser does the waiting (timer, network) outside the engine and the event loop hands each callback back when the stack is free, so it is concurrency, not parallel JavaScript. DOM calls such as §querySelector§ are **synchronous**; only things like §fetch§ and timers work in the background. The browser **exposes** these features and JavaScript **calls** them; nothing "goes into" the language.

**Common slips to avoid:** saying the Web APIs are "part of JavaScript" or "inside the engine"; saying JavaScript "multi-tasks" (it interleaves, one task at a time); and forgetting that the same features are not all available in Node.js or in a Web Worker.

**One-line answer:** Web APIs are the browser's features (timers, network, DOM, storage) that JavaScript can call; they run outside the engine and send their callbacks back through the event loop.`,
          ["Is setTimeout part of JavaScript?", "Why does window is not defined appear in server-side rendering?", "How does fetch work with the event loop?", "Which Web APIs are available in a Web Worker, and which are not?", "What is the difference between a Web API and a Node.js API?", "What are the downsides of localStorage?"]),
        iq("3. Async JavaScript", "what-is-a-promise-in-javascript", "What is a Promise? How do states, then, catch, finally and chaining work?", "A Promise is an object for a result that is not ready yet; it ends fulfilled with a value or rejected with an error, and then, catch and finally react to it.", "EASY", ["Promises", "Async", "then", "catch", "Chaining", "Microtasks"],
`A Promise is an object that stands for a value that is not ready yet. It starts pending and ends either fulfilled with a value or rejected with an error, and never changes after that; then, catch and finally let me react to the outcome, and because every then returns a new promise I can chain steps and let one catch handle errors from any of them.`,
`**What a promise is (simple words)**
- A promise is a **receipt for a result you will get later** (a network response, a database query, a timer).
- The code **does not wait**: you get the promise at once, and attach what should happen when the result arrives.

**The three states**
| State | Meaning | How it gets there |
|---|---|---|
| **pending** | Still waiting | When the promise is created |
| **fulfilled** | Finished with a value | §resolve(value)§ was called |
| **rejected** | Finished with an error | §reject(error)§ was called or the code threw |

Fulfilled and rejected are together called **settled**. A settled promise **never changes again**; calling §resolve§ or §reject§ a second time is ignored.

**Creating and using one (run and verified)**
§§§js
function payOrder(amount) {
  return new Promise(function executor(resolve, reject) {
    setTimeout(function bankReplied() {
      if (amount > 0) {
        resolve("payment of " + amount + " accepted");
      } else {
        reject(new Error("invalid amount"));
      }
    }, 100);
  });
}

payOrder(500)
  .then(function onSuccess(message) { console.log("success:", message); })
  .catch(function onFailure(error) { console.log("failure:", error.message); })
  .finally(function always() { console.log("always runs"); });
§§§
- §then(onFulfilled)§ runs on success, §catch(onRejected)§ on failure, §finally(fn)§ in both cases (it receives no value).
- The function passed to §new Promise§ (the **executor**) runs **immediately**; the callbacks passed to §then§ run **later**.

**Chaining: every then returns a new promise**
§§§js
fetchUser(7)
  .then(function getOrders(user) { return fetchOrders(user); })     // returns a promise: the chain WAITS for it
  .then(function getTotal(orders) { return sumPrices(orders); })    // returns a value: passed to the next step
  .then(function show(total) { console.log("total:", total); });
§§§
- **Return a value:** it becomes the input of the next §then§.
- **Return a promise:** the chain waits for it, then continues with its value.
- This replaces the pyramid of nested callbacks with a **flat list of steps**.

**Errors travel down the chain**
- A rejection, or a §throw§ inside any §then§, **skips the following then steps** until a §catch§ handles it.
- A §catch§ that **returns a value recovers** the chain: the next §then§ runs with that value.
- One §catch§ at the end handles errors from every step above it.

**When do the callbacks run?**
Promise callbacks are **microtasks**: they run after the current synchronous code and **before** any timer, in the order they were queued (see the event loop question).
§§§js
console.log("A sync");
setTimeout(function timer() { console.log("D timer"); }, 0);
Promise.resolve().then(function first() { console.log("C then"); });
console.log("B sync");
// A, B, C, D
§§§

**Several promises at once**
| Method | Waits for | Result |
|---|---|---|
| §Promise.all§ | **Every** promise | An array of values, or **rejects at the first failure** |
| §Promise.allSettled§ | **Every** promise | An array of §{status, value or reason}§, **never rejects** |
| §Promise.race§ | The **first** to settle | Its value or its error |
| §Promise.any§ | The **first success** | Its value (rejects only if all fail) |
Promises started together run **in parallel**: a 30 ms and a 60 ms job take about 60 ms with §Promise.all§, not 90.

**Wrapping a callback API**
§§§js
function readConfig(name) {
  return new Promise(function executor(resolve, reject) {
    readConfigWithCallback(name, function onDone(error, result) {
      if (error) { reject(error); } else { resolve(result); }
    });
  });
}
§§§

**Real-time example (PrepHub)**
The API's §asyncHandler§ takes an async route handler and calls §handler(req, res, next).catch(next)§: a rejected promise is passed to Express's error middleware, which is how a thrown §NotFoundError§ becomes a 404. §fetch§, Prisma queries and TanStack Query on the web side are all promise based.

**More on the combinators**
The question §promise-allsettled-race-any§ explains allSettled, race and any with seven runnable examples on the Examples page: JavaScript, allSettled, race and any (§/examples/javascript/promise-allsettled-race-any§).

**Common mistakes**
- **Forgetting §return§** inside §then§: the next step receives §undefined§.
- **Nesting** promises instead of returning them and chaining.
- Passing a **call** instead of a function: §.then(console.log("x"))§ runs at once.
- **No §catch§** at the end of a chain: an unhandled rejection (crashes Node by default).
- §new Promise§ wrapped around something that already returns a promise (the "explicit construction anti-pattern").
- Using §forEach§ with promises: it does not wait; use §Promise.all(list.map(...))§ or §for...of§ with §await§.
- Believing §catch§ ends the chain: it is a normal then, so what it returns continues.
- Starting promises one after another with §await§ when they could run together.

**One-line answer:** a promise is a one-time container for a future value or error (pending, fulfilled, rejected); then, catch and finally react to it, chaining flattens async steps, and errors travel to the nearest catch.`,
          ["What are the states of a promise, and can it change after settling?", "What does then return, and why does that allow chaining?", "What is the difference between returning a value and returning a promise inside then?", "What happens if an error is thrown inside a then callback?", "What is the difference between Promise.all, allSettled, race and any?", "Why do then callbacks run before setTimeout(fn, 0)?", "How would you turn a callback API into a promise?", "What is an unhandled rejection?"]),
        iq("3. Async JavaScript", "promise-all-how-it-works", "How does Promise.all work? What happens when one promise fails, and how do you run many tasks with a limit?", "Promise.all runs promises together and returns one promise for an array of results in input order; it rejects as soon as one rejects.", "MEDIUM", ["Promise.all", "Promises", "Parallel", "Concurrency", "Async"],
`Promise.all takes a list of promises (or plain values), runs them together, and returns one promise that fulfils with an array of their results in the same order as the input, once every one has fulfilled. If any one rejects it rejects immediately with that reason, the other promises are not cancelled but their results are ignored, and an empty list fulfils at once with an empty array.`,
`**What it does (simple words)**
- "Start all these jobs together, and tell me when **every** one is done."
- You get **one promise** whose value is an **array of results**, in the **same order** you passed them in (not the order they finished).

§§§js
const results = await Promise.all([
  load("profile", 60),
  load("orders", 40),
  load("notifications", 20),
]);
// [ 'profile', 'orders', 'notifications' ]   input order, although notifications finished first
§§§

**Why use it: time**
- Awaiting one after another takes the **sum** of the times (60 + 40 + 20 = 120 ms).
- §Promise.all§ takes about the **slowest one** (60 ms), because they run together (run and verified).

**What you can pass in**
| Input | Result |
|---|---|
| Promises | Their values, in input order |
| Plain values (§1§, §"four"§) | Treated as already fulfilled |
| An **empty** list | Fulfils at once with §[]§ |
| Any **iterable** (a §Set§, a generator, §list.map(...)§) | Works |
| Something not iterable (§undefined§) | The returned promise **rejects** with a §TypeError§ |

**Fail fast**
- It **rejects as soon as one promise rejects**, with that reason, without waiting for the others.
- The other promises are **not cancelled**: they keep running (their side effects still happen), and their results are ignored. Promises cannot be cancelled.
- The results of the successful ones are **lost** unless you handle each one yourself.

**When one failure should not stop the rest**
§§§js
// 1) catch inside each promise and return a fallback
const values = await Promise.all([
  loadProfile().catch(function fallback() { return null; }),
  loadOrders().catch(function fallback() { return []; }),
]);

// 2) allSettled: every result, success or failure, never rejects
const settled = await Promise.allSettled([loadProfile(), loadOrders()]);
§§§
Use **all** when you need **everything** (the page cannot render without it). Use **allSettled** or per-promise fallbacks when partial results are still useful.

**Comparison**
| Method | Waits for | Rejects when |
|---|---|---|
| §Promise.all§ | **Every** one | **Any** one rejects (first rejection) |
| §Promise.allSettled§ | **Every** one | **Never** |
| §Promise.race§ | The **first** to settle | The first to settle is a rejection |
| §Promise.any§ | The **first success** | **All** reject (§AggregateError§) |

**Many tasks, but only N at a time**
§Promise.all(hundredRequests.map(...))§ starts them **all at once**, which can overload a server or hit a rate limit. A limit keeps at most N running:
§§§js
async function runWithLimit(tasks, limit) {
  const results = new Array(tasks.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < tasks.length) {
      const index = nextIndex;
      nextIndex = nextIndex + 1;
      results[index] = await tasks[index]();       // results keep the input order
    }
  }

  const workers = [];
  for (let i = 0; i < limit; i++) { workers.push(worker()); }
  await Promise.all(workers);
  return results;
}
§§§
Tasks must be **functions that start the work** (§function task() { return fetch(...); }§), not promises already started.

**Writing Promise.all yourself (a common interview task)**
§§§js
function myPromiseAll(input) {
  return new Promise(function executor(resolve, reject) {
    const items = Array.from(input);
    const results = new Array(items.length);
    let remaining = items.length;

    if (remaining === 0) { resolve([]); return; }

    items.forEach(function watch(item, index) {
      Promise.resolve(item).then(function onValue(value) {
        results[index] = value;                    // store by INDEX to keep the order
        remaining = remaining - 1;
        if (remaining === 0) { resolve(results); }
      }, reject);                                  // the first rejection rejects the whole thing
    });
  });
}
§§§
The four points interviewers check: **index storage** (order), a **counter** (not §results.length§), **§Promise.resolve§** around each item (plain values), and **empty input**.

**Real-time example (PrepHub)**
A dashboard page that needs the current user, the entries list and the tag list calls the API three times; running them with §Promise.all§ makes the page ready after the slowest call instead of the sum. In an admin screen, §Promise.all§ is also how several independent TanStack Query or fetch calls are awaited together on the server.

**Common mistakes**
- Awaiting in a loop when the tasks are independent (sequential, slow).
- Using §Promise.all§ for tasks that depend on each other (the second needs the first's result).
- Expecting the other promises to be **cancelled** after one rejection.
- Not handling the rejection (an unhandled rejection or a crashed request).
- Assuming results come back in **finishing order** (they are in **input order**).
- Passing 1000 promises at once with no limit.
- Starting the work **before** building the list for a concurrency limit (the promises are already running).
- Using §forEach§ with §await§ instead of §Promise.all(list.map(...))§.

**One-line answer:** Promise.all runs promises together and returns an array of results in input order; the first rejection rejects the whole thing, nothing is cancelled, and an empty list resolves to an empty array.`,
          ["What is the order of the results when the promises finish in a different order?", "What happens to the other promises when one rejects?", "How is Promise.all different from allSettled?", "How do you run 100 tasks, 5 at a time?", "How would you implement Promise.all yourself, and what edge cases matter?", "Why can Promise.all be faster than awaiting in a loop?", "What does Promise.all([]) return?"]),
        iq("3. Async JavaScript", "promise-allsettled-race-any", "What are Promise.allSettled, Promise.race and Promise.any? How do they differ from Promise.all?", "allSettled reports every result and never rejects, race takes the first to settle, any takes the first to succeed.", "MEDIUM", ["Promise.allSettled", "Promise.race", "Promise.any", "Promises", "AggregateError"],
`Promise.allSettled waits for every promise and returns an array describing each one as fulfilled with a value or rejected with a reason, and it never rejects. Promise.race settles with whichever promise settles first, success or failure, and Promise.any settles with the first promise that fulfils, ignoring rejections and rejecting with an AggregateError only if all of them reject.`,
`**The four methods in one table**
| Method | Waits for | Result when it fulfils | Rejects when |
|---|---|---|---|
| §Promise.all§ | **Every** promise | Array of values, in input order | **Any** one rejects |
| §Promise.allSettled§ | **Every** promise | Array of §{status, value}§ or §{status, reason}§ | **Never** |
| §Promise.race§ | The **first to settle** | That promise's value | The first to settle is a rejection |
| §Promise.any§ | The **first to fulfil** | That promise's value | **All** reject (§AggregateError§) |

**Promise.allSettled: "tell me what happened to each one"**
§§§js
const results = await Promise.allSettled([
  succeedAfter(30, "profile"),
  failAfter(10, "orders service is down"),
]);
// [ { status: 'fulfilled', value: 'profile' },
//   { status: 'rejected',  reason: Error: orders service is down } ]
§§§
- Never rejects; the order is the **input order**.
- Use it when **partial results are useful**: a dashboard that shows the widgets that loaded and a retry button for the ones that failed, a batch job that must report every item, cleanup tasks that all must run.

**Promise.race: "the first one to finish decides"**
§§§js
const fastest = await Promise.race([
  succeedAfter(50, "slow server"),
  succeedAfter(10, "fast server"),
]);                                         // "fast server"
§§§
- The first to **settle** wins, whether it **fulfils or rejects**.
- The slower promises are **not cancelled**; their results are ignored.
- **The classic use is a timeout:**
§§§js
function withTimeout(promise, ms) {
  let timerId;
  const timeout = new Promise(function executor(resolve, reject) {
    timerId = setTimeout(function expired() { reject(new Error("timed out after " + ms + " ms")); }, ms);
  });
  return Promise.race([promise, timeout]).finally(function cleanup() { clearTimeout(timerId); });
}
§§§
- The slow work **keeps running** after a timeout; to stop a request use an §AbortController§ as well.
- §Promise.race([])§ with an empty list **never settles**.

**Promise.any: "the first success wins, ignore failures"**
§§§js
const answer = await Promise.any([
  failAfter(10, "mirror A is down"),
  failAfter(20, "mirror B is down"),
  succeedAfter(40, "mirror C answered"),
]);                                         // "mirror C answered"
§§§
- Rejections are **ignored** until one promise fulfils.
- If **every** promise rejects it rejects with an **§AggregateError§**; the reasons are in §error.errors§ (in input order).
- §Promise.any([])§ rejects **at once** with an §AggregateError§ (no success is possible).
- Use it for **fallbacks and mirrors**: ask several servers and take the first good answer.

**race vs any (the common confusion)**
| Situation | race | any |
|---|---|---|
| The fastest promise **fails**, a slower one succeeds | **Rejects** with the failure | **Fulfils** with the slower success |
| Everything fails | Rejects with the first failure | Rejects with an §AggregateError§ |
| Good for | **Timeouts**, "whoever answers first, good or bad" | **Redundancy**, "first good answer" |

**Which one to choose**
| You want... | Use |
|---|---|
| Every result, and any failure should fail the whole job | **all** |
| A report of every outcome, never fail | **allSettled** |
| The first answer, good or bad (a timeout) | **race** |
| The first good answer, ignoring failures | **any** |

**Real-time example (PrepHub)**
A page that loads the user, the entries and the tag list can use §allSettled§ so one failing request shows a retry button instead of a blank page; a call to an external service wrapped in §race§ with a timeout stops the request from hanging a route handler; and checking two copies of a resource (a primary and a fallback) fits §any§.

**Common mistakes**
- Using §Promise.all§ where a partial result would still be useful (§allSettled§).
- Expecting §race§ to **cancel** the slower promises.
- Expecting §race§ to ignore a failure (§any§ does that).
- Not clearing the timer in a timeout (a leak that keeps Node alive).
- Forgetting §AggregateError§ and the §errors§ array in §any§.
- Passing an **empty list** to §race§ (never settles) or §any§ (rejects at once).
- Not checking §status§ before reading §value§ or §reason§ from §allSettled§ results.
- Starting the promises **before** you know you need them.

**One-line answer:** allSettled gives a report of everything and never rejects, race takes the first to settle (a timeout), and any takes the first success and rejects with an AggregateError only if all fail.`,
          ["Which of the four never rejects, and what does its result look like?", "What is the difference between Promise.race and Promise.any?", "How would you implement a timeout with Promise.race?", "What is an AggregateError and where do the reasons live?", "What does Promise.race([]) do? And Promise.any([])?", "Are the losing promises in a race cancelled?", "Which method would you use for a dashboard with several independent widgets?"]),
        iq("3. Async JavaScript", "promises-vs-async-await", "Promise vs async/await? Promise.all vs allSettled vs race vs any?", "async/await is syntax over promises; the combinators differ in how they treat failures and which result they return.", "MEDIUM", ["Promises", "async await", "Promise.all"],
`A promise represents a value that will arrive later (pending, fulfilled or rejected); async/await is syntax over promises that lets you write asynchronous code in a sequential style with try/catch. Promise.all waits for all and fails fast on the first rejection, allSettled waits for all and reports each outcome, race settles with the first to settle, and any resolves with the first to succeed.`,
`**Promise vs async/await**
- A **promise** is an object with a state (pending, fulfilled, rejected) and a result; you attach §.then§, §.catch§, §.finally§.
- **§async§ functions** always return a promise; **§await§** pauses that function until the promise settles (the rest runs as a microtask) and unwraps the value or throws the rejection.
§§§js
// promise chain
fetch(url).then((r) => r.json()).then(render).catch(handle).finally(hideSpinner);

// async/await: the same, sequential style
async function load() {
  try { const r = await fetch(url); render(await r.json()); }
  catch (e) { handle(e); }
  finally { hideSpinner(); }
}
§§§
They compile to the same machinery. Use async/await for readability; use promise combinators for concurrency.

**Sequential vs parallel (measured)**
§§§js
await wait(50); await wait(50);                  // about 100 ms: one after another
await Promise.all([wait(50), wait(50)]);         // about 50 ms: concurrent
§§§
**The most common performance bug:** awaiting independent calls one after another (a request waterfall). Start them together, then await.

**The combinators (results from running them)**
| Method | Resolves when | Rejects when | Returns | Example result |
|---|---|---|---|---|
| **§Promise.all§** | **All** fulfil | **First** rejection (fail fast) | Array of values, in order | One rejected: rejects with that error |
| **§Promise.allSettled§** | All **settle** | Never | Array of §{status, value or reason}§ | §["fulfilled","rejected"]§ |
| **§Promise.race§** | The first **settles** (either way) | The first settles as rejected | First result | the fastest: §"fast"§ |
| **§Promise.any§** | The first **fulfils** | All reject (§AggregateError§) | First success | §"y"§ after §x§ failed |
- **all:** when you need every result (page needs user **and** orders). **allSettled:** when partial success is acceptable (batch uploads). **race:** timeouts (§Promise.race([fetch(), timeout(5000)])§). **any:** first successful mirror or fallback source.
- A rejected promise inside §Promise.all§ does **not cancel** the others; they keep running. Cancel with §AbortController§.

**Error handling**
- §await§ inside §try/catch§; or §.catch§ on the chain. An **unhandled rejection** crashes Node by default (and logs a console error in browsers).
- §async§ functions convert thrown errors into rejections; forgetting §await§ means a rejection escapes your §try/catch§.
- §forEach§ with §async§ callbacks does **not** wait; use §for...of§ with §await§ for sequential, or §Promise.all(array.map(async ...))§ for parallel.

**Real-time example**
A dashboard needs profile, orders and notifications. §Promise.all([getProfile(), getOrders(), getNotifications()])§ loads in the time of the slowest call. If notifications are optional, use §allSettled§ and show the rest when notifications fail.

**Common mistakes**
- Serial awaits for independent calls.
- §await§ in a loop where parallelism is safe, or parallel where order or rate limits matter.
- Missing §return§ inside §.then§ chains.
- Not handling rejections; swallowing errors with an empty §catch§.
- Using §async§ in §forEach§.

**One-line answer:** async/await is syntax over promises; all fails fast, allSettled reports everything, race takes the first to settle, any takes the first success.`,
          ["What does an async function return?", "How do you run independent requests in parallel?", "Does Promise.all cancel the other promises when one rejects?", "How do you add a timeout to a fetch with Promise.race?", "Why doesn't forEach wait for async callbacks?"], ["explain-the-event-loop", "what-is-a-closure"]),
        iq("3. Async JavaScript", "how-async-await-works-internally", "What happens internally when you use async/await?", "An async function runs synchronously until its first await and always returns a promise; each await pauses it and schedules the rest as a microtask when the awaited promise settles, which is a generator driven by promises, and a throw becomes a rejection.", "MEDIUM", ["async await", "Promises", "Generators", "Microtasks", "Event loop", "JavaScript"],
`An async function always returns a promise and runs synchronously until its first await. At each await it pauses and registers the rest of the function as a continuation (a microtask) on the awaited promise, and when the promise settles the function resumes with the value, or the error is thrown back into it so try and catch work. In effect it is a generator driven by promises.`,
`**The mental model: a generator plus a promise runner**
async and await are syntax on top of promises. The engine suspends and resumes the function the way a generator does, and a small runner connects the two: it takes what the function yields (the awaited value), waits for that promise, and then resumes the function with the result or throws the error into it. Here is a simplified runner (the idea behind Babel's older async transform), run next to the real thing:
§§§js
// 1) async/await is generators + promises (a simplified runner, like Babel's asyncToGenerator)
function spawn(genFn) {
  return new Promise((resolve, reject) => {
    const it = genFn();
    function step(method, arg) {
      let r;
      try { r = it[method](arg); } catch (err) { return reject(err); }   // the generator threw: reject
      if (r.done) return resolve(r.value);                              // returned: resolve
      Promise.resolve(r.value).then((v) => step("next", v), (e) => step("throw", e));   // await: wait, then resume
    }
    step("next");
  });
}
const sleep = (ms, v) => new Promise((r) => setTimeout(r, ms, v));

async function realVersion() {
  console.log("real: start");
  const a = await sleep(10, 1);
  try { await Promise.reject(new Error("boom")); } catch (e) { console.log("real: caught", e.message); }
  return a + 1;
}
function generatorVersion() {
  return spawn(function* () {
    console.log("gen:  start");
    const a = yield sleep(10, 1);
    try { yield Promise.reject(new Error("boom")); } catch (e) { console.log("gen:  caught", e.message); }
    return a + 1;
  });
}
console.log("results:", await realVersion(), await generatorVersion());
§§§
Both versions printed the same: start, "caught boom" (the rejected promise was thrown **into** the function, so §try/catch§ worked) and the result §2§.

**The rules that follow from this (each one measured)**
§§§js
const sleep = (ms, v) => new Promise((r) => setTimeout(r, ms, v));

// 2) ordering: the part before the first await is synchronous, the rest is a microtask
const order = [];
const f = async () => { order.push("f start"); await null; order.push("f after await"); };
f(); order.push("sync after calling f");
await Promise.resolve();
console.log(order.join(" | "));

// 3) ticks: await of a native promise / plain value / thenable (microtask turns before the continuation runs)
async function ticks(label, value) {
  let n = 0, running = true;
  (function tick() { if (running) Promise.resolve().then(() => { n++; tick(); }); })();
  await value;
  running = false;
  console.log(label.padEnd(26), "microtask turns while waiting:", n);
}
await ticks("await 42", 42);
await ticks("await Promise.resolve()", Promise.resolve());
await ticks("await a thenable", { then(res) { res(); } });
await ticks("await async fn returning", (async () => 1)());

// 4) return value is always a promise; throw inside becomes a rejection
const g = async () => { throw new Error("x"); };
const p = g(); console.log("async fn returns a promise:", p instanceof Promise);
await p.catch((e) => console.log("rejected with:", e.message));
§§§
| Rule | What I measured |
|---|---|
| The part before the first §await§ runs **synchronously** | Order: §f start§, then §sync after calling f§, then §f after await§ |
| An async function **returns a promise**, always | §true§ |
| A throw inside becomes a **rejection** | §rejected with: x§ |
| The code after an §await§ is a **microtask** | it ran after the synchronous code, before any timer |
| Awaiting a plain value or a native promise costs **one** microtask turn | §await 42§: 1 turn, §await Promise.resolve()§: 1 turn, awaiting an async function's promise: 1 turn |
| Awaiting a **thenable** (an object with §then§) costs **two** turns | §await { then(res) { res(); } }§: 2 turns |

**Step by step for §const a = await sleep(10, 1)§**
1. §sleep(10, 1)§ is evaluated and returns a promise.
2. §await§ passes it through §Promise.resolve§ (a native promise is used as it is) and attaches the continuation.
3. The function is **suspended**: control returns to the caller, which gets the function's own promise.
4. The call stack empties and the event loop continues with other work.
5. When the promise resolves, a microtask resumes the function with §a = 1§.
6. A §return§ resolves the function's promise; a throw rejects it.

**Sequential or parallel**
§§§js
const sleep = (ms, v) => new Promise((r) => setTimeout(r, ms, v));

// 5) sequential vs parallel awaits
let t = Date.now();
await sleep(100); await sleep(100); await sleep(100);
console.log("3 awaits in a row ms:", Math.round((Date.now() - t) / 50) * 50);
t = Date.now();
await Promise.all([sleep(100), sleep(100), sleep(100)]);
console.log("Promise.all ms:", Math.round((Date.now() - t) / 50) * 50);

// 6)forEach does not wait
const seen = [];
[1, 2, 3].forEach(async (n) => { await sleep(10); seen.push(n); });
seen.push("after forEach");
await sleep(50);
console.log(seen.join(","));
for (const n of [4, 5]) { await sleep(5); seen.push(n); }
console.log(seen.join(","));
§§§
Three awaits in a row took about **300 ms**, §Promise.all§ about **100 ms**: awaits run one after the other unless you start the promises first. And §forEach§ does **not** wait: it printed "after forEach" first, then 1, 2, 3, while §for...of§ with §await§ ran each step in order.

**Where it matters**
- **Performance:** independent requests belong in §Promise.all§, not in a chain of awaits.
- **Error handling:** §try/catch§ around an await catches a rejection; an un-awaited promise that rejects is an unhandled rejection.
- **Ordering puzzles:** "which logs first" questions depend on the synchronous part and the microtask turns above.
- **Top-level await** in modules works because the module itself is treated as an async body.

**Common mistakes**
- Awaiting independent calls one by one.
- §await§ inside §forEach§ (use §for...of§ or §Promise.all§ with §map§).
- Forgetting that the function returns a promise, so §return value§ must be awaited by the caller.
- Thinking the whole async function is asynchronous: the start is synchronous.
- A floating promise (no await, no catch).
- §return await§ outside a §try§ when not needed: it adds a turn, and it is only needed to catch the error in the same function.

**One-line answer:** an async function is a promise-returning generator: it runs synchronously to the first await, then each await suspends it and resumes it in a microtask with the value or the thrown error.`,
          ["Why is the code before the first await synchronous?", "How many microtask turns does await take, and why does a thenable take more?", "How do you run three requests in parallel with async/await?", "Why does forEach not wait for an async callback?", "What is the difference between return and return await inside try?"], ["promises-vs-async-await", "explain-the-event-loop", "what-is-a-promise-in-javascript", "event-loop-output-order-timeout-promise-microtask-async", "iterators-generators-and-symbol-iterator"]),
        iq("3. Async JavaScript", "abortcontroller-cancel-requests-and-async-race-conditions", "How does AbortController help cancel ongoing requests? How do you handle race conditions in asynchronous code?", "Pass controller.signal to fetch and call abort() to cancel it (the promise rejects with an AbortError); for races, make the latest request win by aborting the previous one or by comparing a request counter before using the result.", "MEDIUM", ["AbortController", "fetch", "Race conditions", "Async", "Cancellation", "JavaScript"],
`An AbortController gives you a signal that you pass to fetch (or any API that accepts one); calling controller.abort() cancels the request and rejects its promise with an AbortError, which you ignore. Race conditions happen when responses arrive in a different order than the requests were made, so I make the latest request win by aborting the previous one (or by checking a request counter) before I use a result.`,
`**The API (all measured against a local HTTP server I could slow down)**
§§§js
const controller = new AbortController();
const promise = fetch(url, { signal: controller.signal });
controller.abort();                          // cancel it (or: controller.abort(new Error("user pressed cancel")))
// promise rejects with a DOMException whose name is "AbortError"
§§§
| What I ran | Result |
|---|---|
| §abort()§ 30 ms into a 500 ms request | rejected with §AbortError§ ("This operation was aborted"), §signal.aborted§ is §true§ |
| §abort(new Error("user pressed cancel"))§ | the promise rejected with that error: the **reason** is yours |
| §fetch(url, { signal: AbortSignal.timeout(40) })§ | rejected with §TimeoutError§ ("The operation was aborted due to timeout") |
| §AbortSignal.any([userSignal, AbortSignal.timeout(1000)])§ and the user aborted after 20 ms | rejected with §AbortError§ (the first of several signals wins) |
| An already aborted signal | rejects at once, before any work starts |

**What abort() really does**
- It rejects the promise and **closes the connection**, so the browser stops waiting and the server can notice (my test server saw the close and stopped its work).
- It does **not** undo what the server already did. A cancelled POST may still have been processed, so make writes idempotent.
- It only works with APIs that accept a signal. Wrapping a promise in §Promise.race§ with a timeout does **not** cancel the real work.

**Handling the error**
§§§js
try {
  const res = await fetch(url, { signal });
  render(await res.json());
} catch (err) {
  if (err.name === "AbortError") return;     // we cancelled it ourselves: not a failure
  if (err.name === "TimeoutError") showTimeout();
  else throw err;
}
§§§

**Making your own function cancellable**
§§§js
function delay(ms, { signal } = {}) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();                          // already aborted: fail at once
    const timer = setTimeout(resolve, ms, "done");
    signal?.addEventListener("abort", () => {          // abort later: clean up and reject
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}
§§§
This printed §AbortError§ when aborted after 10 ms (the timer was cleared) and when given an already aborted signal.

**The race condition (measured)**
The user types "a" and then "ab". The request for "a" is slow (150 ms), the request for "ab" is fast (30 ms), so the **old** answer arrives last.
| Approach | Responses arrived | On screen |
|---|---|---|
| No protection | "ab", then "a" | **"a" (stale: wrong)** |
| Abort the previous request when a new one starts | only "ab" completed | "ab" |
| A request counter: ignore a response unless it belongs to the latest request | "ab", then "a" (ignored) | "ab" |
§§§js
// latest wins by aborting
let controller;
async function search(q) {
  controller?.abort();                       // cancel the previous request
  controller = new AbortController();
  try {
    const res = await fetch("/search?q=" + q, { signal: controller.signal });
    show(await res.json());
  } catch (err) {
    if (err.name !== "AbortError") throw err;
  }
}

// latest wins without cancelling (works for any async work)
let latest = 0;
async function search2(q) {
  const mine = ++latest;
  const data = await load(q);
  if (mine === latest) show(data);           // a newer call exists: drop this result
}
§§§

**Other ways to deal with races**
| Situation | Technique |
|---|---|
| Typing, tab switches, route changes | Latest wins: abort or compare a counter |
| Many clicks on a "save" button | Disable it while saving, or send an idempotency key |
| Updates that must run in order | A promise queue that runs one at a time (see the Node race-condition question) |
| Same request from several places | Share the in-flight promise (cache by key) |
| Data libraries | TanStack Query cancels and de-duplicates for you |
| React effects | Abort in the effect cleanup (see the React race-condition question) |

**Common mistakes**
- Treating §AbortError§ as a real failure and showing an error message.
- One controller reused after it was aborted: a signal can only abort **once**; create a new controller per request.
- No timeout at all on a request (§AbortSignal.timeout(ms)§ is one line).
- Believing abort undoes a write on the server.
- Using a flag like §ignore = true§ but still letting the request finish and use the network: abort saves the work too.
- Never removing the abort listener on a long-lived signal.

**One-line answer:** pass §controller.signal§ to fetch and call §abort()§ to cancel; for races make the latest request win by aborting the previous one or by ignoring any response whose request is no longer the latest, and make writes idempotent because abort does not undo them.`,
          ["How do you add a timeout to a fetch?", "What error does an aborted fetch throw, and how do you tell it from a real failure?", "Does aborting a POST undo it on the server?", "How do you cancel a request in a React useEffect?", "How is a request counter different from AbortController?"], ["api-calls-and-race-conditions-in-react", "nodejs-race-conditions-shared-data-concurrency", "promise-allsettled-race-any", "debounce-vs-throttle", "javascript-web-apis"]),
        iq("4. Data and the DOM", "shallow-vs-deep-copy", "Shallow copy vs deep copy: what is the difference and how do you deep copy?", "A shallow copy duplicates the top level only and shares nested objects; a deep copy duplicates everything.", "MEDIUM", ["Copying", "Objects", "structuredClone"],
`A shallow copy (spread, Object.assign, slice) copies only the top-level properties, so nested objects and arrays are still shared with the original; a deep copy duplicates the whole structure. structuredClone is the modern built-in deep copy; JSON.parse(JSON.stringify(x)) is a quick hack that loses dates, functions, undefined, Maps and Sets, and fails on circular references.`,
`**Shallow copy**
§§§js
const src = { n: 1, nested: { x: 1 } };
const copy = { ...src };            // also Object.assign({}, src), arr.slice(), [...arr]
copy.nested.x = 99;
src.nested.x;                       // 99: the nested object is the SAME object
§§§
Primitives are copied by value; objects are copied by **reference**. Changing a top-level field of the copy does not affect the original, but changing a nested field does.

**Deep copy options (results from running them)**
| Method | Dates | Map and Set | Functions | undefined | Circular refs | Notes |
|---|---|---|---|---|---|---|
| **§structuredClone(x)§** | Kept as Date | Kept | **Throws** (§DataCloneError§) | Kept | **Supported** | Built in (modern browsers, Node 17+); no class prototypes or getters |
| **§JSON.parse(JSON.stringify(x))§** | Becomes a **string** | Lost | **Dropped** | **Dropped** | **Throws** | Fast hack for plain data only |
| **Recursive function / Lodash §cloneDeep§** | Depends | Depends | Copied by reference | Depends | Needs care | Full control, or a library |
§§§js
structuredClone({ d: new Date(0), m: new Map([[1, 2]]) });     // keeps Date and Map instances
JSON.parse(JSON.stringify({ d: new Date(0) })).d;             // "1970-01-01T00:00:00.000Z" (a string)
const circular = {}; circular.self = circular;
structuredClone(circular);                                    // works; JSON.stringify(circular) would throw
§§§

**A simple recursive deep clone (for interviews)**
§§§js
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return seen.get(value);                 // circular references
  if (value instanceof Date) return new Date(value);
  const out = Array.isArray(value) ? [] : {};
  seen.set(value, out);
  for (const key of Reflect.ownKeys(value)) out[key] = deepClone(value[key], seen);
  return out;
}
§§§
Discuss: Map/Set/RegExp/class instances need extra cases, and prototypes are not preserved here.

**When copying matters**
- **State updates in React and Redux:** never mutate; create a new top-level object (a shallow copy of the path you change is enough: §{ ...state, user: { ...state.user, name } }§). Deep copying everything is wasteful and breaks memoisation.
- **Defensive copies** of configuration, test fixtures, undo history.
- **Immer** gives immutable updates with mutable-looking code.

**Real-time example**
A form "reset to defaults" button copies the default values with §{ ...defaults }§; later edits to a nested address object changed the defaults too (shared nested object). §structuredClone(defaults)§ fixed it.

**Common mistakes**
- Assuming spread is a deep copy.
- JSON round trip on data with dates, Maps or §undefined§.
- Deep cloning large objects on every render.
- Passing functions or DOM nodes to §structuredClone§.

**One-line answer:** spread copies one level; structuredClone copies everything it supports; JSON is a lossy shortcut.`,
          ["Why does changing a nested field of a spread copy change the original?", "What does JSON.parse(JSON.stringify(x)) lose?", "What can't structuredClone copy?", "How do you update nested state immutably in React?", "How do you handle circular references in a custom deep clone?"], ["what-is-a-closure", "map-filter-reduce"]),
        iq("4. Data and the DOM", "map-filter-reduce", "Explain map, filter and reduce with an example", "Three array methods that return new values without mutating: transform, select and combine.", "EASY", ["Arrays", "map filter reduce", "Functional programming"],
`map returns a new array by transforming each element, filter returns a new array with only the elements that pass a test, and reduce folds the array into a single value (a number, object or another array) using an accumulator. None of them mutate the original array, and they can be chained, which makes data transformations readable.`,
`**The three at a glance**
| Method | Callback returns | Result | Length |
|---|---|---|---|
| §map§ | The new value for each element | New array | Same as the input |
| §filter§ | §true§ to keep, §false§ to drop | New array | Shorter or equal |
| §reduce§ | The next accumulator | **Any single value** | n/a |

**Example: orders (results from running it)**
§§§js
const orders = [
  { id: 1, price: 50, paid: true },
  { id: 2, price: 30, paid: false },
  { id: 3, price: 20, paid: true },
];
orders.map((o) => o.id);                                   // [1, 2, 3]
orders.filter((o) => o.paid).map((o) => o.id);             // [1, 3]
orders.filter((o) => o.paid).reduce((sum, o) => sum + o.price, 0);   // 70
§§§
**Chaining** reads left to right: select what you want, transform it, then combine.

**reduce is more than a sum**
§§§js
// group ids by paid status
orders.reduce((acc, o) => ((acc[o.paid ? "paid" : "unpaid"] ??= []).push(o.id), acc), {});
// { paid: [1, 3], unpaid: [2] }
§§§
Other uses: counting (frequency maps), building lookup objects, flattening, running pipelines, implementing §map§ or §filter§ yourself.

**Important details**
- **Always give §reduce§ an initial value.** Without it, an empty array throws a §TypeError§, and the first element is used as the accumulator, which has the wrong type for non-sum cases.
- **They do not mutate** the original (§orders.map(...) !== orders§ is true). Do not mutate inside the callback.
- **§map§ is not §forEach§:** use §forEach§ (or §for...of§) for side effects; use §map§ when you need the result.
- **The §parseInt§ trap:** §["1","2","3"].map(parseInt)§ returns §[1, NaN, NaN]§ because §map§ passes (value, index, array) and §parseInt§ uses the index as the radix. Use §.map(Number)§ or §.map((s) => parseInt(s, 10))§.
- Each chained call creates an intermediate array; for huge arrays use a single §reduce§ or a loop. Newer helpers: §flatMap§, §Array.prototype.toSorted§, §Object.groupBy§.

**Implementing them (common interview task)**
§§§js
Array.prototype.myMap = function (fn, thisArg) {
  const out = [];
  for (let i = 0; i < this.length; i++) if (i in this) out[i] = fn.call(thisArg, this[i], i, this);
  return out;
};
§§§

**Real-time example**
A cart page: §items.filter(i => i.inStock).map(i => ({...i, total: i.price * i.qty}))§ prepares the rows, and §rows.reduce((s, r) => s + r.total, 0)§ gives the order total; in React the result is rendered with §map§ and §key§.

**Try it live**
Six small programs with a shopping cart, exam marks and a list of users (§map§, §filter§, §reduce§, counting users by age, chaining them, and the common mistakes) are on the Examples page: JavaScript, map, filter and reduce (§/examples/javascript/array-methods§).

**Common mistakes**
- Forgetting the initial value in §reduce§.
- Using §map§ and ignoring the result.
- Mutating the accumulator's source or the array being iterated.
- §async§ callbacks in §map§ (returns an array of promises; wrap with §Promise.all§).

**One-line answer:** map transforms, filter selects, reduce combines; all return new values and none mutate the original.`,
          ["What does reduce do without an initial value on an empty array?", "Why does ['1','2','3'].map(parseInt) return [1, NaN, NaN]?", "How would you implement map or filter with reduce?", "map vs forEach: what is the difference?", "How do you use map with async functions?"], ["shallow-vs-deep-copy", "what-is-a-closure"]),
        iq("4. Data and the DOM", "event-bubbling-capturing-delegation", "What are event bubbling, capturing and event delegation?", "Events travel down to the target (capture) and back up (bubble); delegation uses one listener on an ancestor.", "MEDIUM", ["DOM events", "Event delegation"],
`When an event happens, the browser sends it through three phases: capturing (from the window down to the target), the target itself, and bubbling (back up through the ancestors). Event delegation uses bubbling: one listener on a parent handles events from many children by checking event.target, which saves memory and works for elements added later.`,
`**The three phases**
1. **Capturing:** window -> document -> ... -> parent of the target (top down).
2. **Target:** the element that was clicked.
3. **Bubbling:** the event travels back up: target -> parent -> ... -> document -> window.
By default §addEventListener(type, handler)§ listens in the **bubbling** phase; pass §{ capture: true }§ (or §true§) to listen while it travels **down**.
§§§html
<div id="outer"><button id="btn">Click</button></div>
§§§
§§§js
outer.addEventListener("click", () => log("outer capture"), { capture: true });
btn.addEventListener("click",   () => log("button"));
outer.addEventListener("click", () => log("outer bubble"));
// click the button -> "outer capture", "button", "outer bubble"
§§§

**Useful properties and methods**
- **§event.target§:** the element that triggered the event (the innermost). **§event.currentTarget§:** the element the running listener is attached to.
- **§event.stopPropagation()§:** stop the event moving to further elements. **§stopImmediatePropagation()§:** also stop other listeners on the same element. **§preventDefault()§:** cancel the browser's default action (following a link, submitting a form); it does not stop propagation.
- Options: §{ once: true }§ (auto-remove), §{ passive: true }§ (promise not to call preventDefault, which keeps scrolling smooth on touch and wheel events), §{ signal }§ (remove with an §AbortController§).
- **Events that do not bubble:** §focus§, §blur§, §mouseenter§, §mouseleave§ (use §focusin§, §focusout§, §mouseover§, §mouseout§ if you need delegation).

**Event delegation**
§§§js
document.querySelector("#todo-list").addEventListener("click", (e) => {
  const item = e.target.closest("li[data-id]");        // find the list item, even if a child span was clicked
  if (!item || !e.currentTarget.contains(item)) return;
  deleteTodo(item.dataset.id);
});
§§§
**Benefits:** one listener instead of thousands (less memory and setup), handles **elements added later** (dynamic lists), and simpler cleanup.
**Cautions:** the event must bubble; deep handlers that call §stopPropagation§ break delegation; check §target§ carefully (§closest§); very frequent events (§mousemove§) are better handled directly or throttled.

**Real-time example**
A table with 1,000 rows each having Edit and Delete buttons: attach **one** click listener to the table body, read §data-action§ and §data-id§ from the clicked button. Rows added by pagination work with no extra code.

**In React**
React uses delegation internally: since React 17 it attaches listeners to the **root container** and dispatches its own synthetic events through the component tree, so §onClick§ handlers on many elements do not create many DOM listeners. React's §e.stopPropagation()§ stops React propagation; use §e.nativeEvent§ to reach the native event.

**Common mistakes**
- Mixing up §target§ and §currentTarget§.
- Using §stopPropagation§ casually (breaks analytics and delegated handlers elsewhere).
- Forgetting §closest()§ and missing clicks on child elements.
- Not removing listeners attached to §window§ or §document§ in components (leaks).
- Expecting §focus§ to bubble.

**One-line answer:** events capture down, hit the target, then bubble up; delegation uses that bubbling to handle many children with one listener on a parent.`,
          ["What is the difference between target and currentTarget?", "How do you listen during the capture phase?", "Which events don't bubble and what do you use instead?", "How does React handle events internally?", "What is the difference between stopPropagation and preventDefault?"], ["this-keyword", "map-filter-reduce"]),
        iq("4. Data and the DOM", "localstorage-vs-sessionstorage-vs-cookies", "What is the difference between localStorage and sessionStorage? When do you use each, and what about cookies?", "Both are synchronous string key-value stores per origin that are never sent to the server; localStorage lasts until cleared and is shared by every tab, sessionStorage lives and dies with one tab.", "EASY", ["Web Storage", "localStorage", "sessionStorage", "Cookies", "Browser"],
`Both are key-value stores in the browser: strings only, synchronous, limited to roughly 5 MB per origin, and never sent to the server. localStorage persists until you clear it and is shared by every tab of the same origin, while sessionStorage belongs to one tab and is gone when that tab closes, so I use localStorage for a theme or preferences and sessionStorage for temporary state such as a wizard step.`,
`**Side by side**
| | localStorage | sessionStorage | Cookie |
|---|---|---|---|
| Lifetime | Until cleared by code or the user | Until the **tab** closes (a reload keeps it) | Until it expires (or the session ends) |
| Scope | The origin (scheme + host + port), **all tabs** | The origin, **one tab** | The site, sent to the server |
| Shared between tabs | Yes | No: every tab has its own copy | Yes |
| Size | About 5 MB per origin (varies by browser) | About 5 MB per origin (varies by browser) | About 4 KB each |
| Sent with every request | No | No | **Yes** |
| Readable by JavaScript | Yes (so XSS can read it) | Yes | Not if it is §HttpOnly§ |
| Same API | §setItem§, §getItem§, §removeItem§, §clear§, §key§, §length§ | the same | §document.cookie§ (awkward) |
| Fires an event in other tabs | Yes: the §storage§ event | No | No |

**Practical examples**
- **localStorage:** the theme (dark or light), the language, a cart for a guest, "do not show this banner again".
- **sessionStorage:** the current step of a multi-step form, a draft the user should lose when the tab closes, a one-time redirect target after login.
- **Cookie:** the session id or refresh token (with §HttpOnly§, §Secure§ and §SameSite§), because the server needs it on every request. Never put tokens in localStorage: any XSS can read them (see the JWT storage question).

**It stores strings only (measured in a real browser)**
§§§js
localStorage.setItem("count", 5);
typeof localStorage.getItem("count");      // "string"  (the number was converted)
localStorage.setItem("obj", { a: 1 });
localStorage.getItem("obj");               // "[object Object]"  (not JSON!)
localStorage.getItem("missing");           // null      (not undefined)
§§§
So objects must go through §JSON.stringify§ and §JSON.parse§, and reading must handle a missing or broken value. A safe pair of helpers (run in the browser):
§§§js
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;                       // bad JSON, or storage blocked
  }
}
function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;                          // quota exceeded, or storage blocked (private mode)
  }
}

writeJson("prefs", { theme: "dark", fontSize: 16 });   // true
readJson("prefs", {});                                 // { theme: "dark", fontSize: 16 }
readJson("nothing", { theme: "light" });               // { theme: "light" }
localStorage.setItem("broken", "{not json");
readJson("broken", "fallback");                        // "fallback"
§§§

**What I measured with two tabs on the same origin**
| Step | Result |
|---|---|
| Tab 1 sets §localStorage.theme = "dark"§ and §sessionStorage.wizardStep = "2"§ | |
| Tab 2 (a new tab, same origin) reads them | §theme§ is §"dark"§; §wizardStep§ is §null§ and §sessionStorage.length§ is 0 |
| Tab 2 sets §theme = "light"§ and §wizardStep = "9"§ | Tab 1 sees §theme§ as §"light"§ after the change; its own §wizardStep§ is still §"2"§ |
| Tab 1 reloads | §sessionStorage§ is still there (reload keeps it) |
| §storage§ event | Fired in the **other** tab for §localStorage§ only: §{ key: "theme", oldValue: "light", newValue: "dark" }§; nothing for §sessionStorage§, and never in the tab that made the change |

**The storage event (sync tabs)**
§§§js
window.addEventListener("storage", (e) => {
  if (e.key === "theme") applyTheme(e.newValue);   // runs in the OTHER tabs only
});
§§§
This is how a logout or a theme change in one tab reaches the others.

**In React and Next.js**
- Wrap it in a hook (§useLocalStorage§) with the try/catch helpers above, and update state and storage together.
- On the server there is no §window§ or §localStorage§. In Next.js read it in an effect (or a client-only component), otherwise the server and client HTML differ and hydration warns. Reading it during the first render of a client component is the classic hydration mismatch.

**Limits and gotchas**
- **Strings only**, so numbers, booleans and objects need conversion.
- **Synchronous**: a large read or write blocks the main thread. For big or structured data use IndexedDB.
- **Quota**: §setItem§ throws a §QuotaExceededError§ when it is full, and storage can be blocked entirely (some private modes, blocked cookies). Always wrap it.
- **No expiry**: store a timestamp next to the value if you need one.
- **Per origin**: §http§ and §https§, and a different subdomain or port, have separate storage.
- **Not available in web workers or service workers.**
- **Not secret**: any script on the page can read it.
- The 5 MB figure is the commonly documented limit; I did not measure it here (the embedded browser I tested in accepted far more), so say "around 5 MB, browser dependent".

**Common mistakes**
- Storing JWTs or other secrets in localStorage.
- Forgetting §JSON.parse§ and getting a string (or §"false"§, which is truthy).
- Reading storage during render on the server (§window is not defined§).
- Expecting sessionStorage to be shared between tabs, or localStorage to expire by itself.
- Not catching §QuotaExceededError§.

**One-line answer:** localStorage is a per-origin string store that persists and is shared across tabs; sessionStorage is the same API scoped to one tab and cleared when it closes; neither is sent to the server, and neither is a safe place for secrets.`,
          ["Where would you store an access token, and why not in localStorage?", "How do you keep the theme in sync across tabs?", "What happens if the storage is full or blocked?", "What is the difference between localStorage and IndexedDB?", "Why does reading localStorage during render break hydration in Next.js?"], ["javascript-web-apis", "jwt-storage", "hydration-what-it-is-and-why-it-matters"]),
        iq("4. Data and the DOM", "garbage-collection-and-memory-leaks-in-javascript", "How does garbage collection work in JavaScript, and what causes memory leaks (including closures)?", "The engine frees values that are no longer reachable from the roots (mark and sweep, generational in V8); a leak is memory you no longer need but can still reach, such as forgotten timers and listeners, closures holding big data, unbounded caches and detached DOM nodes.", "HARD", ["Garbage collection", "Memory leaks", "Closures", "WeakMap", "Performance", "JavaScript"],
`JavaScript frees memory automatically: the engine finds the values that are still reachable from the roots (globals, the call stack, active closures) and frees the rest, using mark and sweep with generations in V8. A memory leak is memory you no longer need but that is still reachable, typically a forgotten timer or listener, a closure that keeps a large variable alive, an unbounded cache, or a detached DOM node.`,
`**How garbage collection works**
- **Reachability, not reference counting.** A value stays alive while a chain of references leads to it from a **root** (global object, the current call stack, active timers and listeners, module variables). Two objects that only point at each other are still collected if no root reaches them, so cycles are fine.
- **Mark and sweep.** The collector **marks** everything reachable from the roots, then **sweeps** (frees) what was not marked.
- **Generational (V8).** Most objects die young, so V8 splits the heap into a **young generation** (new space, cleaned often and quickly by a scavenger that copies the survivors) and an **old generation** (long-lived objects, cleaned less often by mark-sweep-compact). V8 reports spaces such as §new_space§ and §old_space§. Marking is **incremental and concurrent**, so pauses are short.
- **You cannot call it** in normal code. It runs when the engine decides. (For experiments, Node has §--expose-gc§ and §global.gc()§; never use that in production.)

**What I measured (Node 22, heap size from §process.memoryUsage().heapUsed§ after forcing a collection; numbers vary by machine)**
| Experiment | Heap |
|---|---|
| Baseline | 3 MB |
| 5 million small objects allocated and referenced | 232 MB, and **194 MB after a collection** (still reachable, so not freed) |
| The reference set to §null§, then a collection | **4 MB** (freed) |
| A closure that only uses a small number copied out of a big array | 4 MB (the array was freed) |
| A closure that uses the big array itself | **194 MB**; after the closure was released, 4 MB |
| A §Map§ with 50,000 entries whose keys became unreachable | 48 MB before and **47 MB after** (the Map still held every entry: a leak) |
| The same with a §WeakMap§ | 48 MB before and **6 MB after** (the entries went away with the keys) |
| A §setInterval§ whose callback closes over a big array, nothing else referencing it | **80 MB while running**, 4 MB after §clearInterval§ |
| 20 listeners that each close over a big array | **80 MB**; after removing the listeners **still 80 MB** while the unsubscribe functions were kept; **4 MB** after those were dropped |
| A §WeakRef§ and a §FinalizationRegistry§ on an object that became unreachable | §deref()§ returned §undefined§ after a collection, and the finalizer ran |
The default heap limit on this machine was about 4 GB (it depends on the machine and Node version); past it the process dies with "heap out of memory".

**The common leak sources, each with its fix**
| Leak | Why it happens | Fix |
|---|---|---|
| **Forgotten timers** (§setInterval§, long §setTimeout§) | The timer callback is a root and keeps everything it closes over | §clearInterval§ in cleanup (a React effect cleanup, a component's unmount) |
| **Event listeners never removed** | The emitter or DOM node references the handler, and the handler's scope | §removeEventListener§ / §off§, or an §AbortSignal§ passed to §addEventListener§ |
| **Closures holding big data** | A function keeps the variables it uses alive | Copy out what you need, null out the big variable, avoid capturing large objects |
| **Unbounded caches and Maps** | Entries are never removed | A size limit or TTL (LRU), or a §WeakMap§ keyed by the object |
| **Accidental globals** | §x = 5§ without a declaration (or a stray §window.foo§) lives forever | §"use strict"§ and modules, lint rules |
| **Detached DOM nodes** | An element removed from the page is still referenced from JavaScript | Drop the reference when you remove the element |
| **Growing arrays and logs** | A history or queue that only ever grows | Cap it, or drain it |
| **Promises that never settle** and subscriptions never closed | The pending callbacks stay reachable | Timeouts, cancellation, unsubscribe |
| **§console.log§ of big objects in DevTools** | The console keeps references | Remove logs, or close DevTools when profiling |

**Closures and memory (the specific interview point)**
A closure keeps alive the variables it **uses**, and in V8 closures created in the same scope **share one scope object**. So a small long-lived function can keep a big variable alive if another closure in that scope uses it. I measured exactly that: the listeners were removed from the emitter, but the **unsubscribe functions** (created in the same scope as the handler that used the big array) were still referenced, so 80 MB stayed until I dropped them too.
§§§js
function subscribe() {
  const payload = new Array(100000).fill(0).map((_, i) => ({ i }));   // big
  const handler = () => payload.length;
  bus.on("tick", handler);
  return () => bus.off("tick", handler);    // shares the scope with handler, so it keeps payload alive
}
§§§

**WeakMap, WeakSet, WeakRef and FinalizationRegistry**
- **WeakMap and WeakSet** hold their keys (objects only) **weakly**: an entry disappears when nothing else references the key. Use them to attach metadata to objects you do not own (private data, cached results) without preventing collection. They are not iterable and have no size.
- **WeakRef** gives you a reference that does not keep the object alive (§deref()§ may return §undefined§); **FinalizationRegistry** runs a callback after an object was collected. Both are timing-dependent and should not be used for program logic, only for caches and cleanup hints.

**How to find a leak (the process you can describe)**
1. **Notice:** memory grows over time and does not come back after the work finishes, page slows down, or the Node process restarts with "out of memory".
2. **Reproduce** with a repeated action (open and close a dialog, navigate between routes).
3. **Chrome DevTools, Memory tab:** take a **heap snapshot**, repeat the action many times, take another, and use the **comparison** view to see which objects grew and their **retainers** (what keeps them alive). The **allocation timeline** shows when objects were created.
4. **Performance monitor:** a JS heap line that only goes up, and a DOM node count that grows.
5. **In Node:** §process.memoryUsage()§ over time, §node --inspect§ with DevTools, or §v8.writeHeapSnapshot()§ to write a snapshot file (I did not run these; I used §--expose-gc§ for the measurements above).
6. **Fix the retainer**, then repeat to confirm the line is flat.

**Real-time example (React)**
A component subscribes to a WebSocket in an effect and never closes it: every mount adds a connection and a handler that holds the component's state. Fix: return a cleanup function from the effect that closes the socket and removes the listener.

**Common mistakes**
- Believing garbage collection means leaks cannot happen.
- Forgetting cleanup of intervals and listeners.
- A module-level §Map§ used as a cache with no limit.
- Capturing a big object in a long-lived closure.
- Using §WeakRef§ for program logic.
- Calling §global.gc()§ in production.

**One-line answer:** the garbage collector frees what is unreachable from the roots (mark and sweep, generational in V8); leaks are things you can still reach but no longer need, such as timers, listeners, closures over big data, unbounded caches and detached DOM nodes, found with heap snapshots and fixed by removing the retaining reference.`,
          ["How does mark and sweep work, and why are circular references not a problem?", "How can a closure cause a memory leak?", "When would you use a WeakMap instead of a Map?", "How do you find a memory leak in a web app, and in Node?", "What is the difference between a young and an old generation in V8?"], ["what-is-a-closure", "map-set-weakmap-weakset-vs-objects-and-arrays", "execution-context-lexical-environment-scope-chain", "react-render-a-large-list-virtualisation", "nodejs-race-conditions-shared-data-concurrency"]),
      ]),
    ],
  },
];

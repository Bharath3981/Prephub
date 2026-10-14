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
    id: "scope-chain",
    group: "Scope",
    title: "1. The scope chain: inner, outer, global",
    code: `const planet = "Earth";                  // outermost scope

function outer() {
  const country = "India";               // outer's scope

  function inner() {
    const city = "Hyderabad";            // inner's scope
    // Each name is looked up in inner, then outer, then the outermost scope.
    console.log(city);                   // found in inner
    console.log(country);                // not in inner: found in outer
    console.log(planet);                 // not in inner or outer: found outside
  }

  inner();
}
outer();

// A name that exists in no scope on the chain is an error.
try {
  console.log(galaxy);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
`,
  },
  {
    id: "scope-shadow",
    group: "Scope",
    title: "2. Shadowing: the nearest name wins",
    code: `const colour = "blue";                   // outer

function paint() {
  const colour = "red";                  // inner: hides (shadows) the outer one
  console.log("inside paint:", colour);  // the search stops at the first match
}

paint();
console.log("outside paint:", colour);   // the outer one was never changed
`,
  },
  {
    id: "scope-lexical",
    group: "Scope",
    title: "3. Lexical scope: where it is written, not where it is called",
    code: `const name = "outer";

function show() {
  return name;                           // show is WRITTEN next to the outer name
}

function run() {
  const name = "inner";
  return show();                         // called from here, where name is "inner"
}

console.log(run());                      // predict first: "outer" or "inner"?
`,
  },
  {
    id: "scope-hoisting",
    group: "Scope",
    title: "4. Creation phase: what exists before the code runs",
    code: `function demo() {
  console.log("a:", a);                  // var exists already, but is undefined
  console.log("hello:", hello());        // a function declaration is ready with its body

  try {
    console.log(b);                      // let exists but is not usable yet
  } catch (error) {
    console.log("b:", error.name);       // ReferenceError (temporal dead zone)
  }

  var a = 1;
  let b = 2;

  function hello() {
    return "hi";
  }
}

demo();
`,
  },
  {
    id: "scope-call-stack",
    group: "Scope",
    title: "5. The call stack: one context per call",
    code: `function third() {
  console.log("3 third: the innermost call");
}

function second() {
  console.log("2 second: start");
  third();
  console.log("2 second: end");
}

function first() {
  console.log("1 first: start");
  second();
  console.log("1 first: end");
}

console.log("global: start");
first();
console.log("global: end");

// Press Debug, step into each call and watch the Call stack panel grow and shrink.
`,
  },
  {
    id: "proto-lookup",
    group: "Prototypes",
    title: "1. Default settings with a prototype",
    code: `// App-wide defaults, and a user whose settings fall back to them.
const defaultSettings = { theme: "light", pageSize: 20, language: "en" };

const userSettings = Object.create(defaultSettings);   // the prototype is the defaults
userSettings.theme = "dark";                           // the user's own choice

console.log(userSettings.theme);                       // dark: found on userSettings itself
console.log(userSettings.pageSize);                    // 20: not own, found on the defaults
console.log(Object.hasOwn(userSettings, "pageSize"));  // false: inherited, not copied

// Change a default later: users who did not override it see the new value at once.
defaultSettings.pageSize = 50;
console.log(userSettings.pageSize);                    // 50

// Remove the user's own choice and the default shows again.
delete userSettings.theme;
console.log(userSettings.theme);                       // light
`,
  },
  {
    id: "proto-constructor",
    group: "Prototypes",
    title: "2. An API client: data per instance, methods shared",
    code: `function ApiClient(baseUrl, token) {
  this.baseUrl = baseUrl;                    // each client has its own data
  this.token = token;
}

ApiClient.prototype.buildRequest = function buildRequest(path) {
  return {                                   // stored ONCE, shared by every client
    url: this.baseUrl + path,
    headers: { Authorization: "Bearer " + this.token },
  };
};

const publicApi = new ApiClient("https://api.example.com", "token-1");
const adminApi = new ApiClient("https://admin.example.com", "token-2");

console.log(publicApi.buildRequest("/entries"));
console.log(adminApi.buildRequest("/users"));
console.log(publicApi.buildRequest === adminApi.buildRequest);         // true: one shared function
console.log(Object.getPrototypeOf(publicApi) === ApiClient.prototype); // true
console.log(publicApi instanceof ApiClient);                           // true
`,
  },
  {
    id: "proto-new",
    group: "Prototypes",
    title: "3. What new does, step by step",
    code: `function Logger(namespace) {
  this.namespace = namespace;
}

Logger.prototype.info = function info(message) {
  return "[" + this.namespace + "] " + message;
};

function myNew(Constructor, ...args) {
  const object = {};                                      // 1. create an empty object
  Object.setPrototypeOf(object, Constructor.prototype);   // 2. link it to Constructor.prototype
  const result = Constructor.apply(object, args);         // 3. run the constructor with this = object
  if (typeof result === "object" && result !== null) {    // 4. an object returned by the constructor wins
    return result;
  }
  return object;                                          // 5. otherwise return the new object
}

const authLog = myNew(Logger, "auth");
const dbLog = new Logger("db");

console.log(authLog.info("user signed in"));
console.log(dbLog.info("connected"));
console.log(authLog instanceof Logger, dbLog instanceof Logger);
`,
  },
  {
    id: "proto-inheritance",
    group: "Prototypes",
    title: "4. Custom errors: a hierarchy with prototypes",
    code: `function AppError(message, statusCode) {
  this.name = "AppError";
  this.message = message;
  this.statusCode = statusCode;
}
AppError.prototype = Object.create(Error.prototype);   // an AppError is an Error
AppError.prototype.constructor = AppError;

function NotFoundError(resource) {
  AppError.call(this, resource + " not found", 404);   // run the parent constructor
  this.name = "NotFoundError";
}
NotFoundError.prototype = Object.create(AppError.prototype);   // a NotFoundError is an AppError
NotFoundError.prototype.constructor = NotFoundError;

// An error handler decides the status from the type, using the prototype chain.
function toResponse(error) {
  if (error instanceof AppError) {
    return error.statusCode + " " + error.message;
  }
  return "500 Something went wrong";
}

console.log(toResponse(new NotFoundError("Entry")));    // 404 Entry not found
console.log(toResponse(new Error("database is down"))); // 500 Something went wrong

const missing = new NotFoundError("Entry");
console.log(missing instanceof NotFoundError, missing instanceof AppError, missing instanceof Error);

// The chain, link by link:
console.log(Object.getPrototypeOf(missing) === NotFoundError.prototype);                  // true
console.log(Object.getPrototypeOf(NotFoundError.prototype) === AppError.prototype);       // true
console.log(Object.getPrototypeOf(AppError.prototype) === Error.prototype);               // true
`,
  },
  {
    id: "proto-class",
    group: "Prototypes",
    title: "5. class is syntax over prototypes: repositories",
    code: `const userRows = [
  { id: 1, name: "Asha", passwordHash: "x9f2..." },
  { id: 2, name: "Ravi", passwordHash: "k4b8..." },
];

class Repository {
  constructor(name, rows) {
    this.name = name;
    this.rows = rows;
  }

  findById(id) {
    return this.rows.find(function match(row) {
      return row.id === id;
    });
  }
}

class UserRepository extends Repository {
  constructor(rows) {
    super("users", rows);                    // run the parent constructor
  }

  findById(id) {
    const user = super.findById(id);         // reuse the parent's method
    return user ? { id: user.id, name: user.name } : null;   // never expose the hash
  }
}

const users = new UserRepository(userRows);
console.log(users.findById(1));                                           // { id: 1, name: 'Asha' }
console.log(typeof Repository);                                           // "function": a class is a function
console.log(Object.hasOwn(Repository.prototype, "findById"));             // true: methods live on the prototype
console.log(Object.getPrototypeOf(users) === UserRepository.prototype);   // true
console.log(Object.getPrototypeOf(UserRepository.prototype) === Repository.prototype);  // true

try {
  UserRepository(userRows);                  // a class needs new
} catch (error) {
  console.log(error.name + ": " + error.message);
}
`,
  },
  {
    id: "proto-builtin",
    group: "Prototypes",
    title: "6. A real bug: {} as a dictionary",
    code: `// Count how many times each word was typed. (Words come from users, so any word is possible.)
const words = ["to", "be", "or", "not", "to", "be", "constructor"];

const plainCounts = {};                      // inherits from Object.prototype
for (const word of words) {
  plainCounts[word] = (plainCounts[word] || 0) + 1;
}
console.log(plainCounts.to);                           // 2: fine
console.log(typeof plainCounts.constructor);           // "string": the inherited function was used as a count!

// Fix: an object with no prototype has no inherited keys.
const safeCounts = Object.create(null);
for (const word of words) {
  safeCounts[word] = (safeCounts[word] || 0) + 1;
}
console.log(safeCounts.constructor);                   // 1: correct
console.log("toString" in {}, "toString" in safeCounts);   // true false

// A Map is the modern answer: no prototype keys, any key type.
const mapCounts = new Map();
for (const word of words) {
  mapCounts.set(word, (mapCounts.get(word) || 0) + 1);
}
console.log(mapCounts.get("constructor"));             // 1
`,
  },
  {
    id: "proto-shared-pitfall",
    group: "Prototypes",
    title: "7. Pitfall: shared state on a prototype",
    code: `// BUG: the array lives on the prototype, so every cart shares ONE array.
function Cart() {}
Cart.prototype.items = [];
Cart.prototype.add = function add(item) {
  this.items.push(item);
};

const asha = new Cart();
const ravi = new Cart();
asha.add("shoe");
console.log("ravi sees:", ravi.items);              // ravi sees asha's item

// FIX: methods on the prototype (shared), data in the constructor (per instance).
function SafeCart() {
  this.items = [];
}
SafeCart.prototype.add = function add(item) {
  this.items.push(item);
};

const ashaCart = new SafeCart();
const raviCart = new SafeCart();
ashaCart.add("shoe");
console.log("ravi sees:", raviCart.items);          // empty: its own array
`,
  },
  {
    id: "proto-mixin",
    group: "Prototypes",
    title: "8. Mixin: add events to a service",
    code: `// Reusable behaviour kept in a plain object ...
const Events = {
  on: function on(name, handler) {
    this.handlers = this.handlers || {};
    this.handlers[name] = this.handlers[name] || [];
    this.handlers[name].push(handler);
  },
  emit: function emit(name, data) {
    const list = (this.handlers && this.handlers[name]) || [];
    list.forEach(function call(handler) {
      handler(data);
    });
  },
};

// ... copied onto the prototype of any class that needs it.
function OrderService() {}
OrderService.prototype.place = function place(order) {
  this.emit("placed", order);
};
Object.assign(OrderService.prototype, Events);

const service = new OrderService();
service.on("placed", function sendEmail(order) {
  console.log("email: order", order.id, "confirmed");
});
service.on("placed", function updateStock(order) {
  console.log("stock: reduce", order.item);
});

service.place({ id: 101, item: "shoe" });
console.log(Object.hasOwn(service, "emit"));       // false: shared from the prototype
`,
  },
  {
    id: "inh-payment",
    group: "Inheritance",
    title: "1. Inheritance with constructors: payment methods",
    code: `function Payment(amount) {
  this.amount = amount;
}
Payment.prototype.fee = function fee() {
  return 0;
};
Payment.prototype.total = function total() {
  return this.amount + this.fee();            // this.fee() picks the most specific version
};
Payment.prototype.describe = function describe() {
  return "Payment of " + this.amount;
};

function CardPayment(amount) {
  Payment.call(this, amount);                 // run the parent constructor
}
CardPayment.prototype = Object.create(Payment.prototype);
CardPayment.prototype.constructor = CardPayment;

CardPayment.prototype.fee = function fee() {  // override: a card has a 2% fee
  return this.amount * 0.02;
};
CardPayment.prototype.describe = function describe() {
  return Payment.prototype.describe.call(this) + " by card";   // call the parent version
};

function UpiPayment(amount) {
  Payment.call(this, amount);
}
UpiPayment.prototype = Object.create(Payment.prototype);
UpiPayment.prototype.constructor = UpiPayment;
// UpiPayment does not override fee: it inherits "no fee" from Payment.

const card = new CardPayment(100);
const upi = new UpiPayment(100);

console.log(card.describe(), "->", card.total());     // overridden fee: 102
console.log(upi.describe(), "->", upi.total());       // inherited fee: 100
console.log(card instanceof Payment, upi instanceof CardPayment);   // true false
`,
  },
  {
    id: "inh-class",
    group: "Inheritance",
    title: "2. Inheritance with class: notification channels",
    code: `class Notifier {
  // The base class fixes the steps; subclasses fill in the details.
  send(user, message) {
    const text = this.format(user, message);
    return this.deliver(user, text);
  }

  format(user, message) {
    return "Hello " + user.name + ", " + message;
  }

  deliver(user, text) {
    throw new Error(this.constructor.name + " must implement deliver()");
  }
}

class EmailNotifier extends Notifier {
  deliver(user, text) {
    return "EMAIL to " + user.email + ": " + text;
  }
}

class SmsNotifier extends Notifier {
  format(user, message) {
    return super.format(user, message).slice(0, 40);   // reuse, then shorten for SMS
  }

  deliver(user, text) {
    return "SMS to " + user.phone + ": " + text;
  }
}

const asha = { name: "Asha", email: "asha@example.com", phone: "99999" };
const message = "your order has been shipped and will arrive tomorrow.";

console.log(new EmailNotifier().send(asha, message));
console.log(new SmsNotifier().send(asha, message));

try {
  new Notifier().send(asha, message);       // the base class cannot deliver by itself
} catch (error) {
  console.log(error.message);
}
`,
  },
  {
    id: "inh-delegation",
    group: "Inheritance",
    title: "3. Delegation with Object.create: request context",
    code: `// No constructors or classes: a shared prototype object and one object per request.
const baseContext = {
  log: function log(message) {
    console.log("[" + this.requestId + "] " + message);
  },
  isAdmin: function isAdmin() {
    return this.user !== null && this.user.role === "admin";
  },
};

function createContext(requestId, user) {
  const context = Object.create(baseContext);   // per-request object delegates to the shared one
  context.requestId = requestId;                // own data
  context.user = user;
  return context;
}

const first = createContext("req-1", { name: "Asha", role: "admin" });
const second = createContext("req-2", null);

first.log("handled, admin: " + first.isAdmin());
second.log("handled, admin: " + second.isAdmin());

// A change to the shared prototype reaches every context, existing or new.
baseContext.log = function log(message) {
  console.log("LOG " + this.requestId + ": " + message);
};
first.log("after the change");
console.log(Object.hasOwn(first, "log"), Object.getPrototypeOf(first) === baseContext);
`,
  },
  {
    id: "inh-composition",
    group: "Inheritance",
    title: "4. Composition instead of a deep hierarchy",
    code: `// Two kinds of exporter and an optional "log what you do" feature.
// With inheritance you would need CsvExporter, JsonExporter, LoggedCsvExporter, LoggedJsonExporter ...
// With composition you wrap the one you have.
function createCsvExporter() {
  return {
    export: function exportRows(rows) {
      return rows.map(function toLine(row) {
        return row.id + "," + row.name;
      }).join("\\n");
    },
  };
}

function createJsonExporter() {
  return {
    export: function exportRows(rows) {
      return JSON.stringify(rows);
    },
  };
}

function withLogging(exporter, label) {
  return {
    export: function loggedExport(rows) {
      console.log(label + ": exporting " + rows.length + " rows");
      return exporter.export(rows);
    },
  };
}

const rows = [
  { id: 1, name: "Asha" },
  { id: 2, name: "Ravi" },
];

console.log(createCsvExporter().export(rows));
console.log(withLogging(createJsonExporter(), "json").export(rows));
console.log(withLogging(withLogging(createCsvExporter(), "inner"), "outer").export(rows));
`,
  },
  {
    id: "inh-pitfalls",
    group: "Inheritance",
    title: "5. Classic inheritance mistakes",
    code: `function BaseService(name) {
  this.name = name;
  this.history = [];                            // data: must be one array per instance
}
BaseService.prototype.record = function record(entry) {
  this.history.push(entry);
};

// MISTAKE 1: Child.prototype = new Parent(): the parent's data lands on the shared prototype.
function OrderService() {}
OrderService.prototype = new BaseService("orders");

const orders1 = new OrderService();
const orders2 = new OrderService();
orders1.record("order 1 created");
console.log("orders2 history:", orders2.history);   // orders2 sees orders1's entry

// MISTAKE 2: forgetting to call the parent constructor.
function PaymentService() {}                        // no BaseService.call(this, ...)
PaymentService.prototype = Object.create(BaseService.prototype);

try {
  new PaymentService().record("payment 1");         // this.history does not exist
} catch (error) {
  console.log(error.name + ": " + error.message);
}

// FIX: link with Object.create and call the parent constructor.
function ReportService(name) {
  BaseService.call(this, name);
}
ReportService.prototype = Object.create(BaseService.prototype);
ReportService.prototype.constructor = ReportService;

const r1 = new ReportService("reports");
const r2 = new ReportService("reports");
r1.record("report 1 built");
console.log("r1:", r1.history, "r2:", r2.history);
`,
  },
  {
    id: "desc-basics",
    group: "Descriptors",
    title: "1. A property has hidden settings",
    code: `"use strict";   // without this, blocked changes fail silently instead of throwing

const user = { name: "Asha" };

// A normal property has all three switches on.
console.log(Object.getOwnPropertyDescriptor(user, "name"));

// defineProperty: any switch you leave out is OFF.
Object.defineProperty(user, "id", { value: 101 });
console.log(Object.getOwnPropertyDescriptor(user, "id"));

console.log(user.id);                        // 101: readable
console.log(Object.keys(user));              // [ 'name' ]: not enumerable, so hidden here
console.log(JSON.stringify(user));           // {"name":"Asha"}: and here

try {
  user.id = 202;                             // writable: false
} catch (error) {
  console.log(error.name + ": " + error.message);
}

try {
  delete user.id;                            // configurable: false
} catch (error) {
  console.log(error.name + ": " + error.message);
}
`,
  },
  {
    id: "desc-enumerable",
    group: "Descriptors",
    title: "2. Hide a field from JSON and loops (enumerable)",
    code: `const account = { id: 7, email: "asha@example.com" };

// The hash must stay readable by our code but never leak into JSON, logs or copies.
Object.defineProperty(account, "passwordHash", {
  value: "x9f2c1...",
  enumerable: false,
  writable: true,
  configurable: true,
});

console.log(account.passwordHash);                    // our code can still read it
console.log(Object.keys(account));                    // [ 'id', 'email' ]
console.log(JSON.stringify(account));                 // no passwordHash in the response
console.log({ ...account });                          // spread copies enumerable props only

const seen = [];
for (const key in account) {
  seen.push(key);
}
console.log(seen);                                    // [ 'id', 'email' ]

console.log(Object.getOwnPropertyNames(account));     // lists it: hidden, not private
console.log(Object.hasOwn(account, "passwordHash"));  // true
`,
  },
  {
    id: "desc-getter",
    group: "Descriptors",
    title: "3. A computed property with validation (get and set)",
    code: `"use strict";

function createCartItem(name, price) {
  const item = { name: name, price: price, _quantity: 1 };

  Object.defineProperty(item, "quantity", {
    enumerable: true,
    get: function getQuantity() {
      return this._quantity;
    },
    set: function setQuantity(value) {
      if (!Number.isInteger(value) || value < 1) {
        throw new RangeError("quantity must be a whole number of at least 1");
      }
      this._quantity = value;
    },
  });

  Object.defineProperty(item, "total", {            // read-only computed value
    enumerable: true,
    get: function getTotal() {
      return this.price * this._quantity;
    },
  });

  return item;
}

const shoe = createCartItem("shoe", 40);
shoe.quantity = 3;
console.log(shoe.total);                            // 120: computed when read

try {
  shoe.quantity = 0;                                // the setter rejects it
} catch (error) {
  console.log(error.name + ": " + error.message);
}

try {
  shoe.total = 1;                                   // no setter: read-only
} catch (error) {
  console.log(error.name + ": " + error.message);
}
console.log(shoe.quantity, shoe.total);
`,
  },
  {
    id: "desc-freeze-seal",
    group: "Descriptors",
    title: "4. preventExtensions vs seal vs freeze",
    code: `"use strict";

function createConfig() {
  return { apiUrl: "https://api.example.com", retries: 3 };
}

function attempt(label, work) {
  try {
    work();
    return "allowed";
  } catch (error) {
    return "blocked";
  }
}

function report(label, config) {
  const added = attempt("add", function add() { config.timeout = 5000; });
  const changed = attempt("change", function change() { config.retries = 5; });
  const removed = attempt("delete", function remove() { delete config.apiUrl; });
  console.log(label.padEnd(18), "add:", added, "| change:", changed, "| delete:", removed);
}

report("normal", createConfig());
report("preventExtensions", Object.preventExtensions(createConfig()));
report("seal", Object.seal(createConfig()));
report("freeze", Object.freeze(createConfig()));

const frozen = Object.freeze(createConfig());
console.log(Object.isFrozen(frozen), Object.isSealed(frozen), Object.isExtensible(frozen));
`,
  },
  {
    id: "desc-shallow",
    group: "Descriptors",
    title: "5. freeze is shallow: deepFreeze",
    code: `"use strict";

const settings = Object.freeze({
  appName: "PrepHub",
  database: { host: "localhost", port: 5432 },   // nested object
  features: ["search", "tags"],                  // nested array
});

try {
  settings.appName = "Other";
} catch (error) {
  console.log("top level:", error.name);         // blocked
}

settings.database.host = "evil.example.com";     // allowed: the nested object is not frozen
settings.features.push("beta");
console.log(settings.database.host, settings.features);

// A recursive freeze closes the gap.
function deepFreeze(value) {
  Object.getOwnPropertyNames(value).forEach(function freezeChild(name) {
    const child = value[name];
    if (typeof child === "object" && child !== null && !Object.isFrozen(child)) {
      deepFreeze(child);
    }
  });
  return Object.freeze(value);
}

const safe = deepFreeze({
  database: { host: "localhost", port: 5432 },
  features: ["search", "tags"],
});

try {
  safe.database.host = "evil.example.com";
} catch (error) {
  console.log("nested:", error.name);
}

try {
  safe.features.push("beta");
} catch (error) {
  console.log("array:", error.name);
}
`,
  },
  {
    id: "desc-immutable-state",
    group: "Descriptors",
    title: "6. Immutable state: copy instead of changing",
    code: `"use strict";

// State that must never be changed in place (React and Redux rely on this).
const state = Object.freeze({
  count: 1,
  user: Object.freeze({ name: "Asha", role: "editor" }),
});

try {
  state.count = 2;                               // mutation is blocked
} catch (error) {
  console.log(error.name);
}

// The right way: build a NEW object with the change.
function increment(current) {
  return Object.freeze({ ...current, count: current.count + 1 });
}

function promote(current) {
  return Object.freeze({ ...current, user: Object.freeze({ ...current.user, role: "admin" }) });
}

const next = increment(state);
const promoted = promote(next);

console.log(state.count, next.count);                 // 1 2: the old state is untouched
console.log(state.user.role, promoted.user.role);     // editor admin
console.log(state === next, state.user === next.user); // false true: unchanged parts are shared
console.log(Object.isFrozen({ ...state }));           // false: a copy is not frozen by itself
`,
  },
  {
    id: "loop-order",
    group: "Event loop",
    title: "1. Order: sync code, promises, then timers",
    code: `// A request handler: what runs first? Predict the numbers, then run it.
console.log("1 request received (sync)");

setTimeout(function writeAuditLog() {
  console.log("5 audit log written (timer, runs last)");
}, 0);

Promise.resolve()
  .then(function validate() {
    console.log("3 payload validated (promise)");
  })
  .then(function save() {
    console.log("4 saved to the database (promise)");
  });

console.log("2 response queued (sync)");
`,
  },
  {
    id: "loop-blocking",
    group: "Event loop",
    title: "2. A long task blocks everything (timers, clicks, rendering)",
    code: `// A heartbeat timer should fire after 10 ms ...
const start = Date.now();

setTimeout(function heartbeat() {
  const waited = Date.now() - start;
  console.log("heartbeat asked for 10 ms, waited at least 300 ms:", waited >= 300);
}, 10);

// ... but a synchronous report keeps the single thread busy for 300 ms.
function buildReport() {
  const end = Date.now() + 300;
  while (Date.now() < end) {
    // busy: nothing else can run on this thread
  }
  return "report ready";
}

console.log(buildReport());
console.log("sync code finished; only now can the timer run");
`,
  },
  {
    id: "loop-chunking",
    group: "Event loop",
    title: "3. Fix a long task: process in chunks",
    code: `const items = [];
for (let i = 1; i <= 1000; i++) {
  items.push(i);
}

// A user click arrives while the work is running.
setTimeout(function userClick() {
  console.log("user click handled between chunks");
}, 0);

function processInChunks(list, chunkSize, onDone) {
  let index = 0;
  let total = 0;

  function runChunk() {
    const end = Math.min(index + chunkSize, list.length);
    for (; index < end; index++) {
      total = total + list[index];
    }
    console.log("chunk done, processed", index);

    if (index < list.length) {
      setTimeout(runChunk, 0);      // give the event loop a turn, then continue
    } else {
      onDone(total);
    }
  }

  runChunk();
}

processInChunks(items, 250, function finished(total) {
  console.log("sum:", total);
});
`,
  },
  {
    id: "loop-await",
    group: "Event loop",
    title: "4. await splits a function in two",
    code: `function fetchUser(id) {
  return new Promise(function executor(resolve) {
    setTimeout(function respond() {
      resolve({ id: id, name: "Asha" });
    }, 50);
  });
}

async function showProfile(id) {
  console.log("1 loading profile ...");
  const user = await fetchUser(id);            // the function pauses here and returns a promise
  console.log("3 profile ready for", user.name);   // this part runs later, as a microtask
}

showProfile(1);                                // returns immediately
console.log("2 the page keeps rendering");     // runs before the profile is ready
`,
  },
  {
    id: "loop-foreach",
    group: "Event loop",
    title: "5. A classic bug: async inside forEach",
    code: `function wait(ms) {
  return new Promise(function executor(resolve) {
    setTimeout(resolve, ms);
  });
}

function saveItem(name) {
  return wait(20).then(function done() {
    console.log("  saved", name);
  });
}

async function saveAllBroken(names) {
  names.forEach(async function each(name) {   // forEach ignores the promises it gets back
    await saveItem(name);
  });
  console.log("broken: reports 'all saved' too early");
}

async function saveAllFixed(names) {
  await Promise.all(names.map(saveItem));     // wait for every promise
  console.log("fixed: reports 'all saved' after they finished");
}

async function main() {
  await saveAllBroken(["cart", "profile"]);
  await wait(100);                            // let the broken run finish its saves
  await saveAllFixed(["cart", "profile"]);
}

main();
`,
  },
  {
    id: "coll-map-basics",
    group: "Collections",
    title: "1. Map basics: a price list",
    code: `// A Map is a list of "key -> value" pairs. Here: fruit name -> price.
const prices = new Map();

prices.set("apple", 40);                  // add
prices.set("banana", 10);
prices.set("mango", 90);

console.log(prices.get("apple"));         // 40        read by key
console.log(prices.has("banana"));        // true      is it there?
console.log(prices.has("grape"));         // false
console.log(prices.size);                 // 3         how many entries

prices.set("apple", 45);                  // same key again: the value is replaced
console.log(prices.get("apple"));         // 45

prices.delete("banana");                  // remove
console.log(prices.size);                 // 2

for (const [fruit, price] of prices) {    // loop over all entries, in the order they were added
  console.log(fruit, "costs", price);
}
`,
  },
  {
    id: "coll-map-any-key",
    group: "Collections",
    title: "2. A Map key can be anything (an object cannot do this)",
    code: `// Which seat did each person book? The PERSON (an object) is the key.
const asha = { name: "Asha" };
const ravi = { name: "Ravi" };

// With a Map: each person is their own key.
const seatMap = new Map();
seatMap.set(asha, "A1");
seatMap.set(ravi, "B2");
console.log("Map:    Asha ->", seatMap.get(asha), "| Ravi ->", seatMap.get(ravi));

// With a plain object: keys are turned into text, and both people become "[object Object]".
const seatObject = {};
seatObject[asha] = "A1";
seatObject[ravi] = "B2";
console.log("Object: Asha ->", seatObject[asha], "| Ravi ->", seatObject[ravi]);
console.log("Object keys:", Object.keys(seatObject));

// The same happens with numbers and text: 1 and "1".
const byMap = new Map();
byMap.set(1, "number one");
byMap.set("1", "text one");
console.log("Map entries:", byMap.size);          // 2: they are different keys

const byObject = {};
byObject[1] = "number one";
byObject["1"] = "text one";
console.log("Object entries:", Object.keys(byObject).length);   // 1: the same key
`,
  },
  {
    id: "coll-map-size-order",
    group: "Collections",
    title: "3. Size and order: Map is predictable",
    code: `// Marks of students. Keys: "b", "a", 2, 1 (added in this order).

// An object puts number-like keys FIRST, whatever order you added them.
const marksObject = { b: 70, a: 90, 2: 50, 1: 60 };
console.log("Object order:", Object.keys(marksObject));        // [ '1', '2', 'b', 'a' ]

// A Map keeps exactly the order you added them.
const marksMap = new Map([["b", 70], ["a", 90], [2, 50], [1, 60]]);
console.log("Map order:   ", Array.from(marksMap.keys()));     // [ 'b', 'a', 2, 1 ]

// Counting entries.
console.log("Object count:", Object.keys(marksObject).length);   // needs a helper call
console.log("Map count:   ", marksMap.size);                     // just a property

// Adding and removing a lot is also what a Map is built for.
marksMap.delete("b");
marksMap.set("c", 80);
console.log("Map after delete and add:", Array.from(marksMap.keys()));
`,
  },
  {
    id: "coll-map-safe-keys",
    group: "Collections",
    title: "4. Safe keys: counting votes people type",
    code: `// People type their favourite food. Anything can be typed, even the word "constructor".
const votes = ["pizza", "burger", "pizza", "constructor", "constructor"];

// With a plain object.
const countsObject = {};
for (const vote of votes) {
  countsObject[vote] = (countsObject[vote] || 0) + 1;
}
console.log("object  pizza:", countsObject.pizza);                    // 2: fine
console.log("object  constructor:", countsObject.constructor);        // wrong: not a number
console.log("object  type:", typeof countsObject.constructor);

// With a Map.
const countsMap = new Map();
for (const vote of votes) {
  countsMap.set(vote, (countsMap.get(vote) || 0) + 1);
}
console.log("map     pizza:", countsMap.get("pizza"));                // 2
console.log("map     constructor:", countsMap.get("constructor"));    // 2: correct

// Why: every object already has hidden keys such as constructor and toString.
console.log("constructor" in {}, "toString" in {});                   // true true
console.log(new Map().has("constructor"));                            // false
`,
  },
  {
    id: "coll-map-cannot",
    group: "Collections",
    title: "5. What a Map cannot do as easily (an object is better)",
    code: `// The same person, as an object and as a Map.
const userObject = { name: "Asha", age: 30 };
const userMap = new Map([["name", "Asha"], ["age", 30]]);

// 1. Reading a value: the object is shorter.
console.log(userObject.name);              // Asha
console.log(userMap.get("name"));          // Asha   (needs .get)

// 2. JSON: an object works, a Map does not.
console.log(JSON.stringify(userObject));                       // {"name":"Asha","age":30}
console.log(JSON.stringify(userMap));                          // {}   a Map becomes empty
console.log(JSON.stringify(Object.fromEntries(userMap)));      // convert first, then it works

// 3. Copy and change: the object has a short syntax.
const updatedObject = { ...userObject, age: 31 };
console.log(updatedObject);
const updatedMap = new Map(userMap);
updatedMap.set("age", 31);                                      // longer: copy, then set
console.log(updatedMap.get("age"));

// 4. Taking values out: only the object can be destructured.
const { name, age } = userObject;
console.log(name, age);
// Map: const name = userMap.get("name"); const age = userMap.get("age");

// 5. Writing it in code: the object has a literal, the Map needs a constructor and pairs.
console.log("Use an object for a fixed record (name, age). Use a Map for a changing collection.");
`,
  },
  {
    id: "coll-set",
    group: "Collections",
    title: "6. Set: remove duplicates and check membership",
    code: `// Visitors who entered a shop today. Some entered more than once.
const visits = ["Asha", "Ravi", "Asha", "Meera", "Ravi", "Asha"];
console.log("visits:", visits.length);                 // 6

// A Set keeps each value only once.
const visitors = new Set(visits);
console.log("different people:", visitors.size);       // 3
console.log(Array.from(visitors));                     // [ 'Asha', 'Ravi', 'Meera' ]

visitors.add("Kiran");                                 // new: added
visitors.add("Asha");                                  // already there: ignored
console.log("after two adds:", visitors.size);         // 4

console.log(visitors.has("Meera"));                    // true
console.log(visitors.has("Zoya"));                     // false

visitors.delete("Ravi");
console.log(Array.from(visitors));                     // [ 'Asha', 'Meera', 'Kiran' ]

// Arrays can do "includes" too, but they search one item at a time;
// a Set looks the value up directly, which matters for big lists.
console.log(visits.includes("Meera"), visitors.has("Meera"));
`,
  },
  {
    id: "coll-weak",
    group: "Collections",
    title: "7. WeakMap and WeakSet: data that goes away with the object",
    code: `// WeakMap: keep a secret for an object, in a place the object itself does not show.
const secrets = new WeakMap();

class Account {
  constructor(owner, pin) {
    this.owner = owner;                      // visible
    secrets.set(this, { pin: pin });         // hidden: not a property of the account
  }

  checkPin(pin) {
    return secrets.get(this).pin === pin;
  }
}

const account = new Account("Asha", "4321");
console.log(account.checkPin("4321"), account.checkPin("0000"));    // true false
console.log(Object.keys(account));                                   // [ 'owner' ]
console.log(JSON.stringify(account));                                // {"owner":"Asha"}: no pin

// WeakSet: remember which objects we have already done something to.
const greeted = new WeakSet();

function greet(user) {
  if (greeted.has(user)) {
    return "already greeted " + user.name;
  }
  greeted.add(user);
  return "Hello " + user.name;
}

const ravi = { name: "Ravi" };
console.log(greet(ravi));                                            // Hello Ravi
console.log(greet(ravi));                                            // already greeted Ravi

// Why "weak": when ravi is no longer used anywhere in the program, JavaScript may free it,
// and its entry in the WeakSet disappears too. A normal Set would keep it forever.
// That is also why you cannot loop over a WeakMap or WeakSet, or ask for its size.
console.log(typeof greeted.size, typeof secrets.forEach);            // undefined undefined
`,
  },
  {
    id: "arr-map",
    group: "Array methods",
    title: "1. map: change every item",
    code: `// map returns a NEW array with one result for every item.
const prices = [100, 250, 40];

function addDelivery(price) {
  return price + 20;                       // Rs 20 delivery on every item
}

const withDelivery = prices.map(addDelivery);
console.log(prices);                       // [ 100, 250, 40 ]     the original is not changed
console.log(withDelivery);                 // [ 120, 270, 60 ]     same length, new values

// map is also how you turn objects into something else.
const products = [
  { name: "Shoe", price: 100 },
  { name: "Hat", price: 250 },
];

function toLabel(product) {
  return product.name + " - Rs " + product.price;
}

console.log(products.map(toLabel));        // [ 'Shoe - Rs 100', 'Hat - Rs 250' ]
console.log(products.map(toLabel).length === products.length);   // true: always the same length
`,
  },
  {
    id: "arr-filter",
    group: "Array methods",
    title: "2. filter: keep only the items that pass a test",
    code: `// filter returns a NEW array with only the items for which the function returns true.
const marks = [35, 72, 48, 90, 20];

function hasPassed(mark) {
  return mark >= 40;
}

const passed = marks.filter(hasPassed);
console.log(marks);                        // [ 35, 72, 48, 90, 20 ]   the original is not changed
console.log(passed);                       // [ 72, 48, 90 ]           can be shorter than the original

// With objects: keep the products that are in stock.
const products = [
  { name: "Shoe", inStock: true },
  { name: "Hat", inStock: false },
  { name: "Bag", inStock: true },
];

function isAvailable(product) {
  return product.inStock;
}

console.log(products.filter(isAvailable).map(function getName(p) { return p.name; }));   // [ 'Shoe', 'Bag' ]

// If nothing passes you get an empty array, not an error.
console.log(marks.filter(function above100(mark) { return mark > 100; }));               // []
`,
  },
  {
    id: "arr-reduce",
    group: "Array methods",
    title: "3. reduce: combine many items into one value",
    code: `// reduce walks through the array and keeps a running result (the "accumulator").
const cart = [
  { name: "Shoe", price: 100, quantity: 2 },
  { name: "Hat", price: 250, quantity: 1 },
  { name: "Bag", price: 40, quantity: 3 },
];

function addLine(total, item) {
  const lineTotal = item.price * item.quantity;
  console.log("total so far", total, "+", lineTotal);   // watch the accumulator grow
  return total + lineTotal;
}

const total = cart.reduce(addLine, 0);                   // 0 is the starting value
console.log("cart total:", total);                       // 570

// The result does not have to be a number: here an object that counts items by colour.
const colours = ["red", "blue", "red", "green", "red"];

function countColour(counts, colour) {
  counts[colour] = (counts[colour] || 0) + 1;
  return counts;
}

console.log(colours.reduce(countColour, {}));            // { red: 3, blue: 1, green: 1 }

// The biggest value.
function larger(best, current) {
  return current > best ? current : best;
}
console.log([35, 72, 48, 90, 20].reduce(larger));        // 90
`,
  },
  {
    id: "arr-reduce-group",
    group: "Array methods",
    title: "4. reduce: count users by age",
    code: `const users = [
  { firstName: "Bharath", lastName: "Baisetty", age: 35 },
  { firstName: "Siva", lastName: "Prasad", age: 38 },
  { firstName: "Suresh", lastName: "Pisupati", age: 45 },
  { firstName: "Naveen", lastName: "Kumar", age: 35 },
  { firstName: "Suman", lastName: "Shetty", age: 28 },
  { firstName: "Sivaram", lastName: "Nayapati", age: 40 },
];

console.log(users);

// Goal: how many users are there for each age?
// acc (accumulator) starts as an empty object {} and is returned after every user.
function countByAge(acc, curr) {
  if (acc[curr.age]) {
    acc[curr.age] = acc[curr.age] + 1;     // this age was seen before: add one
  } else {
    acc[curr.age] = 1;                     // first user with this age
  }
  return acc;                              // the next call receives this object
}

const output = users.reduce(countByAge, {});
console.log(output);                       // { '28': 1, '35': 2, '38': 1, '40': 1, '45': 1 }
`,
  },
  {
    id: "arr-chain",
    group: "Array methods",
    title: "5. Chain them: filter, then map, then reduce",
    code: `// Question: what is the total payable for the items that are in stock, after a 10% discount?
const items = [
  { name: "Shoe", price: 100, inStock: true },
  { name: "Hat", price: 250, inStock: false },
  { name: "Bag", price: 40, inStock: true },
  { name: "Belt", price: 60, inStock: true },
];

function isAvailable(item) {
  return item.inStock;
}

function applyDiscount(item) {
  return item.price * 0.9;                 // 10% off
}

function add(total, amount) {
  return total + amount;
}

const available = items.filter(isAvailable);   // step 1: keep what is in stock
console.log("1 in stock:", available.map(function getName(i) { return i.name; }));

const discounted = available.map(applyDiscount);   // step 2: change each price
console.log("2 discounted:", discounted);

const total = discounted.reduce(add, 0);           // step 3: add them up
console.log("3 total:", total);

// The same thing written as one chain.
console.log(items.filter(isAvailable).map(applyDiscount).reduce(add, 0));   // 180
`,
  },
  {
    id: "arr-mistakes",
    group: "Array methods",
    title: "6. Common mistakes",
    code: `"use strict";

// 1) map without return: every item becomes undefined.
const doubledWrong = [1, 2, 3].map(function double(n) {
  n * 2;                                   // no return
});
console.log(doubledWrong);                 // [ undefined, undefined, undefined ]

// 2) reduce on an EMPTY array without a starting value throws.
try {
  [].reduce(function add(a, b) { return a + b; });
} catch (error) {
  console.log(error.name + ": " + error.message);
}
console.log([].reduce(function add(a, b) { return a + b; }, 0));   // 0: always give a starting value

// 3) map is for making a new array. For side effects (printing, saving) use forEach.
[1, 2].forEach(function show(n) {
  console.log("item", n);
});

// 4) A classic: map(parseInt) passes the index as the second argument (the radix).
console.log(["1", "2", "3"].map(parseInt));            // [ 1, NaN, NaN ]
console.log(["1", "2", "3"].map(function toNumber(text) { return parseInt(text, 10); }));   // [ 1, 2, 3 ]

// 5) filter keeps the SAME objects: changing one changes the original too.
const users = [{ name: "Asha", active: true }];
const active = users.filter(function isActive(user) { return user.active; });
active[0].name = "Changed";
console.log(users[0].name);                            // Changed
`,
  },
  {
    id: "hof-takes-function",
    group: "Higher-order functions",
    title: "1. A function that takes a function",
    code: `// A higher-order function receives another function and uses it.
// "repeat" does not know WHAT to do; the caller decides.
function repeat(times, action) {
  for (let i = 1; i <= times; i++) {
    action(i);                              // call the function we were given
  }
}

function sayHello(number) {
  console.log("hello number", number);
}

repeat(3, sayHello);                        // we pass the function itself (no brackets)

// The same repeat does a different job with a different function.
function showStar(number) {
  console.log("*".repeat(number));
}
repeat(3, showStar);

// Real example: the caller supplies the rule.
function applyRule(prices, rule) {
  const result = [];
  for (const price of prices) {
    result.push(rule(price));
  }
  return result;
}

function tenPercentOff(price) {
  return price * 0.9;
}

function addDelivery(price) {
  return price + 20;
}

console.log(applyRule([100, 200], tenPercentOff));    // [ 90, 180 ]
console.log(applyRule([100, 200], addDelivery));      // [ 120, 220 ]
`,
  },
  {
    id: "hof-returns-function",
    group: "Higher-order functions",
    title: "2. A function that returns a function",
    code: `// A higher-order function can also build and return a new function.
function createMultiplier(factor) {
  return function multiply(number) {
    return number * factor;                 // remembers factor (a closure)
  };
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

console.log(double(10), triple(10));        // 20 30

// Real example: one tax function per country, built from the rate.
function createTaxCalculator(rate) {
  return function calculateTax(amount) {
    return amount * rate;
  };
}

const indiaGst = createTaxCalculator(0.18);
const ukVat = createTaxCalculator(0.2);

console.log("India GST on 1000:", indiaGst(1000));    // 180
console.log("UK VAT on 1000:", ukVat(1000));          // 200

// Real example: a greeting for each language.
function createGreeter(greeting) {
  return function greet(name) {
    return greeting + ", " + name + "!";
  };
}

const sayHi = createGreeter("Hi");
const sayNamaste = createGreeter("Namaste");
console.log(sayHi("Asha"), "|", sayNamaste("Ravi"));
`,
  },
  {
    id: "hof-builtin",
    group: "Higher-order functions",
    title: "3. You already use them: sort, setTimeout, map",
    code: `// These built-in functions are all higher-order: each one takes a function.

// 1) sort takes a function that decides the order.
const users = [
  { name: "Asha", age: 35 },
  { name: "Ravi", age: 28 },
  { name: "Meera", age: 41 },
];

function byAge(first, second) {
  return first.age - second.age;
}

const sorted = users.slice().sort(byAge);
console.log(sorted.map(function getName(u) { return u.name; }));    // [ 'Ravi', 'Asha', 'Meera' ]

// 2) setTimeout takes a function to run later.
setTimeout(function later() {
  console.log("3) timer function ran");
}, 100);

// 3) map, filter and reduce take a function for each item.
function isAdultOver30(user) {
  return user.age > 30;
}
console.log(users.filter(isAdultOver30).length);                     // 2

// 4) addEventListener (browser) takes a function to run on a click:
//    button.addEventListener("click", function onClick() { ... });

// 5) Promise.then takes a function for the result.
Promise.resolve(5).then(function show(value) {
  console.log("2) promise result:", value);
});
console.log("1) end of the script");
`,
  },
  {
    id: "hof-wrapper",
    group: "Higher-order functions",
    title: "4. Wrap a function to add behaviour (logging, once)",
    code: `// A higher-order function can take a function, add something around it, and return the new function.
function withLogging(fn, label) {
  return function logged(...args) {
    console.log("calling " + label + " with", args);
    const result = fn(...args);
    console.log(label + " returned", result);
    return result;
  };
}

function add(a, b) {
  return a + b;
}

const loggedAdd = withLogging(add, "add");
loggedAdd(2, 3);

// Run a function only the first time.
function once(fn) {
  let done = false;
  let result;

  return function runOnce(...args) {
    if (!done) {
      done = true;
      result = fn(...args);
    }
    return result;
  };
}

function connectToDatabase() {
  console.log("connecting ...");
  return "connection #1";
}

const connect = once(connectToDatabase);
console.log(connect());                    // connecting ... then connection #1
console.log(connect());                    // connection #1 (no second connect)

// Check the input before the real function runs.
function onlyForAdults(fn) {
  return function guarded(user) {
    if (user.age < 18) {
      return "not allowed";
    }
    return fn(user);
  };
}

function enter(user) {
  return user.name + " entered";
}

const enterClub = onlyForAdults(enter);
console.log(enterClub({ name: "Asha", age: 25 }));
console.log(enterClub({ name: "Kiran", age: 15 }));
`,
  },
  {
    id: "hof-build-own",
    group: "Higher-order functions",
    title: "5. Build your own map and filter",
    code: `// map and filter are just higher-order functions. Writing them shows there is no magic.
function myMap(list, transform) {
  const result = [];
  for (let i = 0; i < list.length; i++) {
    result.push(transform(list[i], i));
  }
  return result;
}

function myFilter(list, test) {
  const result = [];
  for (let i = 0; i < list.length; i++) {
    if (test(list[i], i)) {
      result.push(list[i]);
    }
  }
  return result;
}

function myReduce(list, combine, start) {
  let accumulator = start;
  for (let i = 0; i < list.length; i++) {
    accumulator = combine(accumulator, list[i]);
  }
  return accumulator;
}

const cart = [
  { name: "Shoe", price: 100, inStock: true },
  { name: "Hat", price: 250, inStock: false },
  { name: "Bag", price: 40, inStock: true },
];

function getPrice(item) {
  return item.price;
}
function isAvailable(item) {
  return item.inStock;
}
function add(total, price) {
  return total + price;
}

console.log(myMap(cart, getPrice));                                   // [ 100, 250, 40 ]
console.log(myFilter(cart, isAvailable).length);                      // 2
console.log(myReduce(myMap(cart, getPrice), add, 0));                 // 390

// Same results as the built-ins.
console.log(cart.map(getPrice), cart.filter(isAvailable).length);
`,
  },
  {
    id: "hof-pitfalls",
    group: "Higher-order functions",
    title: "6. Common mistakes",
    code: `"use strict";

// 1) Calling the function instead of passing it.
function sayHi() {
  console.log("hi");
  return undefined;
}

// WRONG: sayHi() runs RIGHT NOW and its result (undefined) is handed to setTimeout.
// setTimeout(sayHi(), 100);                // prints "hi" immediately, then nothing 100 ms later

// RIGHT: pass the function itself (no brackets).
setTimeout(sayHi, 100);

// 2) Passing a function that needs arguments: wrap it.
function greet(name) {
  console.log("hello", name);
}
setTimeout(function runGreet() {
  greet("Asha");
}, 150);

// 3) map passes (item, index, array): a function that uses the 2nd argument can surprise you.
console.log(["10", "10", "10"].map(parseInt));                        // [ 10, NaN, 2 ]
console.log(["10", "10", "10"].map(function toNumber(text) { return parseInt(text, 10); }));   // [ 10, 10, 10 ]

// 4) A method loses its object when passed as a callback.
const counter = {
  count: 0,
  increment: function increment() {
    this.count = this.count + 1;
  },
};

try {
  const detached = counter.increment;
  detached();                                // this is undefined in strict mode
} catch (error) {
  console.log(error.name);                   // TypeError
}

counter.increment();                         // called as a method: works
const bound = counter.increment.bind(counter);
bound();                                     // bind keeps the object
console.log(counter.count);                  // 2
`,
  },
  {
    id: "wrap-logging",
    group: "Real-world wrappers",
    title: "1. Logging: see every call and its result",
    code: `// The pattern behind every wrapper: take a function, add something around it, return a new function.
function withLogging(fn, label) {
  return function logged(...args) {
    console.log("[" + label + "] called with", args);
    const result = fn(...args);
    console.log("[" + label + "] returned", result);
    return result;
  };
}

function calculateTotal(price, quantity) {
  return price * quantity;
}

const loggedTotal = withLogging(calculateTotal, "calculateTotal");

loggedTotal(250, 3);
loggedTotal(40, 2);
// calculateTotal itself has no logging code: the wrapper added it.
`,
  },
  {
    id: "wrap-timing",
    group: "Real-world wrappers",
    title: "2. Timing: measure how long a function takes",
    code: `function withTiming(fn, label) {
  return function timed(...args) {
    const start = Date.now();
    const result = fn(...args);
    const milliseconds = Date.now() - start;
    console.log(label + " took at least 50 ms:", milliseconds >= 50);   // the real number varies per run
    return result;
  };
}

function buildReport() {
  const end = Date.now() + 60;              // pretend this is slow work
  while (Date.now() < end) {
    // busy
  }
  return "report ready";
}

const timedReport = withTiming(buildReport, "buildReport");
console.log(timedReport());
`,
  },
  {
    id: "wrap-retry",
    group: "Real-world wrappers",
    title: "3. Retry: try again when a call fails",
    code: `function withRetry(fn, attempts) {
  return function retrying(...args) {
    let lastError;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        const result = fn(...args);
        console.log("attempt", attempt, "worked");
        return result;
      } catch (error) {
        lastError = error;
        console.log("attempt", attempt, "failed:", error.message);
      }
    }

    throw lastError;                        // every attempt failed
  };
}

// A flaky service: fails twice, then works.
let calls = 0;
function fetchProfile() {
  calls = calls + 1;
  if (calls < 3) {
    throw new Error("network down");
  }
  return { name: "Asha" };
}

const reliableFetch = withRetry(fetchProfile, 3);
console.log(reliableFetch());

// A service that never works: gives up after the attempts.
function alwaysFails() {
  throw new Error("server error");
}

try {
  withRetry(alwaysFails, 2)();
} catch (error) {
  console.log("gave up:", error.message);
}
`,
  },
  {
    id: "wrap-cache",
    group: "Real-world wrappers",
    title: "4. Cache: do the slow work only once per input",
    code: `function withCache(fn) {
  const cache = new Map();                  // remembered inside the closure

  return function cached(input) {
    if (cache.has(input)) {
      console.log("from cache:", input);
      return cache.get(input);
    }
    const result = fn(input);
    cache.set(input, result);
    return result;
  };
}

function loadUser(id) {
  console.log("loading user", id, "from the database ...");
  return { id: id, name: "User " + id };
}

const loadUserCached = withCache(loadUser);

console.log(loadUserCached(1));             // loads
console.log(loadUserCached(1));             // from cache
console.log(loadUserCached(2));             // loads
console.log(loadUserCached(1));             // from cache again
`,
  },
  {
    id: "wrap-safe",
    group: "Real-world wrappers",
    title: "5. Error handling: never let it crash",
    code: `function withFallback(fn, fallback, label) {
  return function safe(...args) {
    try {
      return fn(...args);
    } catch (error) {
      console.log("[" + label + "] failed:", error.message, "-> using fallback");
      return fallback;
    }
  };
}

function parseSettings(text) {
  return JSON.parse(text);                  // throws on bad JSON
}

const safeParse = withFallback(parseSettings, { theme: "light" }, "parseSettings");

console.log(safeParse('{"theme":"dark"}'));     // { theme: 'dark' }
console.log(safeParse("{ not valid json"));     // falls back
console.log(safeParse(""));                     // falls back
`,
  },
  {
    id: "wrap-guard",
    group: "Real-world wrappers",
    title: "6. Permission check: allow or block before running",
    code: `// The same idea as PrepHub's authorize("entry.edit"): check first, then run the real function.
function requirePermission(permission, action) {
  return function guarded(user, ...args) {
    if (!user.permissions.includes(permission)) {
      console.log("blocked:", user.name, "needs", permission);
      return "forbidden";
    }
    return action(user, ...args);
  };
}

function publishEntry(user, entryId) {
  return user.name + " published entry " + entryId;
}

const publish = requirePermission("entry.publish", publishEntry);

const editor = { name: "Ravi", permissions: ["entry.create", "entry.edit"] };
const admin = { name: "Asha", permissions: ["entry.edit", "entry.publish"] };

console.log(publish(editor, 7));            // blocked
console.log(publish(admin, 7));             // allowed
`,
  },
  {
    id: "wrap-validate",
    group: "Real-world wrappers",
    title: "7. Validation and limits: check the input, count the calls",
    code: `// 1) Validate the input before the real function runs.
function withValidation(fn, validate) {
  return function validated(input) {
    const problems = validate(input);
    if (problems.length > 0) {
      return { ok: false, problems: problems };
    }
    return { ok: true, value: fn(input) };
  };
}

function checkNewUser(input) {
  const problems = [];
  if (!input.name) {
    problems.push("name is required");
  }
  if (!(input.age >= 18)) {
    problems.push("age must be 18 or more");
  }
  return problems;
}

function createUser(input) {
  return { id: 1, name: input.name, age: input.age };
}

const createValidatedUser = withValidation(createUser, checkNewUser);
console.log(createValidatedUser({ name: "Asha", age: 30 }));
console.log(createValidatedUser({ name: "", age: 15 }));

// 2) Allow only a few calls (a simple rate limit).
function withCallLimit(fn, maxCalls) {
  let used = 0;

  return function limited(...args) {
    if (used >= maxCalls) {
      return "limit reached";
    }
    used = used + 1;
    return fn(...args);
  };
}

function sendSms(number) {
  return "sms sent to " + number;
}

const limitedSms = withCallLimit(sendSms, 2);
console.log(limitedSms("111"));
console.log(limitedSms("222"));
console.log(limitedSms("333"));             // limit reached
`,
  },
  {
    id: "deb-search",
    group: "Debouncing",
    title: "1. Search box: 5 keystrokes, 1 search",
    code: `function debounce(fn, delay) {
  let timer;                                  // remembered between calls (a closure)

  function debounced(...args) {
    clearTimeout(timer);                      // a new call cancels the waiting one
    timer = setTimeout(function run() {
      fn(...args);                            // runs only after "delay" ms of quiet
    }, delay);
  }

  debounced.cancel = function cancel() {
    clearTimeout(timer);
  };

  return debounced;
}

function wait(ms) {
  return new Promise(function executor(resolve) {
    setTimeout(resolve, ms);
  });
}

let withoutDebounce = 0;
let withDebounce = 0;

function searchEveryKey(text) {
  withoutDebounce = withoutDebounce + 1;
}

function searchAfterPause(text) {
  withDebounce = withDebounce + 1;
  console.log("searching for:", text);
}

const searchDebounced = debounce(searchAfterPause, 300);

async function main() {
  const typed = ["j", "ja", "jav", "java", "javas"];

  for (const text of typed) {                 // the user types one key every 50 ms
    searchEveryKey(text);
    searchDebounced(text);
    await wait(50);
  }

  await wait(400);                            // the user stops typing

  console.log("keystrokes:", typed.length);
  console.log("searches without debounce:", withoutDebounce);   // 5
  console.log("searches with debounce:", withDebounce);         // 1
}

main();
`,
  },
  {
    id: "deb-leading",
    group: "Debouncing",
    title: "2. Leading mode: the first click wins",
    code: `// Leading debounce: run at once on the first call, then ignore calls until things go quiet.
// Useful for buttons: a double click must not save twice.
function debounceLeading(fn, delay) {
  let timer = null;

  return function debounced(...args) {
    const runNow = timer === null;            // nothing is waiting: this is the first call
    clearTimeout(timer);
    timer = setTimeout(function reset() {
      timer = null;                           // quiet for "delay" ms: allow the next call
    }, delay);

    if (runNow) {
      fn(...args);
    }
  };
}

function wait(ms) {
  return new Promise(function executor(resolve) {
    setTimeout(resolve, ms);
  });
}

let saves = 0;
function saveOrder(label) {
  saves = saves + 1;
  console.log("order saved (" + label + ")");
}

const saveOnce = debounceLeading(saveOrder, 300);

async function main() {
  saveOnce("click 1");                        // runs
  await wait(50);
  saveOnce("click 2");                        // ignored
  await wait(50);
  saveOnce("click 3");                        // ignored
  await wait(500);                            // quiet for a while
  saveOnce("click 4");                        // runs again
  await wait(50);
  console.log("total saves:", saves);         // 2
}

main();
`,
  },
  {
    id: "deb-cancel",
    group: "Debouncing",
    title: "3. Auto-save and cancel",
    code: `function debounce(fn, delay) {
  let timer;                                  // remembered between calls (a closure)

  function debounced(...args) {
    clearTimeout(timer);                      // a new call cancels the waiting one
    timer = setTimeout(function run() {
      fn(...args);                            // runs only after "delay" ms of quiet
    }, delay);
  }

  debounced.cancel = function cancel() {
    clearTimeout(timer);
  };

  return debounced;
}

function wait(ms) {
  return new Promise(function executor(resolve) {
    setTimeout(resolve, ms);
  });
}

function saveDraft(text) {
  console.log("draft saved:", text);
}

const autoSave = debounce(saveDraft, 300);

async function main() {
  // The user types, pauses, and the draft is saved once.
  autoSave("Hello");
  await wait(100);
  autoSave("Hello wor");
  await wait(100);
  autoSave("Hello world");
  await wait(400);                            // 300 ms of quiet: saved

  // The user types again, then leaves the page before the pause ends.
  autoSave("Hello world!!");
  await wait(100);
  autoSave.cancel();                          // cancel: the waiting call never runs
  await wait(500);

  console.log("done: the second draft was never saved");
}

main();
`,
  },
  {
    id: "deb-latest",
    group: "Debouncing",
    title: "4. Only the latest value is used",
    code: `function debounce(fn, delay) {
  let timer;                                  // remembered between calls (a closure)

  function debounced(...args) {
    clearTimeout(timer);                      // a new call cancels the waiting one
    timer = setTimeout(function run() {
      fn(...args);                            // runs only after "delay" ms of quiet
    }, delay);
  }

  debounced.cancel = function cancel() {
    clearTimeout(timer);
  };

  return debounced;
}

function wait(ms) {
  return new Promise(function executor(resolve) {
    setTimeout(resolve, ms);
  });
}

// Check whether a username is free, but only after the user stops typing.
function checkUsername(name) {
  const taken = ["asha", "ravi", "meera"];
  const message = taken.includes(name.toLowerCase()) ? "taken" : "available";
  console.log("checking '" + name + "':", message);
}

const checkAfterPause = debounce(checkUsername, 300);

async function main() {
  checkAfterPause("a");
  await wait(80);
  checkAfterPause("as");
  await wait(80);
  checkAfterPause("asha");                    // the last value typed
  await wait(500);

  // The earlier values ("a", "as") were never checked: the call was replaced each time.
  checkAfterPause("kiran");
  await wait(500);
}

main();
`,
  },
  {
    id: "deb-pitfall",
    group: "Debouncing",
    title: "5. Common mistake: creating the debounce again and again",
    code: `function debounce(fn, delay) {
  let timer;                                  // remembered between calls (a closure)

  function debounced(...args) {
    clearTimeout(timer);                      // a new call cancels the waiting one
    timer = setTimeout(function run() {
      fn(...args);                            // runs only after "delay" ms of quiet
    }, delay);
  }

  debounced.cancel = function cancel() {
    clearTimeout(timer);
  };

  return debounced;
}

function wait(ms) {
  return new Promise(function executor(resolve) {
    setTimeout(resolve, ms);
  });
}

let wrongSearches = 0;
let rightSearches = 0;

function wrongSearch(text) {
  wrongSearches = wrongSearches + 1;
}

function rightSearch(text) {
  rightSearches = rightSearches + 1;
}

// WRONG: a new debounced function (with its own timer) is created on every key press,
// so no call ever cancels another one.
function onKeyWrong(text) {
  const searchDebounced = debounce(wrongSearch, 200);
  searchDebounced(text);
}

// RIGHT: create it ONCE and reuse it.
const searchOnce = debounce(rightSearch, 200);
function onKeyRight(text) {
  searchOnce(text);
}

async function main() {
  for (const text of ["a", "ab", "abc"]) {
    onKeyWrong(text);
    onKeyRight(text);
    await wait(50);
  }
  await wait(400);

  console.log("wrong way searches:", wrongSearches);   // 3: nothing was debounced
  console.log("right way searches:", rightSearches);   // 1
}

main();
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

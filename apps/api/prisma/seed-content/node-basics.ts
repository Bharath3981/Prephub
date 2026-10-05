import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started";
const G2 = "2. Modules and packages";
const G3 = "3. Asynchronous Node";
const G4 = "4. Core modules";
const G5 = "5. Building web servers";
const G6 = "6. Working with data";
const G7 = "7. Production readiness";

/**
 * Node.js from zero, in the order a learner should read it. The list order below IS the learning
 * order; the stage headings (group) become the side-panel sections.
 */
export const nodeBasics: CategoryDef[] = [
  {
    slug: "node-js",
    name: "Node.js",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn Node.js from the basics, in order, then see how a real API is built.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "what-is-nodejs", "What is Node.js?", "JavaScript outside the browser, built for servers and tools.", ["Basics"],
`**Node.js** is a runtime that lets you run JavaScript outside a browser. It is built on **V8** (the engine that runs JavaScript in Chrome) plus **libuv** (a C library that handles files, networking and timers without blocking).

What you use it for: web servers and APIs, command-line tools, build tools, scripts, real-time apps.

What makes it different:
- **One thread runs your code**, but I/O is handed to the operating system, so a single process can serve thousands of connections.
- The same language on the front end and the back end.
- **npm**, the largest package ecosystem in the world.

Node is not a language or a framework: it is the environment your JavaScript runs in. Browser-only things (§document§, §window§) do not exist in Node, and Node-only things (§fs§, §process§) do not exist in the browser.`, 3),
          lesson(G1, "install-and-run-node", "Installing Node and running your first program", "Versions, the REPL, running a file, and watch mode.", ["Basics", "Tooling"],
`Install Node with a version manager such as **nvm** or **fnm** (so projects can use different versions) or from nodejs.org. Prefer an **LTS** (long-term support) release for real work. Check with §node -v§ and §npm -v§.

**Run a file**

§§§js
// hello.js
console.log("Hello from Node", process.version);
§§§

§§§bash
node hello.js
§§§

**The REPL**: type §node§ with no file to get an interactive prompt for trying code quickly.

**Watch mode**: §node --watch hello.js§ re-runs the file when it changes (built into modern Node).

If a tool complains about the engine version, check §"engines"§ in §package.json§ and switch with §nvm use§.`, 3),
          lesson(G1, "how-node-runs-your-code", "How Node runs your code: V8, libuv and the thread pool", "The pieces behind a single-threaded program that does many things at once.", ["Basics", "Event Loop"],
`When you run §node app.js§:

1. **V8** compiles and runs your JavaScript on **one main thread**.
2. When your code asks for something slow (read a file, call a database, wait for a network reply), Node hands it to **libuv**.
3. libuv uses the operating system's asynchronous facilities for networking, and a small **thread pool** (4 threads by default) for file system work, DNS lookups, compression and some crypto.
4. When the work finishes, a **callback** is queued, and the **event loop** runs it on the main thread when it is free.

That is why Node is great at **I/O-heavy** work (many waiting connections) and weak at **CPU-heavy** work (a long calculation blocks the single thread and everything waits).`, 4, ["explain-the-event-loop", "is-node-single-threaded"]),
          lesson(G1, "global-objects-and-process", "Globals and the process object", "What is available everywhere, and how to read arguments and environment variables.", ["Basics", "Config"],
`Node gives every file some globals: §console§, timers (§setTimeout§…), §Buffer§, §URL§, §fetch§, and **§process§**, the object describing the running program.

§§§js
process.argv;        // ["/path/to/node", "/path/to/app.js", ...your arguments]
process.env.PORT;    // environment variable (always a string, or undefined)
process.cwd();       // the folder you started Node from
process.exit(1);     // stop now with an error code (0 = success)
process.on("SIGTERM", () => { /* clean up, then exit */ });
§§§

In **CommonJS** files §__dirname§ and §__filename§ give the file's location. In **ES modules** use §import.meta.url§ (or §import.meta.dirname§ in recent versions).

Rule: read configuration from §process.env§, never hard-code secrets.`, 4),

          // ------------------------------------------------------------------ 2. Modules and packages
          lesson(G2, "commonjs-modules", "Modules with CommonJS (require)", "The original Node module system: require and module.exports.", ["Modules"],
`Split code into files and share it with **modules**. CommonJS is Node's original system:

§§§js
// math.js
function add(a, b) { return a + b; }
module.exports = { add };

// app.js
const { add } = require("./math");   // ./ means "a file of mine"
console.log(add(2, 3));
§§§

- §require("fs")§ loads a **built-in** module, §require("express")§ a package from §node_modules§, §require("./x")§ your own file.
- A module is **loaded once and cached**: every §require§ of it returns the same object.
- §require§ is **synchronous**.

You will meet CommonJS in older code and many tutorials. New projects usually use ES modules (next lesson).`, 3),
          lesson(G2, "es-modules-in-node", "Modules with ES modules (import)", "The standard module syntax: import, export and how to switch it on.", ["Modules"],
`ES modules are the JavaScript standard (the same §import§ you use in React).

§§§js
// math.mjs  (or math.js with "type": "module" in package.json)
export function add(a, b) { return a + b; }
export default function subtract(a, b) { return a - b; }

// app.mjs
import subtract, { add } from "./math.mjs";
import { readFile } from "node:fs/promises";
§§§

**How Node knows a file is an ES module:** the extension is §.mjs§, or §package.json§ has §"type": "module"§.

Differences from CommonJS: imports are **static** and hoisted, file extensions are **required** in relative imports (§./math.js§), there is no §__dirname§ (use §import.meta.url§), and **top-level §await§** works. Load something conditionally with §await import("./x.js")§.

Prefix built-ins with §node:§ (§node:fs§) to make it obvious they are not packages.`, 4, ["es-modules-and-typescript"]),
          lesson(G2, "npm-and-yarn-basics", "npm and yarn: installing packages", "Dependencies, lockfiles, scripts and npx.", ["Tooling", "npm"],
`A **package manager** downloads libraries and keeps your project reproducible. Node ships with **npm**; **yarn** and **pnpm** are alternatives. Pick one per project.

§§§bash
npm init -y               # create package.json
npm install express       # add a dependency      (yarn add express)
npm install -D typescript # a dev-only dependency (yarn add -D typescript)
npm run dev               # run a script          (yarn dev)
npx tsc --init            # run a package's command without installing it globally
§§§

- **dependencies** are needed at run time; **devDependencies** only while developing (tests, TypeScript, linters).
- The **lockfile** (§package-lock.json§ / §yarn.lock§) records exact versions so everyone gets the same tree. **Commit it.**
- Packages live in §node_modules§: never commit that folder.
- Never mix package managers in one project.`, 4),
          lesson(G2, "package-json-and-semver", "package.json and semantic versioning", "Scripts, entry points, engines and what ^1.2.3 means.", ["Tooling", "npm"],
`§package.json§ describes your project.

§§§json
{
  "name": "my-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "dev": "node --watch src/index.js", "start": "node src/index.js", "test": "node --test" },
  "dependencies": { "express": "4.21.2" },
  "engines": { "node": ">=20" }
}
§§§

**Scripts** are your project's commands (§npm run dev§; §start§ and §test§ also work without §run§).

**Semantic versioning** is MAJOR.MINOR.PATCH: PATCH = bug fix, MINOR = new feature that stays compatible, MAJOR = breaking change. In §package.json§, §^1.2.3§ accepts any 1.x.y at or above 1.2.3, §~1.2.3§ only 1.2.x, and a bare §1.2.3§ means exactly that. Teams that want fully repeatable builds **pin exact versions** and let the lockfile and reviewed upgrades decide.`, 4),

          // ------------------------------------------------------------------ 3. Asynchronous Node
          lesson(G3, "sync-vs-async", "Synchronous vs asynchronous code", "Why Node avoids waiting, and what blocking means.", ["Async", "Event Loop"],
`**Synchronous** code runs line by line; each line waits for the previous one. **Asynchronous** code starts a slow operation and continues, handling the result later.

§§§js
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";

const a = readFileSync("big.txt");        // blocks: nothing else can run meanwhile
const b = await readFile("big.txt");      // does not block other work
§§§

Because Node runs your code on one thread, a **blocking** call in a request handler stops **every** request until it finishes. Rules of thumb: use async APIs for I/O, never use the §…Sync§ functions inside request handling (they are fine in start-up scripts), and move heavy computation off the main thread.`, 3, ["blocking-the-event-loop"]),
          lesson(G3, "callbacks-error-first", "Callbacks and the error-first convention", "The original way Node reports an async result.", ["Async"],
`A **callback** is a function you pass to be called when the work is done.

§§§js
import { readFile } from "node:fs";

readFile("data.json", "utf8", (err, text) => {
  if (err) return console.error("Could not read:", err.message); // 1. check the error first
  console.log(JSON.parse(text));                                  // 2. then use the result
});
§§§

Node's convention is **error-first**: the first argument is the error (or §null§), the rest are results. Always check it.

Callbacks work, but nesting them gets ugly ("callback hell") and errors are easy to lose. That is why **promises** and **async/await** exist.`, 3),
          lesson(G3, "promises-basics", "Promises", "An object that stands for a value that will arrive later.", ["Async", "Promises"],
`A **promise** is in one of three states: **pending**, **fulfilled** (with a value) or **rejected** (with an error).

§§§js
import { readFile } from "node:fs/promises";

readFile("data.json", "utf8")
  .then((text) => JSON.parse(text))      // runs on success; returns a new promise
  .then((data) => console.log(data))
  .catch((err) => console.error(err))    // one place for any error above
  .finally(() => console.log("done"));
§§§

Combine several: §Promise.all([a, b])§ (all must succeed), §Promise.allSettled§ (report every outcome), §Promise.race§ (first to finish), §Promise.any§ (first success).

Older callback APIs convert with §util.promisify§; modern core modules already offer promise versions (§node:fs/promises§, §node:timers/promises§).`, 4, ["promise-combinators"]),
          lesson(G3, "async-await-basics", "async / await", "Write asynchronous code that reads like synchronous code.", ["Async", "Promises"],
`§async§ marks a function that returns a promise; §await§ pauses **that function** until a promise settles, without blocking the thread.

§§§js
async function loadUser(id) {
  try {
    const res = await fetch(\`https://api.example.com/users/\${id}\`);
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return await res.json();
  } catch (err) {
    console.error("Failed:", err);
    throw err;            // let the caller decide
  }
}
§§§

Common mistakes:
- **Forgetting §await§**: you get a promise, not the value, and a rejection escapes your §try/catch§.
- **Awaiting in a loop** when the calls are independent: use §await Promise.all(items.map(fn))§ so they run together.
- **Fire-and-forget** promises with no §.catch§ become unhandled rejections (which crash modern Node).`, 4),
          lesson(G3, "timers-and-microtasks", "Timers, nextTick and the order things run", "setTimeout, setImmediate, process.nextTick and promises.", ["Async", "Event Loop"],
`Node has several ways to say "run this later", and they run in a fixed order:

§§§js
setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));
process.nextTick(() => console.log("nextTick"));
Promise.resolve().then(() => console.log("promise"));
console.log("sync");
// sync, nextTick, promise, timeout, immediate
§§§

1. **Synchronous code** finishes first.
2. **§process.nextTick§** callbacks run next, before anything else.
3. **Promise callbacks (microtasks)** follow.
4. Then the loop moves on: **timers**, then **I/O**, then **§setImmediate§** (the "check" phase).

The order of §setTimeout(0)§ versus §setImmediate§ from the main script is not guaranteed; inside an I/O callback §setImmediate§ always wins. Do not rely on either: use promises for sequencing.`, 4, ["nexttick-vs-setimmediate", "microtask-output-order"]),
          lesson(G3, "event-loop-explained", "The event loop, step by step", "How Node decides what to run next.", ["Event Loop", "Async"],
`The **event loop** is the loop that lets one thread juggle many tasks. Simplified, each turn goes through phases:

1. **Timers**: callbacks of expired §setTimeout§ / §setInterval§.
2. **Pending callbacks**: some system-level callbacks.
3. **Poll**: wait for and run I/O callbacks (network, files). If nothing is waiting and nothing is scheduled, Node can idle here.
4. **Check**: §setImmediate§ callbacks.
5. **Close callbacks**: for example a socket's §close§ event.

Between callbacks, Node empties the **nextTick queue and the promise (microtask) queue**.

The key idea: the loop can only start the next callback when the current one **returns**. So keep callbacks short, never block them, and hand heavy work to workers or other processes.

If the loop is busy for 200 ms, every request waits 200 ms: that delay is called **event-loop lag**, and it is what you monitor in production.`, 5, ["event-loop-phases", "microtasks-vs-macrotasks"]),
          lesson(G3, "eventemitter", "Events and EventEmitter", "The observer pattern at the heart of Node.", ["Events"],
`Many Node objects (servers, streams, processes) **emit events**. Your code listens with a handler. You can build your own with §EventEmitter§.

§§§js
import { EventEmitter } from "node:events";

const orders = new EventEmitter();
orders.on("paid", (id) => console.log("send receipt for", id));
orders.once("paid", (id) => console.log("first order ever:", id));
orders.emit("paid", 42);
§§§

Things to know:
- §on§ keeps listening; §once§ listens a single time; §off§ removes a listener.
- Emitting is **synchronous**: all listeners run, in order, before §emit§ returns.
- An emitted **§"error"§ event with no listener throws** and can crash the process: always handle §"error"§ on streams and emitters.
- Too many listeners on one emitter prints a warning: a hint of a leak.`, 4),
          lesson(G3, "error-handling-basics", "Handling errors in Node", "try/catch, rejected promises, and what must never be ignored.", ["Errors"],
`Errors come in kinds, and each is handled differently:

- **Synchronous** code: §try { … } catch (err) { … }§.
- **Promises / async-await**: §.catch()§ or §try/catch§ around the §await§.
- **Callbacks**: check the first (error) argument.
- **Events**: listen for §"error"§.

Throw §Error§ objects (not strings) so you keep a **stack trace**, and add context with the §cause§ option: §new Error("Could not load user", { cause: err })§.

Separate **expected failures** (bad input, a missing file: handle and report them) from **bugs** (an unexpected §TypeError§: log it and let the process restart). As a safety net, log and exit on §process.on("uncaughtException")§ and §"unhandledRejection"§; do not carry on as if nothing happened.`, 4, ["operational-vs-programmer-errors", "error-handling-strategy"]),

          // ------------------------------------------------------------------ 4. Core modules
          lesson(G4, "path-module", "The path module", "Build file paths that work on every operating system.", ["Core modules"],
`Windows uses §\\§ and macOS/Linux use §/§. Never glue paths together with string concatenation; use **§path§**.

§§§js
import path from "node:path";

path.join("data", "users", "ada.json");   // data/users/ada.json  (right separator for the OS)
path.resolve("data", "ada.json");          // absolute path, from the current folder
path.basename("/a/b/photo.png");           // photo.png
path.extname("photo.png");                 // .png
path.dirname("/a/b/photo.png");            // /a/b
§§§

Relative paths like §"./data.json"§ in §fs§ calls are relative to the **folder you started Node from** (§process.cwd()§), not to the file. To refer to a file next to your code, build the path from the file's own location (§import.meta.dirname§ or §__dirname§).`, 3),
          lesson(G4, "fs-module", "Working with files: fs", "Read, write, list and watch files, the non-blocking way.", ["Core modules", "Files"],
`§node:fs/promises§ is the modern, promise-based file API.

§§§js
import { readFile, writeFile, appendFile, readdir, mkdir, rm, stat } from "node:fs/promises";

await mkdir("out", { recursive: true });
await writeFile("out/hello.txt", "Hello\\n");
await appendFile("out/hello.txt", "More\\n");
const text = await readFile("out/hello.txt", "utf8");   // pass an encoding to get a string
const names = await readdir("out");
const info = await stat("out/hello.txt");                // size, modified time, isDirectory()
await rm("out", { recursive: true, force: true });
§§§

Without an encoding, §readFile§ returns a **Buffer** (raw bytes). For **large files**, do not read everything into memory: use **streams** (§createReadStream§). Always handle errors: a missing file throws an error with §code: "ENOENT"§.`, 5, ["buffers-in-node", "streams"]),
          lesson(G4, "buffers-in-node", "Buffers: working with binary data", "Raw bytes, encodings and why strings are not enough.", ["Core modules"],
`Text is not the only data: images, files and network packets are **bytes**. A **Buffer** is Node's fixed-size array of bytes.

§§§js
const buf = Buffer.from("héllo", "utf8");
buf.length;                    // 6  (the é takes 2 bytes)
buf.toString("hex");           // "68c3a96c6c6f"
buf.toString("base64");        // "aMOpbGxv"
Buffer.concat([buf, Buffer.from("!")]);
Buffer.alloc(8);               // 8 zero-filled bytes
§§§

When you read a file or a network chunk **without an encoding**, you get a Buffer. Convert with §toString(encoding)§ when you really need text (§utf8§, §hex§, §base64§). Remember: **characters are not bytes**, so length in bytes can differ from the number of letters.

Buffers are also a §Uint8Array§, so they work with web APIs.`, 4),
          lesson(G4, "streams", "Streams: process data piece by piece", "Read, transform and write large data without loading it all into memory.", ["Streams", "Performance"],
`A **stream** handles data in chunks. Reading a 2 GB file with §readFile§ needs 2 GB of memory; with a stream you hold one chunk at a time.

Four kinds: **Readable** (a file, an HTTP request), **Writable** (a file, an HTTP response), **Duplex** (a socket) and **Transform** (compress, encrypt, parse).

§§§js
import { createReadStream, createWriteStream } from "node:fs";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";

await pipeline(
  createReadStream("access.log"),
  createGzip(),
  createWriteStream("access.log.gz"),
);
§§§

Use **§pipeline§** instead of chaining §.pipe()§: it forwards errors and cleans up properly. **Backpressure** is automatic: a slow writer tells the reader to pause, so memory stays flat.

Streams are everywhere: HTTP bodies, uploads and downloads, compression, CSV parsing.`, 5, ["streams-and-backpressure", "blocking-the-event-loop"]),
          lesson(G4, "os-and-util-modules", "The os and util modules", "Facts about the machine, and small helpers.", ["Core modules"],
`**§os§** describes the machine: §os.cpus().length§ (how many cores: useful for sizing a worker pool), §os.totalmem()§ / §os.freemem()§, §os.platform()§, §os.homedir()§, §os.EOL§.

**§util§** has helpers:
- §util.promisify(fn)§ turns an error-first callback function into a promise-returning one.
- §util.inspect(obj, { depth: null })§ prints nested objects fully (§console.dir§ uses it).
- §util.format§ and §util.parseArgs§ (a built-in command-line argument parser).
- §util.types§ for reliable type checks.

§§§js
import { promisify } from "node:util";
import { exec } from "node:child_process";
const run = promisify(exec);
const { stdout } = await run("node -v");
§§§`, 3),
          lesson(G4, "url-and-urlsearchparams", "URLs and query strings", "Parse and build URLs safely.", ["Core modules", "HTTP"],
`Use the built-in **§URL§** class instead of splitting strings by hand.

§§§js
const url = new URL("https://example.com/search?q=node+js&page=2#top");
url.hostname;                    // "example.com"
url.pathname;                    // "/search"
url.searchParams.get("q");       // "node js"
url.searchParams.set("page", "3");
url.toString();                  // "https://example.com/search?q=node+js&page=3#top"
§§§

§URLSearchParams§ handles **encoding** for you (spaces, §&§, §=§ and non-ASCII characters), which avoids bugs and some injection problems. Query-string values are **always strings**: convert and validate them (§Number(page)§) before use.`, 3),
          lesson(G4, "crypto-basics", "The crypto module: hashing and random values", "Hashes, HMACs and secure random numbers (and what not to do).", ["Core modules", "Security"],
`§node:crypto§ gives you the building blocks of security.

§§§js
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";

createHash("sha256").update("hello").digest("hex");           // fingerprint of data
createHmac("sha256", secret).update(body).digest("hex");      // signature that proves who made it
randomBytes(32).toString("hex");                              // unguessable token
randomUUID();                                                 // random id
§§§

- Use **§randomBytes§**, never §Math.random()§, for tokens and secrets.
- **Hashing is one-way**; it is for fingerprints and checksums. **Never store passwords with plain SHA-256**: use a slow password hash such as bcrypt, scrypt or argon2.
- Compare secrets with **§timingSafeEqual§** so the comparison time does not leak information.`, 4, ["password-hashing"]),
          lesson(G4, "child-processes-workers-cluster", "Child processes, worker threads and cluster", "Three ways to use more than one thread or core.", ["Performance", "Core modules"],
`Because your JavaScript runs on one thread, Node gives you ways to do more at once:

- **§child_process§** starts another **program** (§exec§, §spawn§, §fork§): run a shell command, call ImageMagick or Python, or fork another Node script and talk to it over messages.
- **§worker_threads§** run extra **JavaScript threads in the same process**, which can share memory. Best for **CPU-heavy** work (image processing, parsing, hashing many items) so the main thread stays responsive.
- **§cluster§** starts several copies of your server (one per core) that share a port. It uses all the cores for **handling more requests**. In practice, containers or PM2 do this for you.

Rule of thumb: I/O waiting → async is enough. CPU crunching → worker threads. More request capacity → more processes.`, 5, ["cluster-vs-worker-threads"]),

          // ------------------------------------------------------------------ 5. Building web servers
          lesson(G5, "http-basics-for-servers", "HTTP in 5 minutes", "Methods, status codes, headers and bodies: what a server must know.", ["HTTP", "REST"],
`A **request** has a **method**, a **path**, **headers** and sometimes a **body**; a **response** has a **status code**, **headers** and a body.

- **Methods**: GET (read), POST (create), PUT/PATCH (change), DELETE (remove).
- **Status codes**: 2xx success (200 OK, 201 Created, 204 No Content), 3xx redirect, 4xx the client's mistake (400, 401 not signed in, 403 not allowed, 404, 422 invalid data), 5xx the server's fault.
- **Headers** carry metadata: §Content-Type§ (what the body is), §Authorization§, §Cache-Control§, §Set-Cookie§.
- Bodies are usually **JSON**.

HTTP is **stateless**: each request stands alone, which is why cookies and tokens exist to remember who you are.`, 4, ["put-vs-patch", "http-status-codes"]),
          lesson(G5, "http-module-server", "Your first server with the http module", "A web server in ten lines, with no framework.", ["HTTP", "Basics"],
`§node:http§ is all you need to answer requests.

§§§js
import { createServer } from "node:http";

const server = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok" }));
  }
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(5001, () => console.log("Listening on http://localhost:5001"));
§§§

Run it and open the URL. This works, but you must parse URLs, read request bodies, route by hand and handle errors yourself, which is why most people add a framework such as **Express**.`, 4),
          lesson(G5, "express-getting-started", "Getting started with Express", "The most common Node web framework.", ["Express"],
`**Express** is a small framework on top of §http§ that gives you routing and middleware.

§§§bash
npm install express
§§§

§§§js
import express from "express";

const app = express();
app.use(express.json());                       // parse JSON request bodies into req.body

app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello" });
});

app.listen(5001, () => console.log("Server running"));
§§§

An Express app is a pile of **routes** (what to do for a method and path) and **middleware** (steps every request passes through). Install the types for TypeScript (§@types/express§). Avoid port 5000 on macOS (AirPlay uses it).`, 4),
          lesson(G5, "express-routing", "Routing, parameters and the response", "Paths, route parameters, query strings and sending responses.", ["Express", "REST"],
`§§§js
const router = express.Router();

router.get("/users", listUsers);                // GET /users?limit=10   -> req.query.limit
router.get("/users/:id", getUser);              // GET /users/42         -> req.params.id
router.post("/users", createUser);              // POST /users           -> req.body

app.use("/api/v1", router);                     // everything above is under /api/v1
§§§

What you read from the request: §req.params§ (path), §req.query§ (after the ?), §req.body§ (needs the JSON middleware), §req.headers§, §req.cookies§ (with cookie-parser).

What you send back: §res.status(201).json({...})§, §res.sendStatus(204)§, §res.redirect(...)§, §res.set("Header", "value")§. **Send exactly one response** per request.

Group routes in files by topic, and keep route files thin: they only connect a URL to a controller.`, 4),
          // (middleware, validation, error handling, Swagger and caching come from the project concepts below)

          // ------------------------------------------------------------------ 6. Working with data
          lesson(G6, "json-and-data-formats", "JSON, parsing and validating data", "Convert between text and objects, and never trust either.", ["Data", "Validation"],
`**JSON** is the text format APIs speak. §JSON.stringify(obj)§ turns an object into text; §JSON.parse(text)§ turns text into an object (and **throws** on invalid JSON, so wrap it in §try/catch§).

What does **not** survive JSON: §undefined§, functions, §Date§ objects (they become strings), §NaN§, and circular references.

Data from outside (a request, a file, an API) is **untrusted**. Parsing only proves it is valid JSON, not that it has the fields and types you expect. Check the shape with a schema validator such as **Zod** before using it.`, 3, ["validation-with-zod"]),
          lesson(G6, "databases-from-node", "Databases from Node: SQL vs NoSQL", "Choosing a database and talking to it safely.", ["Database"],
`**SQL** databases (PostgreSQL, MySQL) store data in tables with a fixed schema and relations; they are strong at consistency, joins and transactions. **NoSQL** databases (MongoDB, Redis, DynamoDB) trade some of that for flexibility or speed. For most business apps, **PostgreSQL** is the safe default.

From Node you connect through a **driver** (§pg§) or an **ORM/query builder** (Prisma, Drizzle, Knex) that gives you types and migrations.

Always:
- use a **connection pool** (reuse connections),
- pass values as **parameters**, never by string concatenation (that is how **SQL injection** happens),
- keep credentials in environment variables,
- **close** connections on shutdown.`, 4, ["prisma-and-migrations"]),

          // ------------------------------------------------------------------ 7. Production readiness
          lesson(G7, "testing-node-apps", "Testing Node applications", "Unit tests, API tests and what to mock.", ["Testing"],
`Node has a built-in runner (**§node --test§**, with §node:test§ and §node:assert§). **Vitest** and **Jest** are popular alternatives.

§§§js
import test from "node:test";
import assert from "node:assert/strict";
import { add } from "./math.js";

test("adds numbers", () => {
  assert.equal(add(2, 3), 5);
});
§§§

A healthy mix: many fast **unit tests** for logic (services, utilities), some **integration tests** that call the real API with a test database (**supertest** drives an Express app without opening a port), and a few end-to-end checks.

Mock **external things** (email, payment APIs, the clock), not your own logic. Each test should set up and clean its own data so tests can run in any order.`, 4),
          lesson(G7, "debugging-and-profiling", "Debugging and profiling", "Find the bug or the slow part with real tools.", ["Debugging", "Performance"],
`**Debugging**: run §node --inspect app.js§ and attach Chrome DevTools or VS Code to set breakpoints and inspect variables. It beats scattering §console.log§ calls.

**Profiling** answers "why is it slow or using memory?":
- §node --cpu-prof§ and DevTools show a **flame graph** of where time goes.
- **Heap snapshots** show what is holding memory (leaks).
- §perf_hooks.monitorEventLoopDelay()§ measures **event-loop lag**.

Measure first, change one thing, measure again. Typical culprits: a slow database query, a blocking loop, a huge JSON, or listeners and caches that grow forever.`, 4, ["starving-the-event-loop"]),
          lesson(G7, "graceful-shutdown-and-signals", "Graceful shutdown and process signals", "Stop without dropping requests.", ["Production", "Operations"],
`Servers are stopped all the time (deploys, scaling). The platform sends **SIGTERM**, waits a few seconds, then kills the process. A graceful shutdown uses that window:

1. Stop accepting new connections (§server.close()§).
2. Let in-flight requests finish.
3. Close database connections and flush logs and queues.
4. Exit with code 0, with a **timeout** that forces exit if something hangs.

§§§js
process.on("SIGTERM", () => {
  server.close(async () => { await db.$disconnect(); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref();
});
§§§

Also handle §SIGINT§ (Ctrl+C), and treat §unhandledRejection§ / §uncaughtException§ as "log and exit" so a supervisor can restart the process.`, 4),
          lesson(G7, "deploying-node", "Running Node in production", "Process managers, containers and the checklist.", ["Production", "Docker"],
`Do not run §node app.js§ in a terminal and hope. In production:

- Set **§NODE_ENV=production§** and read configuration from the **environment**.
- Use a **supervisor** that restarts crashes: **PM2**, systemd, or (most commonly now) **containers** (Docker) on ECS or Kubernetes.
- Put a **reverse proxy / load balancer** (nginx, ALB) in front for TLS, compression and several instances.
- Expose **health endpoints** (§/health§, §/health/ready§) so the platform knows when to send traffic.
- Send **structured logs** to stdout and collect them centrally.
- Keep **secrets** in a secrets manager, run as a **non-root** user, and pin dependency versions.
- Handle **SIGTERM** gracefully.`, 4, ["dockerfile-best-practices", "twelve-factor-config"]),
        ],
      },
    ],
  },
];

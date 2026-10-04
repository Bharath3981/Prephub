# Interview questions (collected while building PrepHub)

Questions asked at the end of each build step, with short model answers. Later these
become seed content for the app (JavaScript / Node.js categories).

Format: **Q** the question, **A** a short answer you could say in an interview.

---

## Step 0 (before 0.1): Setup concepts

**Q1. What is the difference between `import` and `require`, and when is each resolved?**
A. `require` is CommonJS: it runs synchronously at the point it is called, so it can sit
anywhere in the code. `import` is the ES module standard: imports are declared statically
at the top and resolved before the code runs, which enables tree-shaking and top-level
`await`.

**Q2. What does `"type": "module"` do?**
A. It tells Node to treat `.js` files in that package as ES modules, so `import`/`export`
work. Without it, Node treats `.js` files as CommonJS.

**Q3. Why can't you use `__dirname` in an ES module, and what replaces it?**
A. `__dirname` is a CommonJS wrapper variable that ES modules don't get. Use
`import.meta.url` (for example `fileURLToPath(import.meta.url)` and `path.dirname`), or
`import.meta.dirname` on newer Node versions.

**Q4. Why isn't a TypeScript type enough to validate an incoming request body?**
A. Types exist only at compile time and disappear at runtime, so they can't check what a
client actually sends. A runtime validator such as Zod checks the real data.

**Q5. What does `z.infer` give you, and why is it better than writing the interface by hand?**
A. It derives the TypeScript type from the Zod schema, so there is one definition for both
runtime validation and compile-time types, and they can never drift apart.

**Q6. Why return a response DTO instead of the database row?**
A. A raw row can leak fields such as password hashes, draft state or internal ids, and ties
the API shape to the database. A DTO exposes only what the client should see, and a mapper
keeps the two decoupled.

---

## Step 0.1: Project foundation

**Q1. Why do TypeScript ES-module imports end in `.js`, even though the source is `.ts`?**
A. Node runs the compiled JavaScript and needs exact file names in ES modules. TypeScript
doesn't rewrite import paths, so I write the `.js` path that will exist at runtime.

**Q2. Why does `createApp()` return the app instead of calling `listen` itself?**
A. Separating building the app from starting it means tests can use the app without
opening a port, and the same app can be started in different ways.

**Q3. What happens if a required environment variable is missing, and why validate at startup?**
A. I validate config once at startup so a missing variable stops the app immediately with a
clear message, instead of failing later inside a request. It also gives typed values in one
place.

**Q4. Why separate routes, controllers, services and repos?**
A. Each layer has a single responsibility, so I can change the database or the web
framework without touching the business rules, reuse services from workers, and test them
in isolation.

**Q5. In `controller.health.ts` the response is typed `Response<ApiSuccess<HealthResponse>>`.
What does the compiler catch if you change the shape?**
A. It reports a type error at compile time if the object passed to `res.json` doesn't match
`ApiSuccess<HealthResponse>`, so the handler can't drift from the agreed response shape.

---

## Step 0.2: Error handling

**Q1. What is the difference between operational and programmer errors, and why show one
kind of message to the client but not the other?**
A. Operational errors are expected situations like bad input or a missing record, so I
return a specific status and message. Programmer errors are bugs, so I log the details and
return a generic 500 to avoid leaking internals.

**Q2. Why do we need `asyncHandler` in Express 4?**
A. Express 4 doesn't handle rejected promises from async handlers, so the error is lost and
the request hangs. The wrapper catches the rejection and passes it to `next` so the global
error handler responds.

**Q3. How does Express know a function is an error handler, and why must it be registered last?**
A. An error handler has four parameters `(err, req, res, next)`, and that's how Express
identifies it. It must be registered last because Express only forwards errors to error
handlers defined after the point where the error happened.

**Q4. Why shut the process down on `uncaughtException` instead of carrying on?**
A. After an uncaught exception the process is in an unknown state and may corrupt data, so
I log it, finish in-flight requests, exit, and let a supervisor restart a clean process.

---

## Step 0.3: Request validation

**Q1. TypeScript already types `req.body`, so why also validate with Zod?**
A. TypeScript types disappear at runtime and can't check data coming from a client. Zod
validates the actual request, and `z.infer` gives me the matching type so the handler can
trust it.

**Q2. Query strings arrive as text. How does the schema handle `?page=2`?**
A. Query values are always strings, so the schema converts them with `z.coerce` and
validates the result. Without that, I'd get string concatenation and wrong comparisons
instead of numbers. (Trap: `z.coerce.boolean()` turns `"false"` into `true`.)

**Q3. What attack does `.strict()` prevent?**
A. Mass assignment, where a client adds fields like `role: admin` that get written to the
database. I reject unknown keys and only use fields I explicitly allow.

**Q4. Why is validation a middleware and not a check in each handler?**
A. A middleware removes repeated checks, gives one consistent error format, keeps handlers
focused on the logic with already-validated typed input, and fits the pipeline of auth,
permission, validation and controller (chain of responsibility).

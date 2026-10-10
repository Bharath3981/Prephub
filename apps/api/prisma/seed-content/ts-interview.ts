import { iq, interviewSection } from "./interview.js";
import type { CategoryDef } from "./types.js";

/** TypeScript interview questions (new topic; every example was compiled with strict mode). */
export const tsInterview: CategoryDef[] = [
  {
    slug: "typescript",
    name: "TypeScript",
    description: "Types, generics and utility types for React and Node code, with compiler-checked examples.",
    sections: [
      interviewSection("TypeScript interview questions with examples checked against the compiler.", [
        iq("1. Types and interfaces", "typescript-interface-vs-type", "interface vs type: what is the difference and which do you use?", "Both describe object shapes; interfaces can merge and extend, type aliases can name any type, including unions and tuples.", "EASY", ["interface", "type alias"],
`Both interface and type can describe the shape of an object, and for most object types they are interchangeable. Interfaces support declaration merging and extend cleanly, while type aliases can also name unions, intersections, tuples, primitives and mapped or conditional types. My rule: interface for public object shapes and class contracts, type for everything else, and consistency within the codebase matters more than the choice.`,
`**What they share**
Both describe objects, functions, can be implemented by classes and extended:
§§§ts
interface User { id: number; name: string }
type UserT = { id: number; name: string };
§§§

**Differences (verified with the compiler)**
| | interface | type alias |
|---|---|---|
| Object shapes | Yes | Yes |
| **Declaration merging** (same name declared twice is merged) | **Yes** | **No** (§Duplicate identifier§ error) |
| Extend | §interface B extends A§ | Intersection §type B = A & {...}§ |
| **Unions, tuples, primitives, mapped and conditional types** | No | **Yes**: §type ID = string \\| number§, §type Pair = [string, number]§ |
| Error messages for conflicting extension | Reports a clear error at the §extends§ | Intersection can silently produce §never§ |
| Performance on big hierarchies | Slightly better (cached relationships) | Fine |
| Computed or mapped keys | No | Yes |
§§§ts
interface User { id: number; name: string }
interface User { email: string }                         // merged: User now has id, name, email
type ID = string | number;                               // only a type alias can name a union
type Admin = User & { role: "admin" };
interface Staff extends User { team: string }
type Dup = { a: number };
type Dup = { b: number };                                // error TS2300: Duplicate identifier 'Dup'
§§§
**Declaration merging** is why libraries use interfaces: you can augment §Window§, Express's §Request§ or a module's types from your own code.

**Which to use**
- **Public API of objects, class contracts, things consumers may extend or augment:** §interface§.
- **Unions, tuples, function types, mapped or conditional types, utility-type results:** §type§.
- Pick one default per project and enforce it with lint (§consistent-type-definitions§). Many teams use §type§ for everything except augmentable shapes.

**Real-time example**
React props are usually §type Props = {...}§ (they never need merging, and you often combine them with unions such as variants). Express request augmentation uses §interface Request { user?: AuthUser }§ in a §declare global§ block so every handler sees §req.user§.

**Other points**
- Both are **erased at compile time**; they do not exist at runtime (see the runtime validation question).
- Excess property checks, optional (§?§) and readonly modifiers work the same.
- §implements§ works with both for object-like types.

**Common mistakes**
- Thinking one is faster for everyday code (it rarely matters).
- Trying to declare a union with §interface§.
- Intersecting types with conflicting property types and getting §never§.
- Relying on accidental merging (two files declaring the same interface name).

**One-line answer:** interface is for extendable object shapes with declaration merging; type can name anything; be consistent.`,
          ["What is declaration merging and where is it useful?", "Can an interface describe a union type?", "How do you extend each of them?", "Which would you use for React props and why?", "What happens when you intersect two types with conflicting property types?"], ["typescript-any-unknown-never"]),
        iq("2. Safety and narrowing", "typescript-any-unknown-never", "any vs unknown vs never: what are they for?", "any switches checking off; unknown is the safe top type that must be narrowed; never is the type of values that cannot exist.", "MEDIUM", ["any", "unknown", "never"],
`any turns type checking off for a value, so anything is allowed and errors reach production; unknown is the type-safe alternative that accepts any value but forces you to narrow it before use; never is the type of values that cannot occur, such as the return type of a function that always throws and the leftover type in an exhaustive switch. I avoid any, use unknown at trust boundaries, and use never for exhaustiveness checks.`,
`**any: the escape hatch (avoid)**
§§§ts
let x: any = "text";
x.foo.bar();            // compiles; throws at runtime
§§§
§any§ disables checking and **spreads**: values derived from it become §any§. §noImplicitAny§ (part of §strict§) stops accidental §any§. Use it only as a last resort or when migrating JavaScript.

**unknown: the safe top type**
§§§ts
function parse(json: string): unknown { return JSON.parse(json); }
const v = parse('{"a":1}');
v.a;                    // error TS18046: 'v' is of type 'unknown'
if (typeof v === "object" && v !== null && "a" in v) { /* narrowed: now you may use it */ }
§§§
You may assign **anything** to §unknown§, but you can do **nothing** with it until you narrow it (§typeof§, §instanceof§, §in§, a custom type guard, or schema validation). Use it for **untrusted input**: §JSON.parse§, API responses, §catch (e: unknown)§, message events.

**never: values that cannot exist**
- A function that **never returns**: §function fail(msg: string): never { throw new Error(msg); }§.
- **Exhaustiveness checking** in a switch over a discriminated union:
§§§ts
type Shape = { kind: "circle"; r: number } | { kind: "square"; s: number };
function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.s ** 2;
    default: { const _exhaustive: never = s; return _exhaustive; }   // compile error if a new kind is added and not handled
  }
}
// add { kind: "tri"; b: number } to Shape and area() no longer compiles:
// error TS2322: Type '{ kind: "tri"; b: number; }' is not assignable to type 'never'.
§§§
- It is also the empty set in type operations (§Exclude§ removes members by turning them into §never§; an impossible intersection becomes §never§).

**Comparison**
| | any | unknown | never |
|---|---|---|---|
| Assign **to** it | Anything | Anything | Nothing |
| Assign **from** it | Anywhere (it is assignable to everything) | Only to §unknown§ / §any§ | Everywhere (it is the bottom type) |
| Use it without checks | Yes (unsafe) | **No** (must narrow) | Never has a value |
| Typical use | Legacy and quick hacks | Untrusted data | Exhaustiveness, impossible branches |

**Real-time example**
An error handler: §catch (e: unknown)§ then §if (e instanceof ApiError) show(e.message) else show("Something went wrong")§. An API client returns §unknown§ and the caller validates with a Zod schema before using the data.

**Common mistakes**
- §as any§ to silence an error (fixes the symptom, not the cause).
- §JSON.parse(...) as User§: it compiles but nothing checked it at runtime.
- Forgetting the exhaustiveness §default§ branch, so new union members slip through.
- Confusing §never§ with §void§ (a function returning §void§ returns, §never§ does not).

**One-line answer:** any is unchecked, unknown is checked before use, never is the impossible type used for exhaustiveness.`,
          ["Why prefer unknown over any?", "How do you narrow an unknown value?", "What does never mean as a return type?", "How does exhaustive checking with never work?", "What is the difference between never and void?"], ["typescript-narrowing-discriminated-unions", "typescript-runtime-validation-zod"]),
        iq("2. Safety and narrowing", "typescript-narrowing-discriminated-unions", "How does type narrowing work? What are discriminated unions and type guards?", "The compiler refines a union to a more specific type inside branches that prove it, using typeof, instanceof, in, equality, discriminants and custom guards.", "MEDIUM", ["Narrowing", "Union types", "Type guards"],
`Narrowing is the compiler refining a broad type (a union or unknown) to a specific one inside a branch where a check proves it: typeof, instanceof, in, equality, truthiness, a discriminant property, or a user-defined type guard (x is T). A discriminated union gives each member a literal tag such as kind, so a switch on the tag narrows to exactly one member and lets the compiler check that every case is handled.`,
`**Built-in narrowing**
§§§ts
function len(x: string | string[] | null) {
  if (x === null) return 0;                 // equality
  if (typeof x === "string") return x.length;   // typeof
  return x.length;                           // here x is string[]
}
if (err instanceof ApiError) err.status;     // instanceof
if ("meow" in animal) animal.meow();         // the in operator
§§§
Truthiness, §Array.isArray§, §===§ against literals and optional chaining also narrow.

**Discriminated unions (the pattern to know)**
Give every member a **literal tag** with the same name:
§§§ts
type Result =
  | { status: "loading" }
  | { status: "success"; data: User[] }
  | { status: "error"; message: string };

function render(r: Result) {
  switch (r.status) {
    case "loading": return "Loading…";
    case "success": return r.data.length + " users";     // r is narrowed: data exists
    case "error":   return r.message;                    // message exists only here
    default: { const _exhaustive: never = r; return _exhaustive; }   // new member = compile error
  }
}
§§§
This models state machines (request state, reducer actions, API results) so impossible combinations (§loading§ with §data§) cannot be written.

**User-defined type guards and assertion functions**
§§§ts
type Cat = { meow(): void }; type Dog = { bark(): void };
const isCat = (a: Cat | Dog): a is Cat => "meow" in a;       // a type predicate
function speak(a: Cat | Dog) { if (isCat(a)) a.meow(); else a.bark(); }

function assertString(x: unknown): asserts x is string {
  if (typeof x !== "string") throw new TypeError("not a string");
}
let val: unknown = "hi"; assertString(val); val.length;       // narrowed after the call
§§§
Be careful: a type predicate is a **promise**; if the check inside is wrong, the compiler trusts you anyway. For data from outside, prefer a **schema validator** (Zod) to a hand-written guard.

**Where narrowing is lost**
- Inside callbacks that run later (a narrowed §let§ may change); copy to a §const§.
- After mutation or when TypeScript cannot track an alias.
- Optional properties on objects with the wrong tag: put the tag on **every** member.

**Real-time example**
A TanStack Query result or a Redux action: §if (query.status === "success")§ gives §query.data§ as defined. An API error handler narrows §unknown§ in §catch (e)§ with §e instanceof AxiosError§ before reading §e.response§.

**Common mistakes**
- §as§ casts instead of narrowing.
- Boolean flags (§isLoading§, §isError§) that can be true together, instead of one discriminated status.
- Forgetting the exhaustiveness §never§ check.
- Writing a type guard that returns the wrong thing.

**One-line answer:** narrowing refines types inside checked branches; discriminated unions plus an exhaustive switch make state handling safe.`,
          ["What is a discriminated union and why use a literal tag?", "How do you check exhaustiveness in a switch?", "What is a type predicate (x is T)?", "Why can a hand-written type guard be unsafe?", "How do you model a loading, success and error state safely?"], ["typescript-any-unknown-never", "typescript-runtime-validation-zod"]),
        iq("3. Generics and utility types", "typescript-generics", "What are generics? Give an API example", "Type parameters that let one function or type work with many types while keeping the relationship between input and output.", "MEDIUM", ["Generics"],
`Generics are type parameters (like T) that let a function, interface or class work with many types without losing type information: the caller's type flows through to the result. A typical use is a reusable API helper such as fetchJson<T>(url): Promise<T> or an ApiResponse<T> wrapper. Constraints (T extends ...) and keyof let you require certain capabilities while staying generic.`,
`**The problem they solve**
Without generics you choose between losing information (§any§) and copy-pasting a function per type. A generic keeps one implementation and **links types together**:
§§§ts
function first<T>(arr: T[]): T | undefined { return arr[0]; }
const n = first([1, 2, 3]);        // T is inferred as number, so n is number | undefined
const s = first(["a", "b"]);       // string | undefined
§§§

**An API example**
§§§ts
interface ApiResponse<T> { data: T; error?: string }
interface User { id: number; name: string }

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  return (await res.json()) as T;          // note: this trusts the server (see the runtime validation question)
}

const users = await fetchJson<ApiResponse<User[]>>("/api/users");
users.data[0].name;                         // typed all the way down
§§§
The same pattern appears in §useState<User | null>(null)§, §Promise<T>§, §Array<T>§ and TanStack Query's §useQuery<Data, Error>§.

**Constraints and keyof**
§§§ts
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }
getProp(user, "name");            // string
getProp(user, "nope");            // error TS2345: Argument of type '"nope"' is not assignable to parameter of type 'keyof User'

function longest<T extends { length: number }>(a: T, b: T): T { return a.length >= b.length ? a : b; }
longest("ab", "abc");             // works for strings and arrays
longest(1, 2);                    // error TS2345: Argument of type 'number' is not assignable to parameter of type '{ length: number; }'
§§§
- **§T extends X§** says "any type that has at least X".
- **§K extends keyof T§** ties the key to the object, so the return type §T[K]§ is exact.
- **Default type parameters:** §interface Paged<T = unknown>§. **Several parameters:** §<TKey, TValue>§.

**Real-time example**
A reusable data table: §function Table<Row extends { id: string }>({ rows, columns }: TableProps<Row>)§. Column definitions are checked against the row type, so a typo in a field name fails at compile time, and the cell renderer receives the correctly typed row.

**Generic components in React**
§§§tsx
function Select<T>({ options, onChange }: { options: T[]; onChange: (value: T) => void }) { /* ... */ }
§§§
(In a .tsx file an arrow function needs §<T,>§ or §<T extends unknown>§ to avoid being parsed as JSX.)

**Common mistakes**
- Generic parameters that appear only once (they add nothing: use the concrete type).
- Unnecessary casts (§as T§) instead of constraints.
- Over-engineering: deeply nested conditional generics nobody can read.
- Believing generics exist at runtime (they are erased).

**One-line answer:** generics are type parameters that keep input and output types connected, with constraints for the capabilities you need.`,
          ["How does TypeScript infer T in first([1, 2, 3])?", "What does K extends keyof T guarantee?", "How do you constrain a generic to types with a length?", "Why does a generic arrow function in a .tsx file need <T,>?", "What is a default type parameter?"], ["typescript-utility-types", "typescript-runtime-validation-zod"]),
        iq("3. Generics and utility types", "typescript-utility-types", "Name useful TypeScript utility types", "Built-in generic helpers that derive new types: Partial, Required, Pick, Omit, Record, Readonly, ReturnType, Parameters, Awaited, NonNullable.", "MEDIUM", ["Utility types"],
`Utility types transform existing types instead of rewriting them: Partial makes properties optional, Required makes them mandatory, Pick and Omit select or drop keys, Record builds a key-to-value map, Readonly freezes properties, and ReturnType, Parameters and Awaited extract types from functions and promises. They keep types in sync with a single source of truth.`,
`**The common ones (all compiled and checked)**
§§§ts
interface Product { id: number; name: string; price: number; tags?: string[] }

type Draft  = Partial<Product>;                    // every property optional (update payloads, forms)
type Full   = Required<Product>;                   // every property required (tags becomes mandatory)
type Card   = Pick<Product, "id" | "name">;        // only these keys
type NoId   = Omit<Product, "id">;                 // everything except id (create payloads)
type Prices = Record<string, number>;              // an object map: { [key: string]: number }
type Frozen = Readonly<Product>;                   // properties cannot be reassigned
§§§
§§§ts
const fz: Frozen = { id: 1, name: "x", price: 1 };
fz.price = 2;      // error TS2540: Cannot assign to 'price' because it is a read-only property.
§§§

**Extracting from functions and promises**
§§§ts
declare function makeProduct(name: string, price: number): Product;
type MakeResult = ReturnType<typeof makeProduct>;    // Product
type MakeArgs   = Parameters<typeof makeProduct>;    // [name: string, price: number]
type Loaded     = Awaited<ReturnType<typeof fetchProduct>>;   // unwraps Promise<Product> to Product
type Defined    = NonNullable<string | null | undefined>;     // string
§§§

**More worth knowing**
- **§Exclude<T, U>§ / §Extract<T, U>§:** remove or keep union members. **§NonNullable<T>§:** drop null and undefined.
- **§Record<Union, V>§:** a complete map keyed by a union (the compiler makes you fill every key).
- **§keyof T§ and §typeof value§:** build key unions from types and values; **§T[K]§** indexes a type.
- **Mapped types** (§{ [K in keyof T]: ... }§) and **conditional types** (§T extends U ? X : Y§) are what these helpers are made from.
- **§satisfies§** (checks a value against a type without widening) and **§as const§** (literal and readonly types) pair well with them.

**Real-time example**
An update endpoint: §type UpdateUser = Partial<Omit<User, "id" | "createdAt">>§. The create form uses §Omit<User, "id" | "createdAt">§. When a field is added to §User§ both types follow automatically, with no copy-paste drift. A status map: §const labels: Record<OrderStatus, string> = {...}§ fails to compile if a new status is added without a label.

**Common mistakes**
- Re-declaring a similar interface by hand instead of deriving it.
- §Partial§ everywhere (validate required fields at runtime too).
- Using §Omit§ on a union (it collapses it; use a distributive helper).
- Confusing §Readonly§ (compile-time only) with §Object.freeze§ (runtime).

**One-line answer:** utility types derive new types from existing ones so that one definition drives create, update, display and map types.`,
          ["How would you type an update payload where all fields are optional except id?", "What is the difference between Pick and Omit?", "How does Record help with exhaustive maps?", "What do ReturnType and Awaited do?", "Is Readonly enforced at runtime?"], ["typescript-generics", "typescript-interface-vs-type"]),
        iq("3. Generics and utility types", "typescript-satisfies-as-const-enums", "as const, satisfies and enums: how do you model constants and options?", "as const freezes literals, satisfies checks a value against a type without widening it, and union types often replace enums.", "MEDIUM", ["as const", "satisfies", "enum"],
`as const makes a literal deeply readonly with exact literal types, satisfies checks that a value fits a type while keeping its more specific inferred type, and a union of string literals (often derived from an as const array or object) is usually a lighter alternative to enum. Together they give exhaustive, autocompleted constants with no runtime cost.`,
`**as const: literals, not wide types**
§§§ts
const routes = { home: "/", about: "/about" } as const;       // readonly, with literal types
type Route = (typeof routes)[keyof typeof routes];            // "/" | "/about"

const status = ["idle", "loading", "done"] as const;
type Status = (typeof status)[number];                        // "idle" | "loading" | "done"
§§§
Without §as const§ the values would widen to §string§. Deriving the type from the **value** keeps one source of truth.

**satisfies: check without widening**
§§§ts
const palette = { red: [255, 0, 0], green: "#0f0" } satisfies Record<string, string | number[]>;
palette.red.map((x) => x * 2);       // still number[] (an annotation would have widened it to string | number[])
§§§
- A type **annotation** (§: Type§) widens to that type and **loses** the specific shape.
- **§satisfies§** only **validates** the value against the type and keeps the narrower inferred type. Typos in keys (§"gren"§) are caught.

**enum vs union of literals**
| | §enum§ | Union of string literals |
|---|---|---|
| Runtime code emitted | Yes (an object) | **None** |
| Works with §isolatedModules§ / transpilers | §const enum§ is problematic | Yes |
| Interop (values are plain strings) | Awkward | **Natural** (JSON, APIs) |
| Reverse mapping, iteration | Numeric enums have reverse mapping | Use an §as const§ array |
| Typical advice | Avoid in new code unless you need it | **Prefer** |
§§§ts
const ORDER_STATUS = ["pending", "paid", "shipped"] as const;
type OrderStatus = (typeof ORDER_STATUS)[number];
const labels: Record<OrderStatus, string> = { pending: "Pending", paid: "Paid", shipped: "Shipped" };   // compile error if a status is missing
§§§

**Real-time example**
A role and permission system: §const PERMISSIONS = ["content.read", "content.edit", "users.manage"] as const§, §type Permission = ...§. The same array drives the TypeScript type, a Zod §z.enum(PERMISSIONS)§ validator, a dropdown and tests. PrepHub's RBAC checks permission strings defined in code, never role names.

**Common mistakes**
- Annotating a constant with a wide type and losing literal types.
- Forgetting §as const§ (values widen to §string§).
- Using numeric enums and passing arbitrary numbers.
- Duplicating the list as a type and as an array.

**One-line answer:** as const keeps literals, satisfies validates without widening, and literal unions derived from a const array usually beat enums.`,
          ["What is the difference between a type annotation and satisfies?", "Why prefer a union of string literals to an enum?", "How do you derive a union type from an array?", "What does as const do to an object?", "How do you make sure a Record covers every union member?"], ["typescript-utility-types", "typescript-narrowing-discriminated-unions"]),
        iq("4. TypeScript with React and APIs", "typescript-react-props-state-events-refs", "How do you type props, state, events and refs in React with TypeScript?", "Type props with a type alias, state with useState<T>, events with the specific React event types, and refs with the element type.", "EASY", ["TypeScript", "React"],
`I type props with a type or interface (children as ReactNode), state with useState<T> when the initial value does not tell the whole story (for example User | null), events with React's specific types such as ChangeEvent<HTMLInputElement>, and refs with useRef<HTMLInputElement>(null). Function components are plain functions with typed parameters; I avoid React.FC and let the compiler infer the return type.`,
`**Props**
§§§tsx
type ButtonProps = {
  label: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;   // optional callback
  children?: React.ReactNode;
};
function Button({ label, onClick, children }: ButtonProps) {
  return <button onClick={onClick}>{label}{children}</button>;
}
<Button />;      // error TS2741: Property 'label' is missing in type '{}' but required in type 'ButtonProps'
§§§
- **§children§** is §React.ReactNode§. Extend native element props with §React.ComponentProps<"button">§ or §React.ButtonHTMLAttributes<HTMLButtonElement>§ for wrappers.
- **Variants:** use a discriminated union for props that depend on each other (§{ variant: "link"; href: string } | { variant: "button"; onClick: () => void }§).
- Prefer **plain function components** to §React.FC§ (no implicit children issues, works better with generics and defaults).

**State**
§§§tsx
const [name, setName] = useState("");                  // inferred string
const [user, setUser] = useState<User | null>(null);   // annotate when the initial value hides the real type
const [count, setCount] = useState(0);
setCount("x");        // error TS2345: Argument of type 'string' is not assignable to parameter of type 'SetStateAction<number>'
§§§

**Events**
§§§tsx
const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value);
const onSubmit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); /* ... */ };
const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") submit(); };
§§§
Inline handlers (§onChange={(e) => ...}§) are inferred automatically; annotate only when you extract the handler.

**Refs**
§§§tsx
const inputRef = useRef<HTMLInputElement>(null);       // null until mounted, so use ?. 
inputRef.current?.focus();
const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);   // a mutable value (not a DOM node)
§§§
In **React 19**, §ref§ is a normal prop of function components; type it as §ref?: React.Ref<HTMLInputElement>§ instead of using §forwardRef§.

**Other typing you will need**
- **Context:** §createContext<AuthState | null>(null)§ plus a §useAuth()§ hook that throws if the value is §null§ (so consumers get a non-null type).
- **Reducers:** a discriminated union for actions (see the reducer question).
- **Generic components:** §function Select<T>(props: SelectProps<T>)§.
- **Custom hooks:** return tuples with §as const§ (§return [value, setValue] as const§) or objects.
- **API data:** derive types from a schema (§z.infer§) instead of hand-writing them, and validate at runtime.

**Real-time example**
A reusable §Input§ wrapper that accepts every native input attribute plus a §label§ and §error§: §type InputProps = React.ComponentProps<"input"> & { label: string; error?: string }§. Consumers get autocomplete for §placeholder§, §type§, §aria-*§ and more without redefining them.

**Common mistakes**
- §any§ for events (§e: any§).
- §useState([])§ without a type (infers §never[]§).
- Typing §children§ as §JSX.Element§ (too narrow: strings and arrays fail).
- Forgetting that §ref.current§ can be §null§.
- Using §as§ to silence errors instead of fixing the model.

**One-line answer:** type props with a type alias, state with useState<T>, events and refs with the specific React and DOM types.`,
          ["Why avoid React.FC?", "How do you type a component that wraps a native button?", "How do you type a ref to an input?", "How do you type useState for a value that starts as null?", "How do you type a generic component?"], ["typescript-generics", "react-useref"]),
        iq("4. TypeScript with React and APIs", "typescript-runtime-validation-zod", "TypeScript types disappear at runtime. How do you validate API data (Zod and z.infer)?", "Types are erased, so data from outside must be validated at runtime; Zod gives validation and the static type from one schema.", "MEDIUM", ["Zod", "Validation", "Type safety"],
`TypeScript types exist only at compile time, so a cast like JSON.parse(text) as User tells the compiler something that nobody checked. At every trust boundary (request bodies, API responses, query strings, environment variables) I validate with a schema library such as Zod and derive the TypeScript type from the same schema with z.infer, so the runtime check and the static type cannot drift apart.`,
`**The problem**
§§§ts
interface User { name: string }
const user = JSON.parse('{"name":1}') as User;       // compiles
typeof user.name;                                    // "number": the type was a lie
§§§
Types are **erased** at build time. Anything that arrives from outside (HTTP, §localStorage§, user input, files, other services) can have any shape.

**Zod: one schema, two jobs (run and verified)**
§§§ts
import { z } from "zod";

const CreateUser = z.object({
  name: z.string().min(2),
  age: z.number().int().min(18),
  email: z.string().email(),
}).strict();                                          // reject unknown keys
type CreateUser = z.infer<typeof CreateUser>;        // { name: string; age: number; email: string }

CreateUser.safeParse({ name: "Asha", age: 30, email: "a@x.com" });   // { success: true, data: ... }
CreateUser.safeParse({ name: "A", age: "x", email: "nope", extra: 1 });
// success: false with issues:
//   name: String must contain at least 2 character(s)
//   age: Expected number, received string
//   email: Invalid email
//   (root): Unrecognized key(s) in object: 'extra'
§§§
- §parse§ throws; **§safeParse§** returns a result you can branch on (a discriminated union).
- **§z.infer§** removes the duplicated hand-written interface.
- Also useful: §.transform§, §.refine§, §z.coerce.number()§ for query strings, §z.enum§, §z.discriminatedUnion§, §.partial()§, §.pick()§.

**Where to validate**
| Boundary | How |
|---|---|
| **Request body, params and query on the server** | Zod in the controller or middleware, then pass the typed result on; respond 400 or 422 with the issues |
| **API responses in the client** | Parse in the API layer; fail loudly or log, rather than letting bad data crash a component |
| **Forms** | React Hook Form with §zodResolver§: one schema for client validation (UX); validate again on the server (security) |
| **Environment variables** | Validate once at startup (§env.ts§) so the app refuses to boot with a bad config |
| **§JSON.parse§ and §localStorage§ data** | Parse with a schema, with a fallback |

**In PrepHub**
The API defines request and response types as **Zod schemas with §z.infer§** in the §dtos/§ layer, and Swagger documentation is generated from the same schemas, so the validation, the TypeScript types and the API docs share one source. The web app keeps its own response types (apps are independent) and does not trust the network blindly.

**Alternatives**
Valibot (smaller bundle), ArkType, io-ts, Yup, class-validator (decorators), TypeBox / JSON Schema with Ajv. OpenAPI-generated clients can also generate types and validators.

**Common mistakes**
- Using §as User§ on external data.
- Validating only on the client.
- Hand-writing a type **and** a schema (they drift).
- Swallowing validation errors, or exposing raw internal errors to users.
- Using §z.any()§ and defeating the purpose.

**One-line answer:** types are erased at runtime, so validate untrusted data with a schema and derive the type from it with z.infer.`,
          ["Why is JSON.parse(text) as User unsafe?", "What does z.infer give you?", "parse vs safeParse: when do you use each?", "Where in an app do you validate?", "Why validate on the server even if the client validates?"], ["typescript-any-unknown-never", "typescript-generics"]),
        iq("4. TypeScript with React and APIs", "typescript-strict-mode-tsconfig", "What does strict mode enable, and which tsconfig options matter?", "strict turns on a bundle of checks (null safety, no implicit any, and more); a few extra flags add further safety.", "MEDIUM", ["tsconfig", "Strict mode"],
`strict is a switch that enables a family of safety checks, the most important being strictNullChecks (null and undefined are not assignable to other types) and noImplicitAny (no silent any). I turn it on in every project, add noUncheckedIndexedAccess for safer array and record access, and keep module and target settings aligned with the bundler or runtime.`,
`**What §"strict": true§ includes**
- **§strictNullChecks§:** §null§ and §undefined§ are separate types; you must handle them (the single biggest bug-killer).
- **§noImplicitAny§:** parameters and variables must have a type or be inferable; no silent §any§.
- **§strictFunctionTypes§**, **§strictBindCallApply§**, **§strictPropertyInitialization§** (class fields must be initialised), **§noImplicitThis§**, **§useUnknownInCatchVariables§** (§catch (e)§ is §unknown§), **§alwaysStrict§**, and newer iterator checks in recent versions.

**Strongly recommended extras (not part of strict)**
| Option | Effect |
|---|---|
| **§noUncheckedIndexedAccess§** | §arr[5]§ and §record[key]§ are typed as §T \\| undefined§ (which matches reality: at runtime §[1,2,3][5]§ is §undefined§) |
| **§exactOptionalPropertyTypes§** | §{ a?: string }§ cannot be set to §undefined§ explicitly; only omitted |
| **§noImplicitOverride§** | §override§ keyword required when overriding |
| **§noFallthroughCasesInSwitch§**, **§noUnusedLocals§**, **§noUnusedParameters§** | Catch mistakes in switch and dead code |
| **§verbatimModuleSyntax§ / §isolatedModules§** | Safe with single-file transpilers (SWC, esbuild, Babel); forces §import type§ |

**Options that cause confusion**
- **§target§ and §lib§:** the JavaScript version emitted and the built-in types available (§ES2023§, §DOM§).
- **§module§ and §moduleResolution§:** §Bundler§ for apps built with Vite, webpack or Next.js; §NodeNext§ for Node ESM libraries.
- **§skipLibCheck§:** skip type-checking §.d.ts§ files (faster, hides library conflicts).
- **§paths§ and §baseUrl§:** import aliases (§@/lib/x§); the bundler needs the same aliases.
- **§noEmit§:** type-check only when another tool compiles the code (Next.js, Vite).
- **§incremental§** for faster rebuilds; **project references** for monorepos.

**Migrating a JavaScript or loose project**
1. Enable §allowJs§ and §checkJs§ gradually, or rename files to §.ts§ in small batches.
2. Turn on §strict§ flags **one at a time** (§noImplicitAny§ first, then §strictNullChecks§), fixing errors per flag.
3. Never leave behind a pile of §any§ and §// @ts-ignore§; prefer §@ts-expect-error§ with a reason (it fails when the error disappears).

**Real-time example**
With §strictNullChecks§, §users.find(u => u.id === id).name§ does not compile because §find§ may return §undefined§. The compiler pushes you to write §users.find(...)?.name§ or handle the missing case, which removes a whole class of "cannot read properties of undefined" production errors.

**In PrepHub**
Both apps use strict TypeScript, exact (pinned) versions of §typescript§ and §@types/node§ (newer minors have broken builds before), ES module syntax, and a type-check script.

**Common mistakes**
- Starting a new project without strict.
- Using §// @ts-ignore§ and §any§ as the default fix.
- Mismatched §moduleResolution§ between the compiler and the bundler.
- Treating type-checking as the build step in frameworks that transpile separately (run §tsc --noEmit§ in CI).

**One-line answer:** enable strict (null safety and no implicit any), add noUncheckedIndexedAccess, and align module settings with your bundler.`,
          ["What does strictNullChecks change?", "What does noUncheckedIndexedAccess do and is it part of strict?", "How do you migrate a JavaScript project to strict TypeScript gradually?", "Why is @ts-expect-error better than @ts-ignore?", "What is the difference between module and moduleResolution?"], ["typescript-any-unknown-never", "typescript-narrowing-discriminated-unions"]),
      ]),
    ],
  },
];

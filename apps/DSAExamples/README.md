# DSA examples

Data structures and algorithms in plain JavaScript. Each problem is a folder with two files: a page with the name and the description, and a `main.js` where you write the code. The test cases are kept outside, in one `tests/` folder, and one shared script shows PASS or FAIL for them on the problem page.

Own `package.json` and `yarn.lock`, like the other apps (no workspaces).

## Run

```bash
yarn install
yarn dev
```

Open http://localhost:5190 (from the repo root: `yarn dsa:dev`). The home page lists every problem by category and difficulty, with a search box and filters.

## A problem

```
arrays/easy/second-largest/
  index.html   the name (<h1>) and the description (<p class="lead">)
  main.js      your solution, the RUN_TESTS switch, and your own quick examples
tests/arrays/easy/second-largest.js     the test cases (optional, outside the problem folder)
```

## The method name in main.js

The method that does the work has a name that says what it does (`sumOfArray`, `sumOfN`, `twoSum`). `yarn new` makes it from the folder name (`two-sum` becomes `twoSum`). The page also needs a function called `solve`, so main.js has a short `solve` that only calls the named method; the tests page runs `solve`.

```js
function sumOfArray(nums) {
  // your code
}

function solve(...args) {
  return sumOfArray(...args);
}
```

## The RUN_TESTS switch (in main.js)

```js
const RUN_TESTS = true;
...
if (!RUN_TESTS) {
  console.log(twoSum([3, 1, 4, 1, 5])); // my own examples (call the named method)
}
```

| `RUN_TESTS` | The problem page | Your own examples in `main.js` |
|---|---|---|
| `true` | runs every case from `tests/` and shows PASS or FAIL for each, with a summary (for example "31 of 31 passed") | skipped, so only the tests run |
| `false` | does not run the tests and shows **FAIL** with the reason "RUN_TESTS is false in main.js" | run, and print to the console (F12) |

Every row has a **Details** button. It opens the full input (each argument on its own line), the expected value and what `solve` gave, so you can see exactly what a failed case was. Very long values are cut after 3000 characters.

So when you want to try the solution on a simple example, set it to `false`, reload the page and look at the console. Set it back to `true` to run all the cases. A problem without a tests file shows no test panel at all.

`main.js` has no imports and exports nothing, so it also works with `node main.js` (set `RUN_TESTS` to `false` to see your examples) and in the PrepHub playground (paste it in).

## The test cases

`tests/<category>/<difficulty>/<slug>.js` exports `tests`, a list of `{ args, expected }`:

- `args`: the list of arguments passed to `solve(...)`
- `expected`: the exact result (arrays and objects are compared by their contents)
- `name` (optional): the label shown instead of the arguments
- `compare` (optional): `(actual, expected, args) => boolean`, for answers that can come in more than one order, or when the array in `args` must be checked after the call (a problem that changes its array in place)
- `display` (optional): `(actual, args) => string`, to describe what `solve` gave (and the changed `args`) in the "Got" column
- `expectedLabel` (optional): a short text for the "Expected" column when the expected value is very long

The panel also marks a case as FAIL when `solve` throws, or when it changes its arguments (add `export const mutates = true;` to the tests file to allow that). The shared code is in `shared/tests-panel.js`: nothing about testing is repeated in each problem.

## Add a problem

```bash
yarn new <category> <difficulty> <slug> "Title" [--tests]
yarn new arrays easy two-sum "Two Sum" --tests
```

This creates `arrays/easy/two-sum/index.html` and `main.js`, and with `--tests` also `tests/arrays/easy/two-sum.js`. The problem appears on the home page at once. To add the tests later, copy `_template/tests.js` to `tests/<category>/<difficulty>/<slug>.js`.

Categories and difficulties are listed in `shared/categories.js`. The folder names are the ids.

## Layout

```
index.html                    the home page (shared/home.js builds the list)
shared/                       styles, home page, test panel, category list, helpers
tests/                        the test cases, one file per problem (optional)
_template/                    copied by `yarn new`
scripts/new-problem.mjs       the scaffold script
arrays/easy/second-largest/   one problem: index.html, main.js
```

An endless loop in `solve` freezes the tab: reload it.

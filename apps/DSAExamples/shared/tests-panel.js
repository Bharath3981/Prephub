// The test panel shown on every problem page that has a tests file: tests/<category>/<difficulty>/<slug>.js
// It runs after the problem's main.js (a module script runs after the plain scripts of the page) and calls the `solve` function
// defined there. It reads the RUN_TESTS flag from main.js: true (or not declared) runs every case and shows PASS or FAIL;
// false does not run them and shows FAIL, so you can run your own examples in main.js instead.

import { deepEqual, el, show } from "/shared/util.js";

const testFiles = import.meta.glob("/tests/*/*/*.js");
const [category, difficulty, slug] = location.pathname.split("/").filter(Boolean);
const loadTests = testFiles[`/tests/${category}/${difficulty}/${slug}.js`];

/** Reads a top-level name of main.js: it is a plain script, so its const and function declarations are visible from the global scope. */
const readGlobal = (name) => (0, eval)(`typeof ${name} === 'undefined' ? undefined : ${name}`);

/** A long text cut to `max` characters (a 100000-item array would fill the page), saying how much was left out. */
const cap = (text, max = 3000) => (text.length > max ? `${text.slice(0, max)} ... (${text.length - max} more characters)` : text);

/** The "Details" block of a row: the full input, the expected value and what solve gave, as plain text. */
function detailsRow(inputText, expectedText, result, afterText) {
  const part = (title, text) => el("div", { class: "detail" }, el("div", { class: "detail-title", text: title }), el("pre", { class: "mono", text }));
  return el(
    "tr",
    { class: "details", hidden: true },
    el("td", { colspan: "6" }, part("Input", inputText), part("Expected", expectedText), part("Got", result.text), afterText ? part("Input after the call", afterText) : null),
  );
}

function runOne(solve, test, mutates) {
  const before = mutates
    ? null
    : (() => {
        try {
          return structuredClone(test.args);
        } catch {
          return null; // arguments that cannot be cloned: skip the "did not change the input" check
        }
      })();
  const start = performance.now();
  let actual;
  try {
    actual = test.run ? test.run(solve) : solve(...test.args); // run(solve) lets a case drive solve itself (timers, several calls)
  } catch (error) {
    return { pass: false, text: `threw: ${error?.message ?? error}`, ms: performance.now() - start };
  }
  const ms = performance.now() - start;
  // compare(actual, expected, args) may also look at the arguments after the call: a problem that changes its array in place needs that.
  const same = test.compare ? test.compare(actual, test.expected, test.args) : deepEqual(actual, test.expected);
  const untouched = before === null || deepEqual(before, test.args);
  const got = test.display ? test.display(actual, test.args) : show(actual); // display(actual, args) can describe the result and the changed arguments
  return { pass: same && untouched, text: got + (untouched ? "" : "  (the input was changed)"), ms };
}

async function mount() {
  if (!loadTests) return; // no tests for this problem: the page stays name and description only
  const panel = el("section", { class: "tests" }, el("h2", { text: "Tests" }));
  document.querySelector(".wrap")?.append(panel);

  const flag = readGlobal("RUN_TESTS");
  if (flag === false) {
    panel.append(
      el("span", { class: "summary bad", text: "FAIL" }),
      el("p", { class: "muted", text: "The tests did not run: RUN_TESTS is false in main.js. Your own examples in main.js run instead (see the console). Set RUN_TESTS to true to run the tests." }),
    );
    return;
  }

  const solve = readGlobal("solve");
  if (typeof solve !== "function") {
    panel.append(el("span", { class: "summary bad", text: "FAIL" }), el("p", { class: "muted", text: "main.js does not define a function named solve." }));
    return;
  }

  const { tests = [], mutates = false } = await loadTests();
  let passed = 0;
  const rows = tests.flatMap((test, index) => {
    const label = test.name ?? (test.args.map(show).join(", ") || `test ${index + 1}`); // before solve runs: it might change the arguments
    const inputText = test.args.length ? test.args.map((arg, i) => `${test.args.length > 1 ? `arg ${i + 1}: ` : ""}${cap(show(arg))}`).join("\n") : "(no arguments)"; // also before solve runs
    const result = runOne(solve, test, mutates);
    if (result.pass) passed += 1;
    const expectedText = test.expectedLabel ?? show(test.expected); // expectedLabel: a short text for an expected value that is very long
    if (!result.pass) console.log(`FAIL  ${label}  got ${result.text}, expected ${expectedText}`);
    const afterText = mutates ? test.args.map((arg) => cap(show(arg))).join("\n") : "";
    const details = detailsRow(inputText, cap(expectedText), { ...result, text: cap(result.text) }, afterText);
    const button = el("button", { class: "details-button", type: "button", text: "Details", "aria-expanded": "false" });
    button.addEventListener("click", () => {
      details.hidden = !details.hidden;
      button.setAttribute("aria-expanded", String(!details.hidden));
    });
    const row = el(
      "tr",
      { class: result.pass ? "" : "failed" },
      el("td", { class: `status ${result.pass ? "pass" : "fail"}`, text: result.pass ? "PASS" : "FAIL" }),
      el("td", { class: "mono", text: cap(label, 200) }),
      el("td", { class: "mono", text: cap(expectedText, 200) }),
      el("td", { class: "mono", text: cap(result.text, 200) }),
      el("td", { class: "muted", text: `${result.ms.toFixed(2)} ms` }),
      el("td", {}, button),
    );
    return [row, details];
  });
  console.log(`${passed} of ${tests.length} tests passed`);

  panel.append(
    el("span", { class: `summary ${passed === tests.length ? "ok" : "bad"}`, text: `${passed} of ${tests.length} passed` }),
    el(
      "div",
      { class: "card table-scroll", style: "margin-top:10px" },
      el("table", {}, el("thead", {}, el("tr", {}, ...["", "Input", "Expected", "Got", "Time", ""].map((h) => el("th", { text: h })))), el("tbody", {}, ...rows)),
    ),
  );
}

mount().catch((error) => document.querySelector(".wrap")?.append(el("p", { class: "result error", text: error?.message ?? String(error) })));

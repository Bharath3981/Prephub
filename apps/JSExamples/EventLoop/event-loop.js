// EVENT LOOP ORDER: what does this print?
//
//   console.log("1");
//   setTimeout(() => console.log("2"), 0);
//   Promise.resolve().then(() => console.log("3"));
//   queueMicrotask(() => console.log("4"));
//   (async () => { console.log("5"); await null; console.log("6"); })();
//   console.log("7");
//
// Predict the order first, then press Run. The code below is the same, but it calls log(...) instead of console.log(...),
// so the page can show the order (log also prints to the console).

export function run(log) {
  log("1"); // synchronous: runs right now

  setTimeout(() => log("2"), 0); // a timer: goes to the macrotask queue, runs after ALL microtasks

  Promise.resolve().then(() => log("3")); // microtask #1

  queueMicrotask(() => log("4")); // microtask #2

  (async () => {
    log("5"); // an async function runs synchronously until its first await
    await null; // the rest of the function ("6") is queued as microtask #3
    log("6");
  })();

  log("7"); // synchronous: still runs before any microtask
}

// What each line is, in the order it runs. The checks below compare your run with this.
export const EXPECTED = [
  { value: "1", why: "synchronous code, runs in the order it is written" },
  { value: "5", why: "the async function runs synchronously until its first await" },
  { value: "7", why: "the last synchronous line. Now the call stack is empty" },
  { value: "3", why: "microtask #1: the Promise .then callback" },
  { value: "4", why: "microtask #2: the queueMicrotask callback" },
  { value: "6", why: "microtask #3: what comes after await null" },
  { value: "2", why: "the setTimeout callback: a macrotask, it waits until the microtask queue is empty" },
];

// ---- the page (nothing to change below) ----
const result = document.getElementById("result");
const explain = document.getElementById("explain");

document.getElementById("start").addEventListener("click", () => {
  const seen = [];
  result.textContent = "Running...";
  explain.textContent = "";

  run((value) => {
    console.log(value); // also in the console, like the original code
    seen.push(value);
  });

  // The timer (2) fires after the code above has finished, so wait a moment before checking.
  setTimeout(() => {
    const expected = EXPECTED.map((e) => e.value);
    const same = seen.length === expected.length && seen.every((v, i) => v === expected[i]);
    result.textContent = `Printed: ${seen.join(" ")}\nExpected: ${expected.join(" ")}\n\n${same ? "PASS" : "FAIL"}`;
    explain.textContent = EXPECTED.map((e, i) => `${i + 1}. prints ${e.value}: ${e.why}`).join("\n");
  }, 100);
});

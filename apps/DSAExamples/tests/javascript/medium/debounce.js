// The test cases for "Debounce". They live outside main.js. The problem page runs them and shows PASS or FAIL
// when RUN_TESTS is true in main.js.
//
// Each case gives t and a list of calls { t, inputs }. The case builds `debounced = solve(fn, t)`, calls it at the given times and
// compares the log of fn's runs: [{ t: time of the run, inputs }]. Time is simulated: while a case runs, setTimeout and clearTimeout
// are replaced by a fake clock that jumps from one timer to the next, so nothing waits and the result never depends on how busy the
// machine is. Calls that are due at the same time run in the order of the list, and a call that is due at the same moment as a pending
// run happens first (as with real timers, because the call was scheduled before).

/** Runs body(clock, log) on a fake clock: clock.at(time, callback) schedules a callback, clock.now() is the current fake time. Returns the log. */
function withFakeClock(body) {
  const real = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
  const timers = new Map();
  let now = 0;
  let order = 0;
  let nextId = 1;
  const add = (delay, callback) => {
    const id = nextId++;
    timers.set(id, { time: now + Math.max(0, Number(delay) || 0), order: order++, callback });
    return id;
  };
  globalThis.setTimeout = (callback, delay, ...args) => add(delay, () => callback(...args));
  globalThis.clearTimeout = (id) => void timers.delete(id);
  try {
    const log = [];
    body({ at: (time, callback) => add(time, callback), now: () => now }, log);
    for (let steps = 0; timers.size > 0; steps += 1) {
      if (steps > 10000) throw new Error("too many timers (an endless loop of setTimeout?)");
      const [id, next] = [...timers].reduce((a, b) => (b[1].time < a[1].time || (b[1].time === a[1].time && b[1].order < a[1].order) ? b : a));
      timers.delete(id);
      now = next.time;
      next.callback();
    }
    return log;
  } finally {
    globalThis.setTimeout = real.setTimeout;
    globalThis.clearTimeout = real.clearTimeout;
  }
}

/** Builds debounced = solve(fn, t), makes the calls at their times and returns the log of fn's runs. */
const simulate = (solve, t, calls) =>
  withFakeClock((clock, log) => {
    const debounced = solve((...inputs) => void log.push({ t: clock.now(), inputs }), t);
    for (const call of calls) clock.at(call.t, () => debounced(...call.inputs));
  });

/** The answer worked out by hand: a call runs at call.t + t unless a later call comes at or before that moment. */
const expectedLog = (t, calls) =>
  calls
    .map((call, i) => ({ call, i }))
    .filter(({ call, i }) => !calls.some((other, j) => j > i && other.t <= call.t + t))
    .map(({ call }) => ({ t: call.t + t, inputs: call.inputs }));

const debounceCase = (name, t, calls, expected = expectedLog(t, calls)) => ({
  name,
  args: [t, calls],
  expected,
  run: (solve) => simulate(solve, t, calls),
});

const at = (time, ...inputs) => ({ t: time, inputs });

export const tests = [
  // the examples from the description
  debounceCase("t = 50, calls at 50 and 75", 50, [at(50, 1), at(75, 2)], [{ t: 125, inputs: [2] }]),
  debounceCase("t = 20, calls at 50 and 100", 20, [at(50, 1), at(100, 2)], [{ t: 70, inputs: [1] }, { t: 120, inputs: [2] }]),
  debounceCase("t = 150, calls at 50, 300 and 300", 150, [at(50, 1, 2), at(300, 3, 4), at(300, 5, 6)], [{ t: 200, inputs: [1, 2] }, { t: 450, inputs: [5, 6] }]),
  debounceCase("t = 50, calls at 30, 60 and 100 (the text above the examples)", 50, [at(30, 1), at(60, 2), at(100, 3)], [{ t: 150, inputs: [3] }]),
  debounceCase("t = 35, same calls: 60 and 100 run", 35, [at(30, 1), at(60, 2), at(100, 3)], [{ t: 95, inputs: [2] }, { t: 135, inputs: [3] }]),

  // one call
  debounceCase("a single call", 100, [at(40, 7)]),
  debounceCase("a single call at time 0", 100, [at(0, 7)]),
  debounceCase("a single call with t = 0", 0, [at(10, 7)]),
  debounceCase("a single call with t = 1000", 1000, [at(1000, 7)]),

  // the cancel boundary
  debounceCase("second call exactly t after the first: the first is cancelled", 50, [at(0, 1), at(50, 2)], [{ t: 100, inputs: [2] }]),
  debounceCase("second call 1 ms before the run: cancelled", 50, [at(0, 1), at(49, 2)], [{ t: 99, inputs: [2] }]),
  debounceCase("second call 1 ms after the run: both run", 50, [at(0, 1), at(51, 2)], [{ t: 50, inputs: [1] }, { t: 101, inputs: [2] }]),

  // t = 0
  debounceCase("t = 0, calls at different times: all run", 0, [at(1, 1), at(2, 2), at(3, 3)], [{ t: 1, inputs: [1] }, { t: 2, inputs: [2] }, { t: 3, inputs: [3] }]),
  debounceCase("t = 0, calls at the same time: the last one runs", 0, [at(5, 1), at(5, 2), at(5, 3)], [{ t: 5, inputs: [3] }]),

  // several calls
  debounceCase("calls keep coming before each run: only the last runs", 100, [at(0, 1), at(50, 2), at(100, 3), at(150, 4), at(200, 5), at(250, 6)], [{ t: 350, inputs: [6] }]),
  debounceCase("two bursts with a quiet gap", 30, [at(0, 1), at(10, 2), at(20, 3), at(200, 4), at(210, 5)], [{ t: 50, inputs: [3] }, { t: 240, inputs: [5] }]),
  debounceCase("every call is far enough from the next: all run", 10, [at(0, 1), at(100, 2), at(200, 3), at(300, 4)]),
  debounceCase("the same time, ten calls: the last one runs", 40, Array.from({ length: 10 }, (_, i) => at(100, i)), [{ t: 140, inputs: [9] }]),
  debounceCase("the longest wait", 1000, [at(0, 1), at(500, 2), at(1000, 3)], [{ t: 2000, inputs: [3] }]),
  debounceCase("the middle call survives", 50, [at(0, 1), at(20, 2), at(200, 3)], [{ t: 70, inputs: [2] }, { t: 250, inputs: [3] }]),

  // arguments
  debounceCase("a call without arguments", 25, [at(10)], [{ t: 35, inputs: [] }]),
  debounceCase("ten arguments are all passed", 25, [at(10, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10)], [{ t: 35, inputs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }]),
  debounceCase("the arguments of the last call win, not the first", 40, [at(0, "first", 1), at(10, "second", 2)], [{ t: 50, inputs: ["second", 2] }]),
  debounceCase("arguments that are objects, arrays, null and zero", 5, [at(0, { a: 1 }, [1, 2], null, 0, "")], [{ t: 5, inputs: [{ a: 1 }, [1, 2], null, 0, ""] }]),

  // two debounced functions do not share state
  {
    name: "two debounced functions do not cancel each other",
    args: [50],
    expected: [{ t: 60, inputs: ["a", 2] }, { t: 70, inputs: ["b", 1] }],
    run: (solve) =>
      withFakeClock((clock, log) => {
        const a = solve((...inputs) => void log.push({ t: clock.now(), inputs: ["a", ...inputs] }), 50);
        const b = solve((...inputs) => void log.push({ t: clock.now(), inputs: ["b", ...inputs] }), 50);
        clock.at(0, () => a(1));
        clock.at(10, () => a(2));
        clock.at(20, () => b(1));
      }),
  },
];

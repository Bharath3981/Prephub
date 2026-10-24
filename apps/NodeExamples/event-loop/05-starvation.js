// A nextTick that keeps scheduling itself starves the loop: the timer cannot run
// until the ticks stop. A setImmediate that keeps scheduling itself does not,
// because the loop moves on between laps. (Both are bounded here so the script ends.)
const LIMIT = 100_000;

function tickLoop(n) {
  if (n < LIMIT) process.nextTick(() => tickLoop(n + 1));
  else console.log(`nextTick finished ${LIMIT} rounds`);
}

function immediateLoop(n) {
  if (n < LIMIT) setImmediate(() => immediateLoop(n + 1));
  else console.log(`setImmediate finished ${LIMIT} rounds`);
}

// Part 1: the 0 ms timer is due immediately, but the ticks run first.
setTimeout(() => console.log('part 1: timer ran (AFTER the ticks)'), 0);
tickLoop(0);

// Part 2: starts after part 1 is over; the timer gets a turn long before the immediates end.
setTimeout(() => {
  setTimeout(() => console.log('part 2: timer ran (BEFORE the immediates end)'), 0);
  immediateLoop(0);
}, 200);

// Order of the five ways to schedule work, from the main script (CommonJS).
// Expected: 1, 2, nextTick, promise, then timeout and immediate in EITHER order.
console.log('1 sync');

setTimeout(() => console.log('timeout (timers phase)'), 0);
setImmediate(() => console.log('immediate (check phase)'));
Promise.resolve().then(() => console.log('promise (microtask)1'));
process.nextTick(() => console.log('nextTick1'));
Promise.resolve().then(() => console.log('promise (microtask)2'));
process.nextTick(() => console.log('nextTick2'));

console.log('2 sync');

// Run it a few times: timeout vs immediate can swap, because setTimeout(0) really
// means 1 ms and the loop may start before 1 ms has passed.

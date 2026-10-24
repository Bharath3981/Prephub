// The middle part drains ALL nextTicks, then ALL promises, and only repeats if new
// ticks appeared. It does not alternate one by one.
// Expected: T1, T2, T3, P1, P2, then T4 (a tick added by a promise waits for the next round).
process.nextTick(() => {
  console.log('T1');
  process.nextTick(() => console.log('T3')); // added during the tick drain: runs in the same drain
});
process.nextTick(() => console.log('T2'));

Promise.resolve().then(() => {
  console.log('P1');
  process.nextTick(() => console.log('T4')); // waits until the promise queue is empty
  Promise.resolve().then(() => console.log('P2')); // same promise drain: runs before T4
});

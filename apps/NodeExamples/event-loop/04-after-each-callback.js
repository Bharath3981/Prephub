// Since Node 11 the nextTick and promise queues are drained after EACH callback,
// not once per phase. Both timers are due in the same timers phase.
// Expected (Node 11+): timer 1, tick from timer 1, promise from timer 1, timer 2.
// (Node 10 and earlier printed both timers first.)
setTimeout(() => {
  console.log('timer 1');
  Promise.resolve().then(() => console.log('promise from timer 1'));
  process.nextTick(() => console.log('tick from timer 1'));
}, 0);

setTimeout(() => console.log('timer 2'), 0);

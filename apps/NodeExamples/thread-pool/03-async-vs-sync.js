// Async crypto runs on a pool thread, so the main thread keeps running (the interval
// keeps ticking). The Sync version runs on the main thread and blocks everything.
// Expected: part 1 prints several ticks; part 2 prints none while it blocks.
const crypto = require('node:crypto');

const hash = () => ['password', 'salt', 600_000, 64, 'sha512'];

function part1() {
  let ticks = 0;
  const timer = setInterval(() => ticks++, 10);
  const start = Date.now();
  crypto.pbkdf2(...hash(), () => {
    clearInterval(timer);
    console.log(`async pbkdf2: ${Date.now() - start} ms, interval ticked ${ticks} times (main thread stayed free)`);
    part2();
  });
}

function part2() {
  let ticks = 0;
  const timer = setInterval(() => ticks++, 10);
  const start = Date.now();
  crypto.pbkdf2Sync(...hash());
  console.log(`sync pbkdf2:  ${Date.now() - start} ms, interval ticked ${ticks} times so far (main thread was blocked)`);
  setTimeout(() => clearInterval(timer), 0);
}

part1();

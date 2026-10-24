// The libuv thread pool has 4 threads by default. Eight pbkdf2 calls start together,
// but only four run at once: the first four finish at about the same time, the next
// four finish about one "round" later.
// Expected: two groups of four finish times (about T and about 2T).
const crypto = require('node:crypto');

const JOBS = 108;
const start = Date.now();

for (let i = 1; i <= JOBS; i++) {
  crypto.pbkdf2('password', 'salt', 600_000, 64, 'sha512', () => {
    console.log(`job ${i} finished after ${Date.now() - start} ms`);
  });
}
console.log(`pool size: ${process.env.UV_THREADPOOL_SIZE ?? '4 (default)'}`);

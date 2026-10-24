// The simplest memory leak: a server that keeps something from every request, forever.
//   yarn memory-leak:simple         -> memory keeps growing until Node crashes
//   yarn memory-leak:simple-fixed   -> memory stays flat
import http from 'node:http';

const FIXED = process.argv.includes('--fixed');
const saved = []; // THE LEAK: this array only ever grows

http
  .createServer((req, res) => {
    saved.push(new Array(1000).fill(Math.random())); // keep about 8 KB from every request
    if (FIXED && saved.length > 1000) saved.shift(); // the fix: keep only the latest 1000
    res.end('ok');
  })
  .listen(3000, () => console.log('server running on http://localhost:3000'));

// Pretend users: one request every 5 ms (about 200 per second).
setInterval(() => fetch('http://127.0.0.1:3000').then((r) => r.text()), 5);

// Every second: run garbage collection, then print what is still in memory.
setInterval(() => {
  global.gc?.();
  const mb = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1);
  console.log(`memory in use: ${mb} MB   saved items: ${saved.length}`);
}, 1000);

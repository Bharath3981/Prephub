// Only some work uses the thread pool (fs, crypto, dns.lookup, zlib). Network sockets
// do not. We fill the pool with crypto jobs, then start a file read and an HTTP request.
// Expected: the HTTP request answers fast; the file read waits behind the crypto jobs.
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');

const server = http.createServer((req, res) => res.end('ok'));

server.listen(0, () => {
  const port = server.address().port;

  // 1. Fill all 4 pool threads, and queue 4 more behind them.
  for (let i = 0; i < 8; i++) {
    crypto.pbkdf2('password', 'salt', 600_000, 64, 'sha512', () => {});
  }

  const start = Date.now();

  // 2. A tiny file read: needs a pool thread, so it waits in the queue.
  fs.readFile(__filename, () => {
    console.log(`fs.readFile done after   ${Date.now() - start} ms  (waited for the pool)`);
  });

  // 3. An HTTP request over a socket: handled by the OS, no pool thread needed.
  // Use the IP, not 'localhost': a host name needs dns.lookup, which DOES use the pool.
  http.get({ host: '127.0.0.1', port }, (res) => {
    res.resume();
    res.on('end', () => {
      console.log(`HTTP request done after  ${Date.now() - start} ms  (no pool needed)`);
      server.close();
    });
  });
});

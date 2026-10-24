// A small "profile service" that leaks memory while it serves traffic, like a real one.
// It also generates its own traffic (about 200 requests/s), so you only start it and watch.
//
//   yarn memory-leak:leaky   -> leaks until Node dies with "heap out of memory" (limit is 256 MB)
//   yarn memory-leak:fixed   -> same traffic, memory stays flat
//
// Leak 1: an unbounded cache (a Map that is never trimmed).
// Leak 2: a listener added on every request and never removed (it keeps `req` alive).
import http from 'node:http';
import { EventEmitter } from 'node:events';
import v8 from 'node:v8';

const FIXED = process.argv.includes('--fixed');
const REQUESTS_PER_SECOND = 200;
const USER_ID_SPACE = 10_000_000; // a big user base: ids rarely repeat, so the cache rarely hits
const CACHE_LIMIT = 1000;

// Small LRU cache: Map keeps insertion order, so the first key is the oldest.
class LruCache {
  constructor(limit) {
    this.limit = limit;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value); // move to the "newest" end
    return value;
  }
  set(key, value) {
    this.map.set(key, value);
    if (this.map.size > this.limit) this.map.delete(this.map.keys().next().value);
  }
  get size() {
    return this.map.size;
  }
}

const cache = FIXED ? new LruCache(CACHE_LIMIT) : new Map(); // LEAK 1 lives here: no limit
const bus = new EventEmitter();
let served = 0;

async function loadProfileFromDb(userId) {
  await new Promise((resolve) => setTimeout(resolve, 5)); // pretend database call
  // 1000 numbers = about 8 KB of real heap memory (a repeated string would be shared, so it would not grow)
  return { userId, history: Array.from({ length: 1000 }, () => Math.random()), loadedAt: Date.now() };
}

const server = http.createServer(async (req, res) => {
  const userId = req.url.split('/')[2];

  let profile = cache.get(userId);
  if (!profile) {
    profile = await loadProfileFromDb(userId);
    cache.set(userId, profile);
  }

  const onConfigChanged = () => console.log('config changed while serving', req.url);
  bus.on('config:changed', onConfigChanged); // LEAK 2: the closure keeps `req` alive forever
  if (FIXED) res.on('close', () => bus.off('config:changed', onConfigChanged)); // the fix

  served++;
  res.end(JSON.stringify({ userId, historyLength: profile.history.length }));
});

server.listen(3005, '127.0.0.1', () => {
  const { port } = server.address();
  const limitMb = (v8.getHeapStatistics().heap_size_limit / 1024 / 1024).toFixed(0);
  console.log(`mode: ${FIXED ? 'FIXED (bounded cache, listener removed)' : 'LEAKY (unbounded cache, listener never removed)'}`);
  console.log(`pid ${process.pid}, port ${port}, heap limit ${limitMb} MB, ${REQUESTS_PER_SECOND} requests/s`);
  if (!global.gc) console.log('tip: run with --expose-gc to see the heap AFTER garbage collection');
  console.log('time   requests   heapUsed(after GC)   rss      cache entries   listeners   change');

  // Built-in traffic: 4 requests every 20 ms = 200 requests/s, for random users.
  const agent = new http.Agent({ keepAlive: true, maxSockets: 50 });
  setInterval(() => {
    for (let i = 0; i < REQUESTS_PER_SECOND / 50; i++) {
      const userId = Math.floor(Math.random() * USER_ID_SPACE);
      http
        .get({ host: '127.0.0.1', port, path: `/profile/${userId}`, agent }, (r) => r.resume())
        .on('error', () => {});
    }
  }, 20);

  // Monitor: force a GC first, so we see what is really still referenced.
  const mb = (n) => (n / 1024 / 1024).toFixed(1).padStart(6);
  const startedAt = Date.now();
  let last = 0;
  setInterval(() => {
    global.gc?.();
    const { heapUsed, rss } = process.memoryUsage();
    const change = heapUsed - last;
    last = heapUsed;
    const seconds = String(Math.round((Date.now() - startedAt) / 1000)).padStart(4);
    console.log(
      `${seconds}s  ${String(served).padStart(8)}   ${mb(heapUsed)} MB          ${mb(rss)} MB  ${String(cache.size).padStart(9)}       ${String(bus.listenerCount('config:changed')).padStart(8)}    ${change >= 0 ? '+' : ''}${(change / 1024 / 1024).toFixed(1)} MB`,
    );
  }, 2000);
});

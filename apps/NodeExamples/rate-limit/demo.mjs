// Run: node rate-limit/demo.mjs
import { createServer } from './server.mjs';

const call = async (base) => {
  const res = await fetch(`${base}/user`);
  await res.text();
  return res;
};
const start = (options) => new Promise((resolve) => {
  const server = createServer(options).listen(1234, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
});

// Part 1: the real rule, 60 requests per minute. We send 65 in a row.
{
  const { server, base } = await start({ limit: 60, windowMs: 60_000 });
  const statuses = [];
  let last;
  for (let i = 1; i <= 65; i++) {
    last = await call(base);
    statuses.push(last.status);
  }
  console.log('Part 1: limit 60 per minute, 65 requests sent');
  console.log('  requests 1-60 :', statuses.slice(0, 60).every((s) => s === 200) ? '200 (all OK)' : 'unexpected statuses');
  console.log('  requests 61-65:', statuses.slice(60).join(' '));
  console.log('  last response : Retry-After =', last.headers.get('retry-after'), 'seconds, RateLimit-Remaining =', last.headers.get('ratelimit-remaining'));
  server.close();
}

// Part 2: a small window so we can watch it reset: 3 requests per 2 seconds.
{
  const { server, base } = await start({ limit: 3, windowMs: 2000 });
  const run = async (label) => {
    const s = [];
    for (let i = 0; i < 4; i++) s.push((await call(base)).status);
    console.log(`  ${label}:`, s.join(' '));
  };
  console.log('Part 2: limit 3 per 2 seconds');
  await run('first 4 requests ');
  await new Promise((r) => setTimeout(r, 2100));
  await run('after waiting 2 s');
  server.close();
}

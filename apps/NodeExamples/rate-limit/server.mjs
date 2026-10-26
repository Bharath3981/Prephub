// One endpoint, GET /user, returns a dummy user. More than 60 requests a minute from the
// same client gets 429 Too Many Requests.
//   yarn rate-limit:server      then:   curl -i http://localhost:3100/user
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { createRateLimiter } from './limiter.mjs';

const DUMMY_USER = { id: 1, name: 'Asha Rao', email: 'asha@example.com', role: 'student' };

export function createServer({ limit = 60, windowMs = 60_000 } = {}) {
  const limiter = createRateLimiter({ limit, windowMs });

  const server = http.createServer((req, res) => {
    const send = (status, body, headers = {}) => {
      res.writeHead(status, { 'content-type': 'application/json', ...headers });
      res.end(JSON.stringify(body));
    };

    if (req.method !== 'GET' || req.url !== '/user') return send(404, { error: 'Not found' });

    // 1. Who is calling? Here: the IP address of the connection.
    const clientKey = req.socket.remoteAddress;

    // 2. Count this request and ask the limiter.
    const result = limiter.check(clientKey);
    const info = { 'RateLimit-Limit': limiter.limit, 'RateLimit-Remaining': result.remaining, 'Retry-After': result.retryAfterSeconds };

    // 3. Over the limit: stop here with 429 and tell the client when to retry.
    if (!result.allowed) {
      return send(429, { error: 'Too many requests. Try again later.' }, { ...info });
    }

    // 4. Under the limit: do the real work.
    send(200, { user: DUMMY_USER, info });
  });
  setTimeout(() => { 
    server.close(); 
    console.log('Server closed.'); 
  }, 30000);
  server.close(); 
  return server;
}

// Start listening only when this file is run directly (not when demo.mjs imports it).
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  createServer().listen(1234, () => console.log('http://localhost:1234/user  (limit: 60 requests per minute per client)'));
}

// Run: node express-middleware/demo.mjs
// Five requests go through the same chain: logger -> auth check -> routes -> error handler.
import { miniExpress } from './mini-express.mjs';

const app = miniExpress();

app.use((req, res, next) => {
  console.log(`  logger: ${req.method} ${req.url}`);
  next(); // pass the request on
});

app.use((req, res, next) => {
  if (req.url === '/admin' && !req.headers['x-token']) {
    res.statusCode = 401;
    res.end('401 no token'); // answer here and do NOT call next(): the chain stops
    return;
  }
  next();
});

app.get('/hello', (req, res) => res.end('hello'));
app.get('/admin', (req, res) => res.end('secret admin page'));
app.get('/boom', () => {
  throw new Error('something broke'); // becomes next(error)
});

app.use((err, req, res, next) => { // 4 parameters = error handler
  console.log(`  errorHandler: ${err.message}`);
  res.statusCode = 500;
  res.end('500 handled by the error handler');
});

const server = app.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const calls = [
    ['/hello', {}],
    ['/admin', {}], //                      no token: auth middleware stops it
    ['/admin', { 'x-token': 'abc' }], //    with a token: passes
    ['/boom', {}], //                       throws: error handler
    ['/nothing', {}], //                    no layer answers: 404
  ];
  console.log(`Server listening on ${base}\n`);
  for (const [path, headers] of calls) {
    const res = await fetch(base + path, { headers });
    console.log(`${path}${headers['x-token'] ? ' (with token)' : ''} -> ${res.status} ${await res.text()}\n`);
  }
  //server.close();
});

// PRODUCTS API with plain Node: no Express, no packages.
//
//   yarn products-api                 (port 3200)
//   GET  /products?q=mouse&category=Electronics    search by name and filter by category
//   POST /products  { "name": "...", "price": 100, "category": "..." }    add a product
//
// The data is read from products.json into memory. Additions live in memory only: restart the server to start again.
import http from 'node:http';
import fs from 'node:fs';

const products = JSON.parse(fs.readFileSync(new URL('./products.json', import.meta.url), 'utf8'));

const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname !== '/products') return send(res, 404, { error: { message: 'Not found' } });

  if (req.method === 'GET') {
    const q = (url.searchParams.get('q') || '').toLowerCase();
    const category = url.searchParams.get('category') || '';
    const data = products.filter((p) => p.name.toLowerCase().includes(q) && (!category || p.category === category));
    return send(res, 200, { data });
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk)); // the body arrives in pieces
    req.on('end', () => {
      let product;
      try {
        product = JSON.parse(body);
      } catch {
        return send(res, 400, { error: { message: 'Body is not valid JSON' } });
      }
      const { name, price, category } = product;
      if (!name || !category || typeof price !== 'number' || price < 0) {
        return send(res, 400, { error: { message: 'name, category and a price of 0 or more are required' } });
      }
      const created = { id: Math.max(0, ...products.map((p) => p.id)) + 1, name, price, category };
      products.push(created);
      send(res, 201, { data: created });
    });
    return;
  }

  send(res, 405, { error: { message: 'Method not allowed' } });
});

server.listen(3200, () => console.log('Products API on http://localhost:3200/products'));

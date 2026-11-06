// PRODUCTS API with plain Node: no Express, no packages.
//
// Port: 3200 (the React example's dev server forwards /products-api to it).
// Run it:   yarn products-api:dev      (from the repo root)
//
// Steps (build them one by one):
//   2  create the server and answer on port 3200                      <- done
//   3  read products.json into memory and return it from GET /products
//   4  search (?q=) and filter (?category=)
//   5  404 for other paths, 405 for other methods
//   6  POST /products: read the body, validate, add, answer 201
import http from 'node:http';
import { products } from './products.js';

// This function runs once for EVERY request. req = what the client sent, res = what we send back.
const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:5174");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "content-type");

  const send = (status, body) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };

  // The browser asks "may I?" before a PATCH or a JSON POST (the preflight). Answer yes, with no body.
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === 'GET' && req.url === '/api/products') {
    return send(200, { data: products });
  }

  // EDIT: PATCH /api/products/3  with a body like { "price": 999 }  (only the fields you send are changed)
  const match = req.url.match(/^\/api\/products\/(\d+)$/); // the id is the number at the end of the url
  if (req.method === 'PATCH' && match) {
    const product = products.find((p) => p.id === Number(match[1]));
    if (!product) return send(404, { error: { message: 'Product not found' } });

    let body = '';
    req.on('data', (chunk) => (body += chunk)); // the body arrives in pieces
    req.on('end', () => {
      try {
        Object.assign(product, JSON.parse(body), { id: product.id }); // copy the changes onto the product; the id stays
        send(200, { data: product });
      } catch {
        send(400, { error: { message: 'Body is not valid JSON' } });
      }
    });
    return;
  }

  send(404, { error: { message: 'Not found' } });
});

server.listen(3200, () => console.log('Products API on http://localhost:3200'));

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
  if(req.method == "GET" && req.url == "/api/products") {
    res.writeHead(200, {'content-type': 'application/json'});
    res.end(JSON.stringify({data: products}));
  }
  // res.writeHead(200, { 'content-type': 'application/json' });
  // res.end(JSON.stringify({ ok: true }));
});

server.listen(3200, () => console.log('Products API on http://localhost:3200'));

// PRODUCTS API with Express: the same API as server.mjs, written with Express.
// Compare the two files: Express does the routing, the path params, the body parsing, the JSON answers and CORS for us.
//
// Run it:   yarn products-api:express      (port 3200, the same port as server.mjs: run only one of them)
import express from 'express';
import cors from 'cors';
import { products } from './products.js';

const app = express();
app.use(cors({ origin: 'http://localhost:5174' })); // the CORS headers and the OPTIONS preflight
app.use(express.json()); // reads the request body and turns the JSON into req.body

app.get('/api/products', (req, res) => {
  res.json({ data: products });
});

app.patch('/api/products/:id', function(req, res) {
  const id = Number(req.params.id);
  const product = products.find(product => id === product.id);
  if(product) {
    Object.assign(product, req.body, {id});
    return res.json({data: product});
  }
  if(!product) return res.status(404).json({message: "Product not found"});

});

// EDIT: PATCH /api/products/3  with a body like { "price": 999 }
// app.patch('/api/products/:id', (req, res) => {
//   const product = products.find((p) => p.id === Number(req.params.id));
//   if (!product) return res.status(404).json({ error: { message: 'Product not found' } });

//   Object.assign(product, req.body, { id: product.id }); // copy the changes onto the product; the id stays
//   res.json({ data: product });
// });

app.listen(3200, () => console.log('Products API (Express) on http://localhost:3200'));

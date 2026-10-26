// A tiny Express in about 40 lines: just enough to see how middleware really works.
import http from 'node:http';

export function miniExpress() {
  const layers = []; // every use() or get() call adds one layer here, in the order you wrote them

  // The server calls this once for every request.
  function app(req, res) {
    let i = 0; // which layer we are at, for THIS request

    // next() = "go to the next layer". next(err) = "something went wrong".
    function next(err) {
      const layer = layers[i++];

      // 1. No layers left and nobody answered: 404, or 500 if there was an error.
      if (!layer) {
        res.statusCode = err ? 500 : 404;
        res.end(err ? 'Internal Server Error' : 'Not Found');
        return;
      }

      // 2. This layer is for another URL or method: skip it.
      const matches = (!layer.method || layer.method === req.method) && (!layer.path || layer.path === req.url);
      if (!matches) return next(err);

      // 3. Error handlers declare 4 parameters (err, req, res, next). Normal middleware has fewer.
      const isErrorHandler = layer.fn.length === 4;

      try {
        if (err && isErrorHandler) layer.fn(err, req, res, next); //  error mode: only error handlers run
        else if (!err && !isErrorHandler) layer.fn(req, res, next); // normal mode: only normal middleware runs
        else next(err); //                                             wrong kind for this mode: skip it
      } catch (thrown) {
        next(thrown); // a throw inside a layer is the same as next(thrown)
      }
    }

    next(); // start at the first layer
  }

  app.use = (fn) => layers.push({ fn }); //                       runs for every request
  app.get = (path, fn) => layers.push({ method: 'GET', path, fn }); // runs for GET on exactly this path
  app.listen = (port, callback) => http.createServer(app).listen(port, callback);
  return app;
}

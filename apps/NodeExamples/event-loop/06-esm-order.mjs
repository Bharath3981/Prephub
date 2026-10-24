// In an ES module the module code itself runs inside a promise job, so the promise
// queue drains first and nextTick runs after. (CommonJS is the other way round.)
// Expected: sync, promise, nextTick.
console.log('sync');
process.nextTick(() => console.log('nextTick'));
Promise.resolve().then(() => console.log('promise'));

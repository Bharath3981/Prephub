// Practice: predict the output BEFORE running this file, then compare with the answer
// in README.md. (A, B depend on timing; the rest are fixed.)
setTimeout(() => console.log('A'), 0);
setImmediate(() => console.log('B'));
process.nextTick(() => console.log('C'));
Promise.resolve().then(() => console.log('D'));
(async () => {
  console.log('E');
  await null;
  console.log('F');
})();
console.log('G');

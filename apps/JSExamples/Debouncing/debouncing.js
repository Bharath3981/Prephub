// Debouncing = delay running a function until the caller has stopped calling it
// for `delay` ms. Each new call cancels the pending one.

function debounce(fn, delay) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(args), delay);
  };
}

const output = document.getElementById("output");

function search(query) {
  output.textContent += `Search fired for: "${query}"\n`;
}

const debouncedSearch = debounce(search, 500);

document.getElementById("search").addEventListener("input", (event) => {
  debouncedSearch(event.target.value);
});

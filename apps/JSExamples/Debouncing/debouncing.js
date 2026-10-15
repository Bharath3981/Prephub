function search(event) {
  const ouput = document.getElementById("output");
  ouput.textContent = "Searching for: " + event.target.value;
}

function debounceSearch(fn, delay) {
  let timerInterval;
  return function(...args) {
    clearTimeout(timerInterval);
    timerInterval = setTimeout(() => {
      fn(...args);
    }, delay);
  }
}

const debouncedSearch = debounceSearch(search, 500);
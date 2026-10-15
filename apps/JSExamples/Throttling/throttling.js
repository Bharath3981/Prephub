// Throttling = run a function at most once every `delay` ms. Calls that arrive
// during the cooldown are ignored (debouncing waits for a pause instead).

let rawCalls = 0;
let throttledCalls = 0;

function track(event) {
  throttledCalls++;
  render(event);
}

function render(event) {
  const output = document.getElementById("output");
  output.textContent =
    "Mouse events: " + rawCalls + "\n" +
    "Handler runs: " + throttledCalls + "\n" +
    "Last position: " + event.clientX + ", " + event.clientY;
}

function throttle(fn, delay) {
  let lastCall = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastCall < delay) return;
    lastCall = now;
    fn(...args);
  }
}

const throttledTrack = throttle(track, 1000);

function onMove(event) {
  rawCalls++;
  throttledTrack(event);
}

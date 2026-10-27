// PRINT the numbers 1 to 10 with a one-second delay between them
//
// Call print(n) for n = 1 ... 10, one second after the previous one (the first one after one second).
// Do not use console.log here: print is given to you and shows the number on the page.

export function printNumbers(print) {
  // TODO: write it yourself
  for (var i = 1; i <= 10; i++) {
    (function(value) {
    setTimeout(() => {
      print(value);
    }, 1000);
  })(i);
  }
}

// ---- checks (nothing to change below) ----
const result = document.getElementById("result");
document.getElementById("start").addEventListener("click", () => {
  const seen = [];
  const started = performance.now();
  result.textContent = "Running...";

  printNumbers((n) => {
    seen.push({ n, at: Math.round(performance.now() - started) });
    result.textContent = seen.map((s) => `${s.n} at ${s.at} ms`).join("\n");
  });

  setTimeout(() => {
    const inOrder = seen.length === 10 && seen.every((s, i) => s.n === i + 1);
    const gaps = seen.map((s, i) => s.at - (i ? seen[i - 1].at : 0));
    const spaced = gaps.length === 10 && gaps.every((g) => g >= 900 && g <= 1300);
    result.textContent += `\n\n${inOrder && spaced ? "PASS" : "FAIL"}  in order: ${inOrder}, about one second apart: ${spaced}`;
  }, 11500);
});

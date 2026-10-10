const COUNTRIES = [
  "Argentina", "Australia", "Austria", "Bangladesh", "Belgium", "Brazil", "Canada", "Chile", "China", "Colombia", "Denmark", "Egypt",
  "Finland", "France", "Germany", "Ghana", "Greece", "Hungary", "Iceland", "India", "Indonesia", "Ireland", "Israel", "Italy", "Japan",
  "Kenya", "Malaysia", "Mexico", "Morocco", "Nepal", "Netherlands", "New Zealand", "Nigeria", "Norway", "Pakistan", "Peru", "Philippines",
  "Poland", "Portugal", "Qatar", "Romania", "Singapore", "South Africa", "South Korea", "Spain", "Sri Lanka", "Sweden", "Switzerland",
  "Thailand", "Turkey", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Vietnam", "Zambia",
];

/**
 * A fake search API. The delay is SHORTER for longer queries (900 ms for 0 letters, minus 250 ms per letter, never under 120 ms), so when
 * requests are sent one after another the later ones answer first. That makes the "stale response" bug easy to see.
 * Typing "error" makes the request fail, to show an error state.
 */
export async function searchCountries(query: string, signal: AbortSignal): Promise<string[]> {
  const delay = Math.max(120, 900 - query.length * 250);
  await new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, delay);
    signal.addEventListener("abort", () => { clearTimeout(id); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
  });
  if (query.toLowerCase() === "error") throw new Error("The server returned 500");
  const q = query.toLowerCase();
  const starts = COUNTRIES.filter((c) => c.toLowerCase().startsWith(q));
  const contains = COUNTRIES.filter((c) => !c.toLowerCase().startsWith(q) && c.toLowerCase().includes(q));
  return [...starts, ...contains].slice(0, 8);
}

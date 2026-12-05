// Reads window during render, so it can only run in the browser.
export default function BrowserInfo() {
  const facts = [
    ["Window width", `${window.innerWidth}px`],
    ["Language", navigator.language],
    ["Online", navigator.onLine ? "Yes" : "No"],
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {facts.map(([label, value]) => (
        <div key={label} className="card">
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      ))}
    </div>
  );
}

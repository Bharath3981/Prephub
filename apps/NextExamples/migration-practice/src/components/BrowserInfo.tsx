// Reads window during render, so it can only run in the browser.
export default function BrowserInfo() {
  return (
    <p>
      Window width: {window.innerWidth}px, language: {navigator.language}
    </p>
  );
}

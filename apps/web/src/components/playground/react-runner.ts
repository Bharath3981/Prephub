import { transform } from "sucrase";

/** Messages the preview iframe posts to the page. */
export const PREVIEW_SOURCE = "prephub-playground";

// React is loaded from a CDN inside the sandboxed iframe (an import map turns `import ... from "react"` into a URL).
// Keep this in step with the `react` version in package.json.
const REACT_VERSION = "19.3.0";
const CDN = "https://esm.sh";

/** The import map for the preview: React, plus any other package the code imports (loaded from the CDN). */
function importMap(compiled: string): string {
  const imports: Record<string, string> = {
    react: `${CDN}/react@${REACT_VERSION}?dev`,
    "react/jsx-runtime": `${CDN}/react@${REACT_VERSION}/jsx-runtime?dev`,
    "react-dom": `${CDN}/react-dom@${REACT_VERSION}?dev&external=react`,
    "react-dom/client": `${CDN}/react-dom@${REACT_VERSION}/client?dev&external=react`,
  };
  for (const m of compiled.matchAll(/(?:from|import)\s*["']([^"'./][^"']*)["']/g)) {
    const spec = m[1]!;
    if (spec in imports || spec === "react" || spec.startsWith("react/") || spec.startsWith("react-dom")) continue;
    imports[spec] = `${CDN}/${spec}?external=react,react-dom`;
  }
  return JSON.stringify({ imports });
}

/**
 * Runs inside the iframe before the user's code: sends every console call (and uncaught errors) to the page as
 * structured-clone-safe values. Functions and symbols cannot be cloned, so they become readable text first.
 */
const CONSOLE_SHIM = `(function () {
  var MAX = 500, calls = 0;
  var methods = ["log", "info", "warn", "error", "debug", "dir", "trace", "table", "assert", "clear", "group", "groupEnd"];
  var native = {};
  methods.forEach(function (name) { if (window.console[name]) native[name] = window.console[name].bind(window.console); });
  function plain(v, depth, seen) {
    var t = typeof v;
    if (t === "function") return /^class[\\s{]/.test(Function.prototype.toString.call(v)) ? "[class " + (v.name || "(anonymous)") + "]" : "\\u0192 " + (v.name || "(anonymous)") + "()";
    if (t === "symbol") return v.toString();
    if (t !== "object" || v === null) return v;
    if (seen.has(v)) return seen.get(v);
    if (depth > 8) return "[Object]";
    if (v instanceof Error) return String(v.stack || v.name + ": " + v.message);
    if (v instanceof Date || v instanceof RegExp) return v;
    if (typeof Node !== "undefined" && v instanceof Node) return "<" + String(v.nodeName).toLowerCase() + ">";
    if (v instanceof Map) { var m = new Map(); seen.set(v, m); v.forEach(function (x, k) { m.set(plain(k, depth + 1, seen), plain(x, depth + 1, seen)); }); return m; }
    if (v instanceof Set) { var s = new Set(); seen.set(v, s); v.forEach(function (x) { s.add(plain(x, depth + 1, seen)); }); return s; }
    if (Array.isArray(v)) { var a = []; seen.set(v, a); v.slice(0, 1000).forEach(function (x) { a.push(plain(x, depth + 1, seen)); }); return a; }
    var o = {}; seen.set(v, o);
    Object.keys(v).forEach(function (k) { try { o[k] = plain(v[k], depth + 1, seen); } catch (e) { o[k] = "[Getter threw]"; } });
    return o;
  }
  function post(message) { message.source = "${PREVIEW_SOURCE}"; parent.postMessage(message, "*"); }
  function send(method, args) {
    if (calls >= MAX) return;
    calls++;
    post({ type: "console", method: method, args: args.map(function (a) { return plain(a, 0, new WeakMap()); }) });
    if (calls === MAX) post({ type: "console", method: "warn", args: ["Output stopped after " + MAX + " calls."] });
  }
  methods.forEach(function (name) {
    window.console[name] = function () {
      var args = Array.prototype.slice.call(arguments);
      if (native[name]) native[name].apply(null, args);
      send(name, args);
    };
  });
  window.console.groupCollapsed = window.console.group;
  window.addEventListener("error", function (e) { send("error", ["Uncaught " + (e.error && e.error.stack ? e.error.stack : e.message)]); });
  window.addEventListener("unhandledrejection", function (e) { send("error", ["Uncaught (in promise) " + (e.reason && e.reason.stack ? e.reason.stack : String(e.reason))]); });
  window.__playgroundPost = post;
})();`;

/**
 * Turns the user's JSX/TSX into a full HTML document for a sandboxed iframe. The component must be the default export.
 * Throws if the code does not parse (the message includes the line and column).
 */
export function buildReactDoc(source: string, dark: boolean): string {
  const { code } = transform(source, { transforms: ["typescript", "jsx"], jsxRuntime: "automatic", production: true });
  // "<" is escaped so that a "</script>" inside the user's code cannot end the script tag early.
  const embedded = JSON.stringify(code).replace(/</g, "\\u003c");
  const bg = dark ? "#0f1218" : "#ffffff";
  const fg = dark ? "#e6e9ef" : "#1b1f27";

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  :root { color-scheme: ${dark ? "dark" : "light"}; }
  body { margin: 16px; background: ${bg}; color: ${fg}; font: 15px/1.5 system-ui, sans-serif; }
  button, input, select, textarea { font: inherit; }
  button { padding: 3px 12px; cursor: pointer; }
  input { padding: 4px 8px; }
</style>
<script type="importmap">${importMap(code).replace(/</g, "\\u003c")}</script>
</head>
<body>
<div id="root"></div>
<script>${CONSOLE_SHIM}</script>
<script type="module">
import * as React from "react";
import { createRoot } from "react-dom/client";
const url = URL.createObjectURL(new Blob([${embedded}], { type: "text/javascript" }));
try {
  const mod = await import(url);
  if (typeof mod.default !== "function") throw new Error("Export your component as the default export: export default function App() { ... }");
  createRoot(document.getElementById("root")).render(React.createElement(mod.default));
  window.__playgroundPost({ type: "ready" });
} catch (e) {
  console.error("Uncaught " + (e && e.stack ? e.stack : e));
  window.__playgroundPost({ type: "failed" });
}
</script>
</body>
</html>`;
}

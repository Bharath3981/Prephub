/**
 * Helpers for the "Open in playground" button on code blocks.
 * The code travels in the URL hash (`/playground#code=<base64url>`): a hash is never sent to a server, and the
 * playground app (apps/playground) decodes it on load.
 */

/** Sections whose code blocks get the code editor view: "<category>/<section>". */
const EDITOR_SECTIONS = new Set(["javascript/coding-questions"]);
/** Topics where every section gets it (React questions, lessons, the machine-coding tasks and the DSA problems). */
const EDITOR_CATEGORIES = new Set(["react", "coding-round", "dsa"]);

export const usesCodeEditor = (category: string, section: string): boolean =>
  EDITOR_CATEGORIES.has(category) || EDITOR_SECTIONS.has(`${category}/${section}`);

/** Languages the playground can run (a plain JavaScript worker: no TypeScript, no JSX). */
const RUNNABLE_LANGS = new Set(["js", "javascript"]);

/** Browser, React and module code cannot run in the playground's worker. */
const NEEDS_A_PAGE = /\b(document|window|localStorage|useState|useEffect)\b|^\s*import\s|\brequire\(/m;

export const isRunnable = (lang: string, code: string): boolean => RUNNABLE_LANGS.has(lang) && !NEEDS_A_PAGE.test(code);

/** Statements that start a timer, a task or a promise: printing their return value would only be noise. */
const NO_ECHO = /^(console|setTimeout|setInterval|clearTimeout|clearInterval|queueMicrotask|process|Promise|await)\b/;
const RESULT_COMMENT = /^([A-Za-z_$][\w$.]*\(.*\));?([ \t]*\/\/[ \t]*\S.*)$/;

const balanced = (s: string): boolean => {
  let depth = 0;
  for (const ch of s) {
    if (ch === "(") depth++;
    else if (ch === ")" && --depth < 0) return false;
  }
  return depth === 0;
};

/**
 * Answers write `twoSum([1, 2], 3);   // [0, 1]` to show the result, which prints nothing when run. Wrap such a
 * top-level call in console.log so the playground shows the same value the comment promises.
 */
export function prepareForPlayground(code: string): string {
  let changed = false;
  const out = code.split("\n").map((line) => {
    const m = RESULT_COMMENT.exec(line);
    if (!m || NO_ECHO.test(line) || line.includes("console.") || !balanced(m[1]!)) return line;
    changed = true;
    return `console.log(${m[1]});${m[2]}`;
  });
  return changed ? ["// PrepHub: calls that end with a // result comment are wrapped in console.log so you can see the value.", ...out].join("\n") : code;
}

const toBase64Url = (text: string): string => {
  let bin = "";
  for (const byte of new TextEncoder().encode(text)) bin += String.fromCharCode(byte);
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
};

/** `/playground` is redirected to the playground app (next.config.ts); the hash is kept by the browser. */
export const playgroundHref = (code: string): string => `/playground#code=${toBase64Url(prepareForPlayground(code))}`;

import { basicSetup, EditorView } from "codemirror";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { PRESETS } from "./presets";
import eruda from "eruda";
import { run } from "./runner";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const runBtn = $<HTMLButtonElement>("run");
const stopBtn = $<HTMLButtonElement>("stop");
const debugBtn = $<HTMLButtonElement>("debug");
const resetBtn = $<HTMLButtonElement>("reset");
const clearBtn = $<HTMLButtonElement>("clear");
const presetSel = $<HTMLSelectElement>("preset");
const statusEl = $("status");
const consoleEl = $("console");

const STORE = "prephub-playground:code";
const store = {
  get: () => {
    try {
      return localStorage.getItem(STORE);
    } catch {
      return null;
    }
  },
  set: (v: string) => {
    try {
      localStorage.setItem(STORE, v);
    } catch {
      /* private mode: ignore */
    }
  },
};

// ---- console panel: the Eruda console (a DevTools-style console with expandable objects) ------------------------
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
// Eruda resets the styles of its container (`all: initial`), so give it its own element inside the positioned pane.
const mount = document.createElement("div");
consoleEl.appendChild(mount);
eruda.init({
  container: mount,
  tool: ["console"],
  inline: true,
  useShadowDom: true,
  autoScale: false,
  defaults: { displaySize: 100, transparency: 1, theme: darkQuery.matches ? "Dark" : "Light" },
});
const consoleTool = eruda.get("console");
// Only show what the user's code prints: no page logs, no page errors, and no REPL that would run in this page.
consoleTool.config.set("overrideConsole", false);
consoleTool.config.set("catchGlobalErr", false);
consoleTool.config.set("jsExecution", false);
consoleTool.config.set("displayExtraInfo", false);
const clearConsole = () => consoleTool.clear();
const toConsole = (method: string, args: unknown[]) => {
  const c = consoleTool as unknown as Record<string, ((...a: unknown[]) => void) | undefined>;
  (c[method] ?? c.log)?.(...args);
};

// ---- editor --------------------------------------------------------------------------------------------------
const dark = darkQuery;
const theme = new Compartment();
const themeFor = (isDark: boolean) => (isDark ? oneDark : []);

const params = new URLSearchParams(location.search);
const fromUrl = PRESETS.find((p) => p.id === params.get("preset"));
// A snippet sent from a PrepHub page: `#code=<base64url of the UTF-8 source>`. It is only loaded, never run automatically.
const fromHash = (() => {
  const m = /^#code=([\w-]+)$/.exec(location.hash);
  if (!m) return null;
  try {
    const bin = atob(m[1]!.replaceAll("-", "+").replaceAll("_", "/"));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
})();
const startCode = fromUrl?.code ?? fromHash ?? store.get() ?? PRESETS[0]!.code;

const view = new EditorView({
  parent: $("editor"),
  state: EditorState.create({
    doc: startCode,
    extensions: [
      basicSetup,
      javascript({ jsx: true, typescript: true }),
      theme.of(themeFor(dark.matches)),
      // Highest priority: basicSetup binds Mod-Enter to "insert blank line", which would win otherwise.
      Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (startRun(), true) }])),
      keymap.of([indentWithTab]),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) store.set(u.state.doc.toString());
      }),
    ],
  }),
});
dark.addEventListener("change", (e) => view.dispatch({ effects: theme.reconfigure(themeFor(e.matches)) }));

const setDoc = (code: string) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } });

// ---- presets -------------------------------------------------------------------------------------------------
const groups = new Map<string, HTMLOptGroupElement>();
for (const p of PRESETS) {
  let group = groups.get(p.group);
  if (!group) {
    group = document.createElement("optgroup");
    group.label = p.group;
    groups.set(p.group, group);
    presetSel.appendChild(group);
  }
  group.appendChild(new Option(p.title, p.id));
}
if (fromHash && !fromUrl) presetSel.insertBefore(new Option("Snippet from PrepHub", "snippet"), presetSel.firstChild);
presetSel.value = fromUrl?.id ?? (fromHash ? "snippet" : PRESETS[0]!.id);
presetSel.addEventListener("change", () => {
  const p = PRESETS.find((x) => x.id === presetSel.value);
  if (p) setDoc(p.code);
  clearConsole();
  statusEl.textContent = "";
});
resetBtn.addEventListener("click", () => {
  const p = PRESETS.find((x) => x.id === presetSel.value);
  setDoc(p?.code ?? (presetSel.value === "snippet" && fromHash ? fromHash : PRESETS[0]!.code));
});

// ---- running -------------------------------------------------------------------------------------------------
let stop: (() => void) | null = null;

function startRun(debug = false) {
  if (stop) return;
  clearConsole();
  statusEl.textContent = debug ? "Debugging (no time limit): press Stop to end" : "Running...";
  runBtn.hidden = true;
  debugBtn.hidden = true;
  stopBtn.hidden = false;
  stop = run(view.state.doc.toString(), {
    onConsole: toConsole,
    onDone: ({ ms, timedOut }) => {
      stop = null;
      runBtn.hidden = false;
      debugBtn.hidden = false;
      stopBtn.hidden = true;
      statusEl.textContent = timedOut ? "Stopped (time limit)" : `Finished in ${ms} ms`;
    },
  }, debug);
}

runBtn.addEventListener("click", () => startRun());
debugBtn.addEventListener("click", () => startRun(true));
stopBtn.addEventListener("click", () => stop?.());
clearBtn.addEventListener("click", clearConsole);

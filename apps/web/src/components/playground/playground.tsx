"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { basicSetup, EditorView } from "codemirror";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { vscodeDark, vscodeLight } from "@uiw/codemirror-theme-vscode";
import { indentationMarkers } from "@replit/codemirror-indentation-markers";
import { showMinimap } from "@replit/codemirror-minimap";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PRESETS, type Lang, type Preset } from "./presets";
import { DSA_PRESETS } from "./presets-dsa";
import { REACT_PRESETS } from "./presets-react";
import { buildReactDoc, PREVIEW_SOURCE } from "./react-runner";
import { run } from "./runner";

const ALL_PRESETS: Preset[] = [...PRESETS, ...REACT_PRESETS, ...DSA_PRESETS];
const langOf = (p: Preset): Lang => p.lang ?? "javascript";
const firstOf = (lang: Lang) => ALL_PRESETS.find((p) => langOf(p) === lang)!;

/** The filter row. Next.js and Node cannot run in a browser tab yet, so they are shown but switched off. */
const LANGUAGES: { id: Lang | "nextjs" | "node"; label: string; enabled: boolean }[] = [
  { id: "javascript", label: "JavaScript", enabled: true },
  { id: "react", label: "React", enabled: true },
  { id: "dsa", label: "DSA", enabled: true },
  { id: "nextjs", label: "Next.js", enabled: false },
  { id: "node", label: "Node.js", enabled: false },
];

const STORE = "prephub-playground:code";
const STORE_LANG = "prephub-playground:lang";
const store = {
  get: (key = STORE) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (v: string, key = STORE) => {
    try {
      localStorage.setItem(key, v);
    } catch {
      /* private mode: ignore */
    }
  },
};

/** The site theme lives in <html data-theme="dark">; the editor, console and preview follow it. */
const isDark = () => document.documentElement.dataset.theme === "dark";

const baseTheme = EditorView.theme({
  "&": { height: "100%", fontSize: "14px" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)" },
});

/** A snippet sent from a PrepHub page: `#code=<base64url of the UTF-8 source>`. It is only loaded, never run automatically. */
function snippetFromHash(): string | null {
  const m = /^#code=([\w-]+)$/.exec(location.hash);
  if (!m) return null;
  try {
    const bin = atob(m[1]!.replaceAll("-", "+").replaceAll("_", "/"));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

type ConsoleTool = { config: { set: (k: string, v: unknown) => void }; clear: () => void };
/** Eruda keeps its theme on a private dev-tools object; setting it there switches the console live. */
type ErudaWithTheme = { _devTools?: { config: { set: (k: string, v: string) => void } } };
const applyConsoleTheme = (eruda: unknown) => (eruda as ErudaWithTheme | null)?._devTools?.config.set("theme", isDark() ? "Dark" : "Light");

export function Playground() {
  const editorHost = useRef<HTMLDivElement>(null);
  const consoleHost = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const view = useRef<EditorView | null>(null);
  const consoleTool = useRef<ConsoleTool | null>(null);
  const erudaRef = useRef<unknown>(null);
  const stopRun = useRef<(() => void) | null>(null);
  const snippet = useRef<string | null>(null);
  const startedAt = useRef(0);
  const startRef = useRef<(debug?: boolean) => void>(() => {});

  const [lang, setLang] = useState<Lang>("javascript");
  const [presetId, setPresetId] = useState(firstOf("javascript").id);
  const [hasSnippet, setHasSnippet] = useState(false);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState<{ doc: string; id: number } | null>(null);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });

  const groups = useMemo(() => {
    const map = new Map<string, Preset[]>();
    for (const p of ALL_PRESETS.filter((x) => langOf(x) === lang)) map.set(p.group, [...(map.get(p.group) ?? []), p]);
    return [...map];
  }, [lang]);

  const clearConsole = useCallback(() => consoleTool.current?.clear(), []);
  const toConsole = useCallback((method: string, args: unknown[]) => {
    const c = consoleTool.current as unknown as Record<string, ((...a: unknown[]) => void) | undefined> | null;
    (c?.[method] ?? c?.log)?.(...args);
  }, []);
  const setDoc = (code: string) => {
    const v = view.current;
    if (v) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: code } });
  };

  // ---- editor + console: browser-only, so they are created after the page has mounted --------------------------
  useEffect(() => {
    if (!editorHost.current || !consoleHost.current) return;
    let cancelled = false;
    let erudaInstance: { destroy: () => void } | null = null;

    const params = new URLSearchParams(location.search);
    const fromUrl = ALL_PRESETS.find((p) => p.id === params.get("preset"));
    const fromHash = snippetFromHash();
    snippet.current = fromHash;
    const stored = store.get(STORE_LANG);
    const savedLang: Lang = stored === "react" || stored === "dsa" ? stored : "javascript";
    const startLang: Lang = fromUrl ? langOf(fromUrl) : fromHash ? "javascript" : savedLang;
    setLang(startLang);
    if (fromUrl) setPresetId(fromUrl.id);
    else if (fromHash) {
      setHasSnippet(true);
      setPresetId("snippet");
    } else setPresetId(firstOf(startLang).id);

    const theme = new Compartment();
    const themeFor = (dark: boolean) => (dark ? vscodeDark : vscodeLight);
    const editor = new EditorView({
      parent: editorHost.current,
      state: EditorState.create({
        doc: fromUrl?.code ?? fromHash ?? store.get() ?? firstOf(startLang).code,
        extensions: [
          basicSetup,
          javascript({ jsx: true, typescript: true }),
          baseTheme,
          theme.of(themeFor(isDark())),
          // VS Code touches: vertical indent guides and a minimap on the right (the box shows the visible part on hover).
          EditorView.lineWrapping, // long lines wrap instead of scrolling sideways, so all the code stays visible
          indentationMarkers({ colors: { light: "#d3d3d3", activeLight: "#939393", dark: "#404040", activeDark: "#707070" } }),
          showMinimap.compute(["doc"], () => ({
            create: () => ({ dom: document.createElement("div") }),
            displayText: "blocks",
            showOverlay: "mouse-over",
          })),
          // Highest priority: basicSetup binds Mod-Enter to "insert blank line", which would win otherwise.
          Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (startRef.current(), true) }])),
          keymap.of([indentWithTab]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) store.set(u.state.doc.toString());
            if (u.selectionSet || u.docChanged) {
              const head = u.state.selection.main.head;
              const line = u.state.doc.lineAt(head);
              setCursor({ line: line.number, col: head - line.from + 1 });
            }
          }),
        ],
      }),
    });
    view.current = editor;
    // When the site theme is toggled, the editor and the console follow it.
    const observer = new MutationObserver(() => {
      editor.dispatch({ effects: theme.reconfigure(themeFor(isDark())) });
      applyConsoleTheme(erudaRef.current);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Eruda is a DevTools-style console. It needs `window`, so it is loaded on the client only.
    void import("eruda").then(({ default: eruda }) => {
      if (cancelled || !consoleHost.current) return;
      const mount = document.createElement("div");
      mount.style.cssText = "position:absolute;inset:0";
      consoleHost.current.appendChild(mount);
      // Eruda resets the styles of its container (`all: initial`), so it gets its own element inside the positioned pane.
      eruda.init({
        container: mount,
        tool: ["console"],
        inline: true,
        useShadowDom: true,
        autoScale: false,
        defaults: { displaySize: 100, transparency: 1, theme: isDark() ? "Dark" : "Light" },
      });
      const tool = eruda.get("console") as unknown as ConsoleTool;
      // Only show what the user's code prints: no page logs, no page errors, and no REPL that would run in this page.
      tool.config.set("overrideConsole", false);
      tool.config.set("catchGlobalErr", false);
      tool.config.set("jsExecution", false);
      tool.config.set("displayExtraInfo", false);
      consoleTool.current = tool;
      erudaRef.current = eruda;
      erudaInstance = eruda;
      // Eruda remembers its theme in localStorage and that would win over `defaults`; the site theme is the truth.
      applyConsoleTheme(eruda);
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      stopRun.current?.();
      editor.destroy();
      view.current = null;
      consoleTool.current = null;
      erudaRef.current = null;
      erudaInstance?.destroy();
      if (consoleHost.current) consoleHost.current.replaceChildren();
    };
  }, []);

  // ---- React preview: the sandboxed iframe sends its console calls and "ready" back as messages -----------------
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      const m = e.data as { source?: string; type?: string; method?: string; args?: unknown[] } | null;
      if (m?.source !== PREVIEW_SOURCE) return;
      if (m.type === "console") toConsole(m.method ?? "log", m.args ?? []);
      else if (m.type === "ready") setStatus(`Rendered in ${Math.round(performance.now() - startedAt.current)} ms`);
      else if (m.type === "failed") setStatus("Error");
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [toConsole]);

  // ---- running --------------------------------------------------------------------------------------------------
  const runReact = () => {
    if (!view.current) return;
    clearConsole();
    try {
      const doc = buildReactDoc(view.current.state.doc.toString(), isDark());
      startedAt.current = performance.now();
      setStatus("Running...");
      setPreview((p) => ({ doc, id: (p?.id ?? 0) + 1 })); // a new id remounts the iframe: a fresh page for every run
    } catch (err) {
      toConsole("error", ["Syntax error: " + (err instanceof Error ? err.message : String(err))]);
      setStatus("Error");
    }
  };

  const startRun = (debug = false) => {
    if (lang === "react") return runReact();
    if (stopRun.current || !view.current) return;
    clearConsole();
    setStatus(debug ? "Debugging (no time limit): press Stop to end" : "Running...");
    setRunning(true);
    stopRun.current = run(
      view.current.state.doc.toString(),
      {
        onConsole: toConsole,
        onDone: ({ ms, timedOut }) => {
          stopRun.current = null;
          setRunning(false);
          setStatus(timedOut ? "Stopped (time limit)" : `Finished in ${ms} ms`);
        },
      },
      debug,
    );
  };
  startRef.current = startRun;

  const codeFor = (id: string) => (id === "snippet" ? snippet.current : ALL_PRESETS.find((p) => p.id === id)?.code);

  const choosePreset = (id: string) => {
    setPresetId(id);
    const code = codeFor(id);
    if (code !== undefined && code !== null) setDoc(code);
    clearConsole();
    setStatus("");
    setPreview(null);
  };

  const chooseLang = (next: Lang) => {
    if (next === lang) return;
    stopRun.current?.();
    setLang(next);
    store.set(next, STORE_LANG);
    choosePreset(firstOf(next).id);
  };

  const select = "h-8 rounded-lg border border-border bg-surface px-2 text-sm text-foreground";
  const isReact = lang === "react";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Language">
        {LANGUAGES.map((l) => {
          const active = l.enabled && l.id === lang;
          return (
            <button
              key={l.id}
              type="button"
              disabled={!l.enabled}
              aria-pressed={active}
              title={l.enabled ? undefined : "Needs a server, so it cannot run in the browser yet"}
              onClick={() => l.enabled && chooseLang(l.id as Lang)}
              className={cn(
                "h-8 rounded-lg border px-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                active ? "border-accent bg-accent-soft font-medium text-accent" : "border-border bg-surface text-foreground hover:bg-surface-2",
              )}
            >
              {l.label}
              {!l.enabled && <span className="ml-1 text-xs text-muted">soon</span>}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          Example
          <select className={select} value={presetId} onChange={(e) => choosePreset(e.target.value)} aria-label="Starter program">
            {hasSnippet && lang === "javascript" && <option value="snippet">Snippet from PrepHub</option>}
            {groups.map(([group, items]) => (
              <optgroup key={group} label={group}>
                {items.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <span className="flex-1" />
        <span className="text-sm text-muted" aria-live="polite">
          {status}
        </span>
        <button type="button" className={buttonClass("secondary", "sm")} onClick={() => choosePreset(presetId)}>
          Reset
        </button>
        {running ? (
          <button type="button" className={buttonClass("danger-soft", "sm")} onClick={() => stopRun.current?.()}>
            Stop
          </button>
        ) : (
          <>
            {!isReact && (
              <button
                type="button"
                className={buttonClass("secondary", "sm")}
                onClick={() => startRun(true)}
                title="Runs with no time limit and pauses on the first line when the browser DevTools is open (F12, then Sources, then main.js)"
              >
                Debug
              </button>
            )}
            <button type="button" className={buttonClass("primary", "sm")} onClick={() => startRun()}>
              Run
            </button>
          </>
        )}
      </div>

      <div className="grid h-[75vh] grid-rows-2 overflow-hidden rounded-lg border border-border md:grid-cols-[3fr_2fr] md:grid-rows-1">
        <section aria-label="Code" className="flex min-h-0 min-w-0 flex-col">
          <div className="flex items-center gap-3 border-b border-border bg-surface-2 px-3 py-1.5 text-sm font-medium">
            {isReact ? "App.jsx" : "main.js"} <span className="text-xs font-normal text-muted">Ctrl/Cmd + Enter to run</span>
          </div>
          <div ref={editorHost} className="min-h-0 flex-1 overflow-hidden bg-surface" />
          <div className="flex items-center gap-4 bg-accent px-3 py-0.5 text-xs text-accent-foreground" aria-label="Editor status">
            <span>
              Ln {cursor.line}, Col {cursor.col}
            </span>
            <span className="ml-auto">Spaces: 2</span>
            <span>UTF-8</span>
            <span>{isReact ? "JavaScript React" : "JavaScript"}</span>
          </div>
        </section>

        <div className="flex min-h-0 min-w-0 flex-col border-t border-border md:border-l md:border-t-0">
          {isReact && (
            <section aria-label="Preview" className="flex min-h-0 flex-1 flex-col border-b border-border">
              <div className="border-b border-border bg-surface-2 px-3 py-1.5 text-sm font-medium">
                Preview <span className="text-xs font-normal text-muted">your component, rendered</span>
              </div>
              <div className="min-h-0 flex-1 bg-surface">
                {preview ? (
                  <iframe key={preview.id} ref={frame} title="Preview" sandbox="allow-scripts" srcDoc={preview.doc} className="h-full w-full border-0" />
                ) : (
                  <p className="p-4 text-sm text-muted">Press Run to render the component here.</p>
                )}
              </div>
            </section>
          )}
          <section aria-label="Console" className="flex min-h-0 flex-1 flex-col">
            <div className="flex items-center gap-3 border-b border-border bg-surface-2 px-3 py-1.5 text-sm font-medium">
              Console
              <span className="text-xs font-normal text-muted">
                {isReact ? "console.log from your component" : "to debug: DevTools (F12), Sources, main.js, then press Debug"}
              </span>
              <button type="button" className="ml-auto rounded-md border border-border bg-surface px-2 text-xs font-normal hover:bg-surface-2" onClick={clearConsole}>
                Clear
              </button>
            </div>
            <div ref={consoleHost} className="relative min-h-0 flex-1 bg-surface" role="log" aria-live="polite" />
          </section>
        </div>
      </div>
    </div>
  );
}

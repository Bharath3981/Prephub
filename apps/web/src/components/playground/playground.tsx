"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { basicSetup, EditorView } from "codemirror";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { buttonClass } from "@/components/ui/button";
import { PRESETS } from "./presets";
import { run } from "./runner";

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

/** The site theme lives in <html data-theme="dark">; the editor and the console follow it. */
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

export function Playground() {
  const editorHost = useRef<HTMLDivElement>(null);
  const consoleHost = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const consoleTool = useRef<ConsoleTool | null>(null);
  const stopRun = useRef<(() => void) | null>(null);
  const snippet = useRef<string | null>(null);
  const startRef = useRef<(debug?: boolean) => void>(() => {});

  const [presetId, setPresetId] = useState(PRESETS[0]!.id);
  const [hasSnippet, setHasSnippet] = useState(false);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");

  const groups = useMemo(() => {
    const map = new Map<string, typeof PRESETS>();
    for (const p of PRESETS) map.set(p.group, [...(map.get(p.group) ?? []), p]);
    return [...map];
  }, []);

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
    const fromUrl = PRESETS.find((p) => p.id === params.get("preset"));
    const fromHash = snippetFromHash();
    snippet.current = fromHash;
    if (fromUrl) setPresetId(fromUrl.id);
    else if (fromHash) {
      setHasSnippet(true);
      setPresetId("snippet");
    }

    const theme = new Compartment();
    const themeFor = (dark: boolean) => (dark ? oneDark : []);
    const editor = new EditorView({
      parent: editorHost.current,
      state: EditorState.create({
        doc: fromUrl?.code ?? fromHash ?? store.get() ?? PRESETS[0]!.code,
        extensions: [
          basicSetup,
          javascript({ jsx: true, typescript: true }),
          baseTheme,
          theme.of(themeFor(isDark())),
          // Highest priority: basicSetup binds Mod-Enter to "insert blank line", which would win otherwise.
          Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (startRef.current(), true) }])),
          keymap.of([indentWithTab]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) store.set(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    const observer = new MutationObserver(() => editor.dispatch({ effects: theme.reconfigure(themeFor(isDark())) }));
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
      erudaInstance = eruda;
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      stopRun.current?.();
      editor.destroy();
      view.current = null;
      consoleTool.current = null;
      erudaInstance?.destroy();
      if (consoleHost.current) consoleHost.current.replaceChildren();
    };
  }, []);

  // ---- running --------------------------------------------------------------------------------------------------
  const startRun = (debug = false) => {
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

  const codeFor = (id: string) => (id === "snippet" ? snippet.current : PRESETS.find((p) => p.id === id)?.code);

  const choosePreset = (id: string) => {
    setPresetId(id);
    const code = codeFor(id);
    if (code !== undefined && code !== null) setDoc(code);
    clearConsole();
    setStatus("");
  };

  const select = "h-8 rounded-lg border border-border bg-surface px-2 text-sm text-foreground";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          Example
          <select className={select} value={presetId} onChange={(e) => choosePreset(e.target.value)} aria-label="Starter program">
            {hasSnippet && <option value="snippet">Snippet from PrepHub</option>}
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
            <button
              type="button"
              className={buttonClass("secondary", "sm")}
              onClick={() => startRun(true)}
              title="Runs with no time limit and pauses on the first line when the browser DevTools is open (F12, then Sources, then main.js)"
            >
              Debug
            </button>
            <button type="button" className={buttonClass("primary", "sm")} onClick={() => startRun()}>
              Run
            </button>
          </>
        )}
      </div>

      <div className="grid h-[75vh] grid-rows-2 overflow-hidden rounded-lg border border-border md:grid-cols-2 md:grid-rows-1">
        <section aria-label="Code" className="flex min-h-0 min-w-0 flex-col">
          <div className="flex items-center gap-3 border-b border-border bg-surface-2 px-3 py-1.5 text-sm font-medium">
            main.js <span className="text-xs font-normal text-muted">Ctrl/Cmd + Enter to run</span>
          </div>
          <div ref={editorHost} className="min-h-0 flex-1 overflow-hidden bg-surface" />
        </section>
        <section aria-label="Console" className="flex min-h-0 min-w-0 flex-col border-t border-border md:border-l md:border-t-0">
          <div className="flex items-center gap-3 border-b border-border bg-surface-2 px-3 py-1.5 text-sm font-medium">
            Console
            <span className="text-xs font-normal text-muted">to debug: DevTools (F12), Sources, main.js, then press Debug</span>
            <button type="button" className="ml-auto rounded-md border border-border bg-surface px-2 text-xs font-normal hover:bg-surface-2" onClick={clearConsole}>
              Clear
            </button>
          </div>
          <div ref={consoleHost} className="relative min-h-0 flex-1 bg-surface" role="log" aria-live="polite" />
        </section>
      </div>
    </div>
  );
}

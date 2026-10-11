"use client";

import { useEffect, useRef, useState } from "react";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView, lineNumbers } from "@codemirror/view";
import { defaultHighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { cn } from "@/lib/utils";

/** The site theme lives in <html data-theme="dark">; the editor follows it. */
const isDark = () => document.documentElement.dataset.theme === "dark";

const baseTheme = EditorView.theme({
  "&": { backgroundColor: "transparent", fontSize: "14px" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)", lineHeight: "1.6" },
  ".cm-gutters": { backgroundColor: "transparent", border: "none" },
  ".cm-content": { padding: "12px 0" },
});

/**
 * Code shown in a read-only CodeMirror editor (syntax colours, line numbers, selectable and copyable, not editable).
 * The server renders a plain <pre> so the code is there before JavaScript loads; once the editor mounts it replaces it.
 */
export function CodeView({ code, className }: { code: string; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!host.current) return;
    const theme = new Compartment();
    const themeFor = (dark: boolean) => (dark ? oneDark : syntaxHighlighting(defaultHighlightStyle, { fallback: true }));

    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: code,
        extensions: [
          lineNumbers(),
          javascript({ jsx: true, typescript: true }),
          baseTheme,
          theme.of(themeFor(isDark())),
          EditorState.readOnly.of(true),
          EditorView.editable.of(false),
        ],
      }),
    });
    setReady(true);

    const observer = new MutationObserver(() => view.dispatch({ effects: theme.reconfigure(themeFor(isDark())) }));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      observer.disconnect();
      view.destroy();
      setReady(false);
    };
  }, [code]);

  return (
    <div className={cn("overflow-x-auto rounded-lg border border-border bg-surface-2", className)}>
      {!ready && (
        <pre className="p-4 text-sm leading-relaxed">
          <code>{code}</code>
        </pre>
      )}
      <div ref={host} hidden={!ready} />
    </div>
  );
}

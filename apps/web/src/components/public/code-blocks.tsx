"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { buttonClass } from "@/components/ui/button";
import { CodeView } from "@/components/ui/code-view";
import { isRunnable, playgroundHref } from "@/lib/playground-link";

interface Block {
  host: HTMLElement;
  pre: HTMLElement;
  code: string;
  lang: string;
}

/** Languages shown in the code editor view; anything else (html, text, output) stays as the plain block. */
const EDITOR_LANGS = new Set(["js", "javascript"]);

function CodeCard({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: ignore */
    }
  };
  return (
    <div className="my-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">JavaScript</span>
        <div className="flex gap-2">
          <button type="button" onClick={copy} className={buttonClass("secondary", "sm")}>
            {copied ? "Copied" : "Copy"}
          </button>
          {isRunnable(lang, code) && (
            <a href={playgroundHref(code)} target="_blank" rel="noopener" className={buttonClass("primary", "sm", "text-accent-foreground! no-underline!")}>
              Open in playground ↗
            </a>
          )}
        </div>
      </div>
      <CodeView code={code} />
    </div>
  );
}

/**
 * Upgrades the code blocks of an already rendered entry body: each JavaScript block gets a read-only code editor
 * (syntax colours, line numbers) with Copy and "Open in playground". The server HTML stays as it was, so the code
 * is readable before JavaScript loads, and the plain block is restored if this component unmounts.
 */
export function CodeBlocks({ targetId }: { targetId: string }) {
  const [blocks, setBlocks] = useState<Block[]>([]);

  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const found: Block[] = [];
    root.querySelectorAll<HTMLElement>("pre").forEach((pre) => {
      const codeEl = pre.querySelector("code");
      const lang = /language-(\w+)/.exec(codeEl?.className ?? "")?.[1] ?? "";
      if (!codeEl || !EDITOR_LANGS.has(lang)) return;
      const host = document.createElement("div");
      pre.before(host);
      pre.style.display = "none";
      found.push({ host, pre, code: (codeEl.textContent ?? "").replace(/\n$/, ""), lang });
    });
    setBlocks(found);
    return () => {
      for (const b of found) {
        b.host.remove();
        b.pre.style.display = "";
      }
      setBlocks([]);
    };
  }, [targetId]);

  return <>{blocks.map((b, i) => createPortal(<CodeCard code={b.code} lang={b.lang} />, b.host, String(i)))}</>;
}

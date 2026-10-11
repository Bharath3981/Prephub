import { buttonClass } from "@/components/ui/button";
import { CodeView } from "@/components/ui/code-view";
import type { PlaygroundExample } from "@/lib/js-examples";

/**
 * One example: what it shows, the code, what it prints, and a button that opens it in the playground app.
 * `/playground` is redirected to the playground (next.config.ts), with `?preset=<id>` forwarded; the playground picks
 * the starter program with that id.
 */
export function PlaygroundExampleCard({ example, index }: { example: PlaygroundExample; index: number }) {
  const href = `/playground?preset=${encodeURIComponent(example.id)}`;
  return (
    <article id={example.id} className="scroll-mt-24 rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            <span className="mr-2 text-muted">{index + 1}.</span>
            {example.title}
          </h2>
          <p className="mt-1 max-w-2xl text-muted">{example.summary}</p>
        </div>
        <a href={href} target="_blank" rel="noopener" className={buttonClass("primary", "md", "shrink-0")}>
          Open in playground ↗
        </a>
      </div>

      <h3 className="mt-4 text-sm font-medium text-muted">Code</h3>
      <CodeView code={example.code} className="mt-1" />

      <h3 className="mt-4 text-sm font-medium text-muted">Prints</h3>
      <pre className="mt-1 overflow-x-auto rounded-lg border border-border bg-surface-2 p-4 text-sm leading-relaxed">
        <code>{example.output}</code>
      </pre>
    </article>
  );
}

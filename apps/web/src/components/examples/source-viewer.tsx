import { CodeView } from "@/components/ui/code-view";
import { getExampleSource } from "@/lib/example-source";

/** "Source code": the real files of a demo, each in a collapsible code editor view (colours, line numbers, selectable). */
export async function SourceViewer({ files }: { files: string[] }) {
  const sources = await Promise.all(files.map(async (file) => ({ file, code: await getExampleSource(file) })));
  return (
    <section aria-labelledby="source-heading" className="mt-10">
      <h2 id="source-heading" className="text-xl font-semibold">
        Source code
      </h2>
      <p className="mt-1 text-sm text-muted">This is the real code of this demo, read from the project when the site was built.</p>
      <div className="mt-4 space-y-3">
        {sources.map(({ file, code }, i) => (
          <details key={file} open={i === 0} className="rounded-xl border border-border bg-surface">
            <summary className="cursor-pointer px-4 py-2.5 font-mono text-sm">{file.replace(/^app\/\(public\)\/examples\//, "")}</summary>
            <CodeView code={code.replace(/\n$/, "")} className="rounded-none border-0 border-t" />
          </details>
        ))}
      </div>
    </section>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

/**
 * Shows the Markdown as readers will see it. The HTML comes from the API's preview endpoint, which
 * uses the very same sanitizer as the public site, so there is nothing to keep in sync.
 */
export function MarkdownPreview({ markdown }: { markdown: string }) {
  const debounced = useDebouncedValue(markdown, 400); // do not call the API for every keystroke
  const { data, isFetching, error } = useQuery({
    queryKey: ["markdown-preview", debounced],
    queryFn: async () => (await apiFetch<{ html: string }>("/api/v1/management/markdown/preview", { method: "POST", json: { markdown: debounced } })).data.html,
    enabled: debounced.trim().length > 0,
    placeholderData: (previous) => previous, // keep showing the last preview while the new one loads
  });

  if (!debounced.trim()) return <p className="text-sm text-muted">Nothing to preview yet.</p>;
  if (error) return <p className="text-sm text-danger">The preview could not be loaded.</p>;
  return (
    <div className="relative">
      {isFetching && <Spinner className="absolute right-0 top-0 h-4 w-4" />}
      {/* sanitized by the API (allowlist of tags, attributes and URL schemes) */}
      <div className="prose-content" dangerouslySetInnerHTML={{ __html: data ?? "" }} />
    </div>
  );
}

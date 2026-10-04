/** A plain GET form: works without JavaScript and needs no client code. */
export function SearchForm({ defaultValue = "", large = false }: { defaultValue?: string; large?: boolean }) {
  return (
    <form action="/search" role="search" className="w-full">
      <label htmlFor={large ? "search-large" : "search-small"} className="sr-only">
        Search
      </label>
      <input
        id={large ? "search-large" : "search-small"}
        name="q"
        type="search"
        minLength={2}
        maxLength={100}
        defaultValue={defaultValue}
        placeholder="Search questions, concepts, examples…"
        className={`w-full rounded-lg border border-border bg-surface px-4 text-foreground placeholder:text-muted ${
          large ? "h-12 text-base" : "h-9 text-sm"
        }`}
      />
    </form>
  );
}

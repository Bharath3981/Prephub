import { useEffect, useState } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const section = "space-y-3 rounded-lg border border-slate-200 p-4";

const POSTS = "https://jsonplaceholder.typicode.com/posts?_limit=5"; // a free fake API
const BROKEN = "https://jsonplaceholder.typicode.com/posts/999999"; // no such post: answers 404

interface Post {
  id: number;
  title: string;
}

// ---------------------------------------------------------------------------------------------
// THE HOOK. Every component that loads data needs the same three pieces of state:
//   data     the result
//   loading  is the request running?
//   error    did it fail?
// plus the same effect. A custom hook puts all of it in one place: a function that starts with "use" and calls other hooks.
// ---------------------------------------------------------------------------------------------
function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`The server answered ${response.status}`); // fetch does NOT fail on a 404 by itself
        return response.json() as Promise<T>;
      })
      .then(setData)
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError(err.message); // a cancelled request is not an error
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    // When `url` changes (or the component goes away) the old request is cancelled, so a slow old answer can never overwrite a newer one.
    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}

// ---------------------------------------------------------------------------------------------
// 1. WITHOUT the hook: the component does everything itself. Fine once, but the same 20 lines are copied into every component.
// ---------------------------------------------------------------------------------------------
function WithoutHook({ url }: { url: string }) {
  const [data, setData] = useState<Post[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`The server answered ${response.status}`);
        return response.json() as Promise<Post[]>;
      })
      .then(setData)
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [url]);

  return (
    <section className={section}>
      <h2 className="font-semibold">1. Without the hook</h2>
      <Result data={data} loading={loading} error={error} />
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
// 2. WITH the hook: one line replaces the three states and the effect.
// ---------------------------------------------------------------------------------------------
function WithHook({ url }: { url: string }) {
  const { data, loading, error } = useFetch<Post[]>(url);

  return (
    <section className={section}>
      <h2 className="font-semibold">2. With useFetch</h2>
      <Result data={data} loading={loading} error={error} />
    </section>
  );
}

// The same display for both, so the only difference you see is the code above.
function Result({ data, loading, error }: { data: Post[] | null; loading: boolean; error: string | null }) {
  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;
  if (error) return <p className="text-sm text-red-700">Error: {error}</p>;
  return (
    <>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        {data?.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
      {/* "Return only the first item": the hook gives the whole list, the component takes what it needs. */}
      <p className="text-xs text-slate-500">First title only: {data?.[0]?.title ?? "(none)"}</p>
    </>
  );
}

export function UseFetch() {
  const [url, setUrl] = useState(POSTS);

  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        Both cards load the same list. The first writes the three states and the effect inside the component; the second calls <code>useFetch(url)</code>.
        Switch the address to see the error state (a 404) and to see that changing the URL cancels the old request.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => setUrl(POSTS)}>
          Load the posts
        </button>
        <button className={btn} onClick={() => setUrl(BROKEN)}>
          Load a broken address (404)
        </button>
      </div>
      <p className="text-xs text-slate-500">Address: {url}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <WithoutHook url={url} />
        <WithHook url={url} />
      </div>
    </div>
  );
}

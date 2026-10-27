import { useEffect, useState } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const section = "space-y-3 rounded-lg border border-slate-200 p-4";

// ---------------------------------------------------------------------------------------------
// A race condition: two requests are sent one after the other, but the OLD one answers LAST and overwrites the new one.
//
//   click post 1  --------------------------------------> answer after ~2 s (slow on purpose)
//   click post 2  -------> answer after ~0.5 s
//
// The data is from the free fake API JSONPlaceholder. It is always quick, so post 1 is made slow by hand (see getPost).
// ---------------------------------------------------------------------------------------------
type Post = { id: number; title: string };

// A pause that stops when the AbortSignal is aborted (fetch stops the same way).
function sleep(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

async function getPost(id: number, signal?: AbortSignal): Promise<Post> {
  const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, { signal });
  const post: Post = await response.json();
  await sleep(id === 1 ? 2000 : 100, signal); // post 1 is slow
  return post;
}

// What a version shows, and whether it is right: it must show the post that was clicked LAST.
function Result({ clicked, post }: { clicked: number | null; post: Post | null }) {
  if (clicked === null) return <p className="text-sm text-slate-500">Click a button.</p>;
  if (!post) return <p className="text-sm text-slate-500">Loading...</p>;
  const correct = post.id === clicked;
  return (
    <>
      <p className="text-sm">
        Post {post.id}: {post.title}
      </p>
      <p className={`text-sm font-medium ${correct ? "text-emerald-700" : "text-red-700"}`}>{correct ? "Correct" : `WRONG: post ${clicked} was clicked last`}</p>
    </>
  );
}

// 1. BROKEN: every id sends a request, and whichever answer arrives last is shown.
function Broken({ id }: { id: number | null }) {
  const [post, setPost] = useState<Post | null>(null);

  useEffect(() => {
    if (id === null) return;
    getPost(id).then(setPost); // the old answer can arrive after the new one and replace it
  }, [id]);

  return (
    <section className={section}>
      <h2 className="font-semibold">1. Broken</h2>
      <Result clicked={id} post={post} />
    </section>
  );
}

// 2. FIXED: the cleanup cancels the old request when the id changes, so its answer never arrives.
function Fixed({ id }: { id: number | null }) {
  const [post, setPost] = useState<Post | null>(null);

  useEffect(() => {
    if (id === null) return;
    const controller = new AbortController();
    getPost(id, controller.signal)
      .then(setPost)
      .catch((error: Error) => {
        if (error.name !== "AbortError") throw error; // being cancelled is not an error
      });
    return () => controller.abort(); // runs before the effect runs again for a new id
  }, [id]);

  return (
    <section className={section}>
      <h2 className="font-semibold">2. Fixed with AbortController</h2>
      <Result clicked={id} post={post} />
    </section>
  );
}

export function RaceConditions() {
  const [id, setId] = useState<number | null>(null);

  const clickOneThenTwo = () => {
    setId(1);
    setTimeout(() => setId(2), 50);
  };

  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        Press "Click post 1, then post 2". Post 1 is slow, so its answer arrives after post 2's. The broken version ends up showing post 1; the fixed one shows post 2.
        Another way to fix it: set a flag in the cleanup (<code>let ignore = false</code> ... <code>ignore = true</code>) and skip <code>setPost</code> when it is true.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={clickOneThenTwo}>
          Click post 1, then post 2
        </button>
        <button className={btn} onClick={() => setId(null)}>
          Reset
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Broken key={id === null ? "reset" : "run"} id={id} />
        <Fixed key={id === null ? "reset" : "run"} id={id} />
      </div>
    </div>
  );
}

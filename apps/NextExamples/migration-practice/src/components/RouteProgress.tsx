import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Spinner } from "./ui";

// Uses router.events, which does NOT exist in the App Router (there you will use loading.tsx and <Suspense>).
// While the next page's data is loading, the OLD page stays on screen, so we show a bar and a badge.
export function RouteProgress() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // shallow changes (typing in search) load no page data, so show nothing for them
    const start = (_url: string, { shallow }: { shallow: boolean }) => {
      if (!shallow) setLoading(true);
    };
    const done = (url: string) => {
      setLoading(false);
      console.log("page view:", url);
    };
    const failed = () => setLoading(false);

    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", done);
    router.events.on("routeChangeError", failed);
    return () => {
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", done);
      router.events.off("routeChangeError", failed);
    };
  }, [router.events]);

  if (!loading) return null;
  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400" />
      <div className="fixed right-4 bottom-4 z-50 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-lg">
        <Spinner label="Loading page..." />
      </div>
    </>
  );
}

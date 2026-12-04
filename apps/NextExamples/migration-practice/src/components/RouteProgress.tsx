import { useRouter } from "next/router";
import { useEffect, useState } from "react";

// Uses router.events, which does NOT exist in the App Router.
export function RouteProgress() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const start = () => setLoading(true);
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

  return loading ? <div className="progress">Loading...</div> : null;
}

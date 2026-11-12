import type { GetStaticProps } from "next";
import { useState } from "react";
import { callApi } from "@/lib/api";

// src/pages/footer-management.tsx  ->  /footer-management
// The footer needs slow data (800 ms). The page is built ahead of time (getStaticProps) and stored (revalidate: 3600),
// so a visitor gets the stored HTML at once and does not wait for the slow data. The first build, and each rebuild, pays the 800 ms.
export const getStaticProps: GetStaticProps<{ loadedAt: string }> = async () => {
  await new Promise((resolve) => setTimeout(resolve, 800)); // a fake slow data source
  return { props: { loadedAt: new Date().toLocaleTimeString() }, revalidate: 3600 };
};

export default function FooterManagement({ loadedAt }: { loadedAt: string }) {
  const [pending, setPending] = useState(false);

  // Clears the stored page: the next request builds it again (it takes about 800 ms), then it is stored again.
  const clearCache = async () => {
    setPending(true);
    await callApi("POST", "/api/revalidate-footer");
    window.location.reload();
  };

  return (
    <div style={{ padding: 16 }}>
      <header style={{ borderBottom: "1px solid #999", paddingBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Footer management</h2>
      </header>
      <main style={{ paddingTop: 12 }}>
        <p>Main content. Reload the page: the footer time stays the same until the stored page is rebuilt.</p>
      </main>
      <footer style={{ borderTop: "1px solid #999", padding: 12, marginTop: 24 }}>
        Footer data loaded at {loadedAt} (took 800 ms)
        <div>
          <button onClick={clearCache} disabled={pending}>
            {pending ? "Clearing..." : "Clear footer cache"}
          </button>
        </div>
      </footer>
    </div>
  );
}

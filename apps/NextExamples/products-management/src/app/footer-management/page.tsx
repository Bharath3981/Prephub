import { SiteFooter } from "@/components/SiteFooter";
import { Suspense } from "react";

// One page, three parts: header, main content, footer.
// The footer needs slow data (300 ms) and is NOT inside <Suspense>, so the server waits for it
// and sends NOTHING until it is ready: the header and the main content are blocked too.
// Open DevTools > Network > this page's request: "Waiting for server response" (TTFB) is about 300 ms.
// instant = false lets this page block on the server (Cache Components would otherwise complain).
export const instant = false;

export default function FooterManagementPage() {
  return (
    <div style={{ padding: 16 }}>
      <header style={{ borderBottom: "1px solid #999", paddingBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Footer management</h2>
      </header>
      <main style={{ paddingTop: 12 }}>
        <p>Main content (fast to build). It still waits for the footer below.</p>
      </main>
      <Suspense fallback={"<div>Loading</div>"}>
        <SiteFooter />
      </Suspense>
      {/* <SiteFooter /> */}
    </div>
  );
}

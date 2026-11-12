import { Suspense } from "react";
import { SiteFooter } from "@/components/SiteFooter";

// FIX: the footer is inside <Suspense>. The header and main content are sent at once (low TTFB),
// a placeholder is shown, and the footer is streamed in when its data is ready.
export default function StreamingPage() {
  return (
    <div style={{ padding: 16 }}>
      <header style={{ borderBottom: "1px solid #999", paddingBottom: 12 }}>Header (fast)</header>
      <main style={{ paddingTop: 12 }}>
        <h1>Streaming footer</h1>
        <p>Main content (fast). The footer below streams in later.</p>
      </main>
      <Suspense fallback={<footer style={{ padding: 12, marginTop: 24 }}>Loading footer...</footer>}>
        <SiteFooter />
      </Suspense>
    </div>
  );
}

import dynamic from "next/dynamic";

// ssr: false: never rendered on the server.
const BrowserInfo = dynamic(() => import("@/components/BrowserInfo"), {
  ssr: false,
  loading: () => <p>Loading browser info...</p>,
});

export default function BrowserPage() {
  return (
    <>
      <h1>Browser only (dynamic import)</h1>
      <BrowserInfo />
    </>
  );
}

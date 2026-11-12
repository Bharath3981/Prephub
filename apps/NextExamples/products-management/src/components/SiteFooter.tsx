import { connection } from "next/server";

// A footer that needs data from a slow source (here: 300 ms, pretending to be a slow API).
// connection() says "do this per request", so it is not part of a prebuilt page.
export async function SiteFooter() {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, 300));
  return (
    <footer style={{ borderTop: "1px solid #999", padding: 12, marginTop: 24 }}>
      Footer data loaded at {new Date().toLocaleTimeString()} (took 300 ms)
    </footer>
  );
}

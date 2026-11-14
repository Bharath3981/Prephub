import { cacheLife, cacheTag } from "next/cache";
import { ResetCacheFooter } from "./ResetCacheFooter";

// A footer that needs data from a slow source (here: 300 ms, pretending to be a slow API).
// connection() says "do this per request", so it is not part of a prebuilt page.
export async function SiteFooter() {
  // "use cache";
  // cacheTag("footer");
  // cacheLife({
  //   stale: 3600,
  //   revalidate: 3600,
  //   expire: 6000,
  // });
  //await connection();
  await new Promise((resolve) => setTimeout(resolve, 800));
  return (
    <footer style={{ borderTop: "1px solid #999", padding: 12, marginTop: 24 }}>
      Footer data loaded at {new Date().toLocaleTimeString()} (took 300 ms)
      <div>
        <ResetCacheFooter></ResetCacheFooter>
      </div>
    </footer>
  );
}

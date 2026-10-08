import "server-only";
import { cacheLife } from "next/cache";
import { readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(process.cwd(), "src");

/**
 * The real source of an example file, for the "Source code" panel. Cached for good ("use cache"), so it is read once
 * while the site is built and the page stays static. Only files listed in lib/examples.ts are ever passed in, and the
 * path is checked to stay inside src/ anyway.
 */
export async function getExampleSource(file: string): Promise<string> {
  "use cache";
  cacheLife("max");
  const full = path.resolve(ROOT, file);
  if (!full.startsWith(ROOT + path.sep) || !/\.(tsx?|css)$/.test(full)) throw new Error(`Not an example source file: ${file}`);
  return readFile(full, "utf8");
}

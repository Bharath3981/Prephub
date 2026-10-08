import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

/** Shown when an entry address matches no published entry. */
export default function EntryNotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-sm font-medium text-accent">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">This entry does not exist</h1>
      <p className="mt-3 text-muted">
        It may have been unpublished, moved to another section, or renamed. Try the search or browse
        the topics instead.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/search" className={buttonClass("primary", "md")}>
          Search
        </Link>
        <Link href="/" className={buttonClass("secondary", "md")}>
          Home
        </Link>
      </div>
    </div>
  );
}

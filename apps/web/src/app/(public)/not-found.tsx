import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-sm font-medium text-accent">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">We could not find that page</h1>
      <p className="mt-3 text-muted">It may be unpublished, renamed, or never have existed.</p>
      <Link href="/" className={buttonClass("primary", "md", "mt-8")}>
        Back to the home page
      </Link>
    </div>
  );
}

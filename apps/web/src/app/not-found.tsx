import Link from "next/link";

/** For URLs that match no route at all (outside the public layout). */
export default function RootNotFound() {
  return (
    <div className="mx-auto max-w-md py-24 text-center">
      <p className="text-sm font-medium text-accent">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Page not found</h1>
      <Link href="/" className="mt-6 inline-block text-accent hover:underline">
        Back to the home page
      </Link>
    </div>
  );
}

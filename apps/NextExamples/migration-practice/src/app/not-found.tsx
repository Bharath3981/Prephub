import Link from "next/link";

// was: pages/404.tsx. Also shown when a page calls notFound().
export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-6xl font-extrabold text-indigo-600">404</p>
      <h1 className="mt-2 text-xl font-semibold">We could not find that page</h1>
      <Link href="/" className="btn mt-6">Go home</Link>
    </div>
  );
}

import Link from "next/link";

export default function NotFoundPage() {
  return (
    <>
      <h1>404: page not found</h1>
      <Link href="/">Go home</Link>
    </>
  );
}

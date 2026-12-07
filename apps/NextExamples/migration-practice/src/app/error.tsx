"use client"; // error boundaries must be Client Components

// was: pages/500.tsx. Catches errors thrown while rendering any page below the root layout.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <p className="text-6xl font-extrabold text-red-600">500</p>
      <h1 className="mt-2 text-xl font-semibold">Something went wrong on our side</h1>
      <button className="btn mt-6" onClick={reset}>Try again</button>
    </div>
  );
}

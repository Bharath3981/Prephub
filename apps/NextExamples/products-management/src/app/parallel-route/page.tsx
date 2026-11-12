// The `children` slot for /parallel-route.
export default function ParallelPage() {
  return (
    <>
      <b>children slot</b> (page.tsx): instant, no data.
      <p style={{ marginBottom: 0 }}>
        Below, the team box (about 0.5 s) and the analytics box (about 1.5 s) load at the same time, each with its own loading state.
      </p>
    </>
  );
}

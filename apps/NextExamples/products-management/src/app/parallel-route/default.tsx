// What the `children` slot shows when Next cannot tell which page it should show (a full reload on /parallel-route/settings,
// where there is no page.tsx for children). Without this file that reload is a 404.
export default function ParallelDefault() {
  return (
    <>
      <b>children slot</b> (default.tsx): the fallback for a reload on a URL that this slot has no page for.
    </>
  );
}

/**
 * Unlike a layout, a template gets a fresh instance on every navigation between entries,
 * so state and effects inside it reset each time the entry changes.
 */
export default function EntryTemplate({ children }: { children: React.ReactNode }) {
  return <>test
  <div>{children}</div></>;
}

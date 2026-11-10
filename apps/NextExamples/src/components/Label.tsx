// A small coloured tag: blue = this code ran on the server, green = this code runs in the browser.
// It has no state and no event handlers, so it can be used from both kinds of components.
export function Label({ kind }: { kind: "server" | "client" }) {
  return kind === "server" ? <span className="tag tag-server">Server Component</span> : <span className="tag tag-client">Client Component</span>;
}

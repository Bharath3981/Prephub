import { Panel } from "./panel";

export default function Page() {
  return <Panel title="Main area (children slot)" file="page.tsx" kind="page">The implicit slot: it is the normal page of this route.</Panel>;
}

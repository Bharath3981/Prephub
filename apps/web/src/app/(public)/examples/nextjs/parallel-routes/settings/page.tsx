import { Panel } from "../panel";

export default function Page() {
  return <Panel title="Main area (children slot)" file="settings/page.tsx" kind="page">Matches /settings, so the main area has its own page here.</Panel>;
}

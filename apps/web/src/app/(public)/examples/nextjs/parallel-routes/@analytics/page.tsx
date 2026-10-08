import { Panel, Slow } from "../panel";

export default function Page() {
  return (
    <Slow ms={2500} label="analytics">
      <Panel title="@analytics slot" file="@analytics/page.tsx" kind="page">Loads slowly (2.5 s) without blocking the other areas.</Panel>
    </Slow>
  );
}

import { Panel, Slow } from "../panel";

export default function Page() {
  return (
    <Slow ms={500} label="team">
      <Panel title="@team slot" file="@team/page.tsx" kind="page">Loads fast (0.5 s).</Panel>
    </Slow>
  );
}

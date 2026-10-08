import { Panel, Slow } from "../../panel";

export default function Page() {
  return (
    <Slow ms={500} label="team settings">
      <Panel title="@team slot" file="@team/settings/page.tsx" kind="page">This slot has a page for /settings.</Panel>
    </Slow>
  );
}

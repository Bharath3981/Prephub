import { Panel } from "../panel";

/** Used when this slot has no page for the URL and Next.js cannot recover what it showed before (a refresh). */
export default function Default() {
  return <Panel title="@team slot" file="@team/default.tsx" kind="default">No page matched this URL.</Panel>;
}

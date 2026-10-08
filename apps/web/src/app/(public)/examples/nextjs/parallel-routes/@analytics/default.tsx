import { Panel } from "../panel";

/** @analytics has NO settings/ folder, so after a refresh on /settings this file is what the slot shows. */
export default function Default() {
  return <Panel title="@analytics slot" file="@analytics/default.tsx" kind="default">This slot has no page for /settings.</Panel>;
}

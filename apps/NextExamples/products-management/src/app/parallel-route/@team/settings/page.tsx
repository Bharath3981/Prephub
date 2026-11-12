// Only the @team slot has a /settings page. @analytics does not.
// Click "Team settings": team changes and analytics keeps what it showed (soft navigation).
// Reload on /parallel-route/settings: analytics has no page for this URL, so it shows its default.tsx.
export default function TeamSettings() {
  return (
    <>
      <b>@team slot</b> (settings/page.tsx)
      <p style={{ marginBottom: 0 }}>Team settings page.</p>
    </>
  );
}

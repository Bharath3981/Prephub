import dynamic from "next/dynamic";
import { PageHeader, SkeletonCards } from "@/components/ui";

// ssr: false: never rendered on the server. The skeleton shows until the component's code has loaded.
// The extra 800 ms is only there so you can see it.
const BrowserInfo = dynamic(
  () => new Promise((resolve) => setTimeout(resolve, 800)).then(() => import("@/components/BrowserInfo")),
  { ssr: false, loading: () => <SkeletonCards /> },
);

export default function BrowserPage() {
  return (
    <>
      <PageHeader title="Your device" badge="Browser only">Loaded with a dynamic import.</PageHeader>
      <BrowserInfo />
    </>
  );
}

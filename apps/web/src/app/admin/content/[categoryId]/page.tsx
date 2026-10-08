import type { Metadata } from "next";
import { SectionsPage } from "@/components/admin/content/sections-page";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "Sections" };

async function CategorySectionsRouteContent({ params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;
  return <SectionsPage categoryId={categoryId} />;
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function CategorySectionsRoute(props: ComponentProps<typeof CategorySectionsRouteContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <CategorySectionsRouteContent {...props} />
    </Suspense>
  );
}

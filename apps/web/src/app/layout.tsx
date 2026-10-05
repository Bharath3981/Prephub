import type { Metadata } from "next";
import type { ReactNode } from "react";
import { env } from "@/lib/env";
import { getSiteSettings } from "@/lib/site";
import { Providers } from "./providers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  return {
    metadataBase: new URL(env.SITE_URL),
    title: { default: site["site.name"], template: `%s · ${site["site.name"]}` },
    description: site["site.tagline"],
    openGraph: { siteName: site["site.name"], type: "website" },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Runs before first paint so there is no flash: saved choice, else light. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.dataset.theme=localStorage.getItem("prephub-theme")==="dark"?"dark":"light"}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

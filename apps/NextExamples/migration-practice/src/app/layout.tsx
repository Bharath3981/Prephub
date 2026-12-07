import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import "@/styles/globals.css"; // was in _app.tsx
import { Providers } from "./providers";
import { Header } from "@/components/Header";
import { Telemetry } from "@/components/Telemetry";

// Font: was in _app.tsx
const inter = Inter({ subsets: ["latin"] });

// Title: was <Head><title> in _app.tsx
export const metadata: Metadata = {
  title: { default: "DeskKit", template: "%s | DeskKit" },
};

// Theme colour: was a <meta> tag in _document.tsx
export const viewport: Viewport = { themeColor: "#4338ca" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // <html> and <body>: were <Html> and <body> in _document.tsx
    <html lang="en">
      <body className="practice-body bg-slate-50 text-slate-900 antialiased">
        {/* Everything below was in _app.tsx */}
        <div className={`${inter.className} flex min-h-screen flex-col`}>
          <Providers>
            {/* {children} replaces <Component {...pageProps} /> */}
            <Telemetry />
            <Header />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
            <Footer />
          </Providers>
        </div>
      </body>
    </html>
  );
}

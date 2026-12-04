import type { NextPage } from "next";
import type { AppProps, NextWebVitalsMetric } from "next/app";
import { Inter } from "next/font/google";
import Head from "next/head";
import type { ReactElement, ReactNode } from "react";
import { Header } from "@/components/Header";
import { RouteProgress } from "@/components/RouteProgress";
import { CartProvider } from "@/context/cart";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"] });

// The per-page layout pattern: a page may define getLayout.
export type PageWithLayout<P = object> = NextPage<P> & {
  getLayout?: (page: ReactElement) => ReactNode;
};

export function reportWebVitals(metric: NextWebVitalsMetric) {
  console.log("web vital:", metric.name, Math.round(metric.value));
}

export default function App({ Component, pageProps }: AppProps & { Component: PageWithLayout }) {
  const getLayout = Component.getLayout ?? ((page: ReactElement) => page);

  return (
    <CartProvider>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Migration practice</title>
      </Head>
      <div className={inter.className}>
        <RouteProgress />
        <Header />
        <main>{getLayout(<Component {...pageProps} />)}</main>
      </div>
    </CartProvider>
  );
}

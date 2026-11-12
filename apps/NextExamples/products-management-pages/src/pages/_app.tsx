import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Banner } from "@/components/Banner";

// _app.tsx wraps EVERY page (there is only one, at the root of pages/). It is the Pages Router's version of the root layout:
// the Banner is rendered once here, and the current page goes below it.
export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Banner />
      <Component {...pageProps} />
    </>
  );
}

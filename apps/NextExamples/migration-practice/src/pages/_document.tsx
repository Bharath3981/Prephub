import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="theme-color" content="#4338ca" />
      </Head>
      <body className="practice-body">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

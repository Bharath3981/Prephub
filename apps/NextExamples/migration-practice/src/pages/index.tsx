import Head from "next/head";
import Image from "next/image";
import Script from "next/script";
import hero from "../../public/hero.png";
import styles from "@/styles/Home.module.css";

// A plain static page: next/head, next/image, next/script and a CSS module.
export default function Home() {
  return (
    <>
      <Head>
        <title>Home | Migration practice</title>
        <meta name="description" content="Practise moving from the Pages Router to the App Router." />
        <meta property="og:title" content="Migration practice" />
      </Head>
      <Script src="/js/analytics.js" strategy="afterInteractive" />
      <h1 className={styles.title}>Migration practice</h1>
      <Image src={hero} alt="Colour banner" preload placeholder="blur" style={{ maxWidth: "100%", height: "auto" }} />
      <p>Every page in this app uses a different Pages Router feature. See the README.</p>
    </>
  );
}

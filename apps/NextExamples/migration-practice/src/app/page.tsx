import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import hero from "../../public/hero.png";
import styles from "@/styles/Home.module.css";
import type { Metadata } from "next";

const FEATURES = [
  ["/products", "🛒", "Shop", "Keyboards, screens and more."],
  ["/blog", "📰", "Blog", "Guides for a better desk."],
  ["/docs", "❓", "Help center", "Setup guides and answers."],
];

export const metadata: Metadata = {
  title: { absolute: "DeskKit | Tools for a better desk" },
  description: "Desk gear, guides and help. A practice app for the App Router migration.",
  openGraph: { title: "DeskKit" },
};

// A plain static page: next/head, next/image, next/script and a CSS module.
export default function Home() {
  return (
    <>
      <Script src="/js/analytics.js" strategy="afterInteractive" />
      <section className="card overflow-hidden !p-0">
        <Image src={hero} alt="Colour banner" preload placeholder="blur" className="h-40 w-full object-cover" />
        <div className="p-8">
          <h1 className={`${styles.title} text-4xl font-extrabold`}>Tools for a better desk</h1>
          <p className="mt-3 max-w-xl text-slate-600">
            Gear that makes long working days comfortable, with honest guides to help you choose.
          </p>
          <div className="mt-5 flex gap-3">
            <Link href="/products" className="btn">
              Shop now
            </Link>
            <Link href="/blog" className="btn-secondary">
              Read the blog
            </Link>
          </div>
        </div>
      </section>
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {FEATURES.map(([href, icon, title, text]) => (
          <Link key={href} href={href} className="card-link">
            <p className="text-3xl">{icon}</p>
            <p className="mt-2 font-semibold">{title}</p>
            <p className="text-sm text-slate-600">{text}</p>
          </Link>
        ))}
      </section>
    </>
  );
}

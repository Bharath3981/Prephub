import { redirect } from "next/navigation";

/** The demo opens on the shop page. The two pages are siblings (shop and dashboard): neither path is a prefix of the other. */
export default function Page() {
  redirect("/examples/nextjs/revalidation/shop");
}

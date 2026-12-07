import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { getOrders } from "@/lib/data";
import { SESSION_COOKIE } from "@/lib/session";

export const metadata: Metadata = { title: "Orders" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// SSR: reading cookies(), headers() and searchParams makes the page dynamic (rendered on every request).
// Dynamic pages are not cached, which replaces res.setHeader("Cache-Control", "private, no-store").
export default async function Orders({ searchParams }: Props) {
  const user = (await cookies()).get(SESSION_COOKIE)?.value; // was: req.cookies
  if (!user) redirect("/login?next=/orders"); // was: return { redirect: ... }

  const query = await searchParams; // was: query in getServerSideProps
  const status = typeof query.status === "string" ? query.status : "";
  const userAgent = (await headers()).get("user-agent") ?? "unknown"; // was: req.headers
  const orders = await getOrders(user, status);

  const tab = (value: string, label: string) => (
    <Link href={value ? `/orders?status=${value}` : "/orders"} className={status === value ? "btn" : "btn-secondary"}>
      {label}
    </Link>
  );

  return (
    <>
      <PageHeader title={`Orders of ${user}`} badge="SSR">Rendered on the server for every request.</PageHeader>
      <div className="mb-4 flex gap-2">
        {tab("", "All")}
        {tab("paid", "Paid")}
        {tab("shipped", "Shipped")}
      </div>
      <ul className="card divide-y divide-slate-100">
        {orders.map((o) => (
          <li key={o.id} className="flex justify-between py-3">
            <span className="font-medium">{o.id}</span>
            <span>${o.total}</span>
            <span className={`rounded-full px-2 text-xs leading-6 ${o.status === "paid" ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>{o.status}</span>
          </li>
        ))}
        {orders.length === 0 && <li className="py-3 text-slate-500">No orders.</li>}
      </ul>
      <p className="mt-3 text-xs text-slate-400">Your browser: {userAgent}</p>
    </>
  );
}

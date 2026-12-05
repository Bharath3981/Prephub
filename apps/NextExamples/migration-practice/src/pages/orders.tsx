import { PageHeader } from "@/components/ui";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import { getOrders, type Order } from "@/lib/data";
import { SESSION_COOKIE } from "@/lib/session";

interface Props {
  user: string;
  orders: Order[];
  status: string;
  userAgent: string;
}

// SSR: cookies, query string, request headers, a response header and a redirect.
export const getServerSideProps: GetServerSideProps<Props> = async ({ req, res, query }) => {
  const user = req.cookies[SESSION_COOKIE];
  if (!user) return { redirect: { destination: "/login?next=/orders", permanent: false } };

  const status = typeof query.status === "string" ? query.status : "";
  res.setHeader("Cache-Control", "private, no-store");

  return {
    props: { user, status, orders: await getOrders(user, status), userAgent: req.headers["user-agent"] ?? "unknown" },
  };
};

export default function Orders({ user, orders, status, userAgent }: Props) {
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

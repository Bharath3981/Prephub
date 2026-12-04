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
  return (
    <>
      <h1>Orders of {user} (SSR)</h1>
      <p>
        <Link href="/orders">All</Link> | <Link href="/orders?status=paid">Paid</Link> |{" "}
        <Link href="/orders?status=shipped">Shipped</Link>
      </p>
      <p>Filter: {status || "none"}</p>
      <ul>
        {orders.map((o) => (
          <li key={o.id}>
            {o.id}: ${o.total} ({o.status})
          </li>
        ))}
      </ul>
      <small>Your browser: {userAgent}</small>
    </>
  );
}

"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, PageHeader } from "@/components/ui/card";
import { NAV, canSee } from "@/lib/admin/nav";
import { useAuth } from "@/lib/auth/auth-context";

export function Dashboard() {
  const { user, can } = useAuth();
  if (!user) return null;
  const items = NAV.flatMap((s) => s.items).filter((i) => i.href !== "/admin" && canSee(i, can));

  return (
    <div>
      <PageHeader title={`Welcome, ${user.name}`} description={`You are signed in as ${user.role}.`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="h-full p-5 transition-shadow hover:shadow-md">
              <h2 className="font-semibold">{item.label}</h2>
              {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
            </Card>
          </Link>
        ))}
      </div>

      <Card className="mt-8 p-5">
        <h2 className="font-semibold">Your permissions ({user.permissions.length})</h2>
        <p className="mt-1 text-sm text-muted">What your role allows. The server checks these on every request.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {user.permissions.map((p) => (
            <Badge key={p}>{p}</Badge>
          ))}
        </div>
      </Card>
    </div>
  );
}

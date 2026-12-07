import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NewProductForm, PriceForm } from "@/components/AdminForms";
import { PageHeader } from "@/components/ui";
import { getProducts } from "@/lib/data";
import { SESSION_COOKIE } from "@/lib/session";

export const metadata: Metadata = { title: "Admin" };

export default async function Admin() {
  if (!(await cookies()).has(SESSION_COOKIE)) redirect("/login?next=/admin");
  const products = await getProducts();

  return (
    <>
      <PageHeader title="Admin" badge="Server Actions">Change prices and add products.</PageHeader>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card space-y-3">
          {products.map((p) => (
            <PriceForm key={p.id} product={p} />
          ))}
        </div>
        <NewProductForm />
      </div>
    </>
  );
}

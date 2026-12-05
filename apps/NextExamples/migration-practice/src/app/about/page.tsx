import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "About" };
// The easiest page: start your migration here.
export default function About() {
  return (
    <>
      <PageHeader title="About us" badge="Static">
        We are a small shop for people who work at a desk all day.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["2024", "Founded"],
          ["5", "Products we trust"],
          ["30 days", "Free returns"],
        ].map(([value, label]) => (
          <div key={label} className="card text-center">
            <p className="text-3xl font-bold text-indigo-600">{value}</p>
            <p className="text-sm text-slate-600">{label}</p>
          </div>
        ))}
      </div>
    </>
  );
}

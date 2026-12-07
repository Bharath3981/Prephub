"use client";
import { useActionState } from "react";
import { addProductAction, savePriceAction } from "@/app/actions";
import type { Product } from "@/lib/data";

export function PriceForm({ product }: { product: Product }) {
  const [state, action, pending] = useActionState(savePriceAction, { message: "" });
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={product.id} />
      <span className="w-32 text-sm font-medium">{product.icon} {product.name}</span>
      <input className="input" name="price" type="number" min="1" defaultValue={product.price} aria-label={`Price of ${product.name}`} />
      <button className="btn-secondary" disabled={pending}>{pending ? "..." : "Save"}</button>
      {state.message && <span role="status" className="text-xs text-indigo-700">{state.message}</span>}
    </form>
  );
}

export function NewProductForm() {
  const [state, action, pending] = useActionState(addProductAction, { message: "" });
  return (
    <form action={action} className="card h-fit space-y-3">
      <h2 className="font-semibold">New product</h2>
      <input className="input" name="name" placeholder="Name" aria-label="Name" required />
      <input className="input" name="price" type="number" min="1" placeholder="Price" aria-label="Price" required />
      <button className="btn" disabled={pending}>{pending ? "Adding..." : "Add product"}</button>
      {state.message && <p role="status" className="text-sm text-indigo-700">{state.message}</p>}
    </form>
  );
}

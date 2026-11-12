"use client"; // a button with a click handler, so it is a Client Component. It sits inside the server-rendered products table.

import { useState, useTransition } from "react";
import { addToCartAction } from "@/app/actions";

export function AddToCartButton({ productId, outOfStock }: { productId: number; outOfStock: boolean }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const add = () =>
    startTransition(async () => {
      const added = await addToCartAction(productId); // runs on the server and changes the cart_items row in Postgres
      setMessage(added ? "" : "No more stock");
    });

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <button onClick={add} disabled={outOfStock || pending}>
        {pending ? "Adding..." : "Add to cart"}
      </button>
      {message && <small style={{ color: "#b91c1c" }}>{message}</small>}
    </span>
  );
}

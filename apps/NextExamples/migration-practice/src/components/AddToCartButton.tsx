"use client"; // this is a client component

import { useCart } from "@/context/cart";

export function AddToCartButton() {
  const { add } = useCart(); // a hook, needs the client

  return (
    <button className="btn" onClick={add}>
      {/* an event, needs the client */}
      Add to cart
    </button>
  );
}

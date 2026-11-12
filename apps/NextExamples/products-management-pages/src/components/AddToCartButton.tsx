import { useState } from "react";
import { callApi } from "@/lib/api";

// The page components in the Pages Router run in the browser too, so a button with a click handler needs no special marker.
// The click calls the API route POST /api/cart, which changes the cart_items row in Postgres.
export function AddToCartButton({ productId, outOfStock, onAdded }: { productId: number; outOfStock: boolean; onAdded?: () => void }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  const add = async () => {
    setPending(true);
    const { data } = await callApi<{ added: boolean }>("POST", "/api/cart", { productId });
    setPending(false);
    setMessage(data.added ? "Added" : "No more stock");
    if (data.added) onAdded?.();
  };

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <button onClick={add} disabled={outOfStock || pending}>
        {pending ? "Adding..." : "Add to cart"}
      </button>
      {message && <small style={{ color: message === "Added" ? "#15803d" : "#b91c1c" }}>{message}</small>}
    </span>
  );
}

"use server";
// Server Actions: functions that run on the server but are called from forms in the browser.
// They are PUBLIC endpoints, so each one checks the caller itself.
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { addProduct, updatePrice } from "@/lib/data";
import { SESSION_COOKIE, USERS, safeNext } from "@/lib/session";

export type FormState = { message: string };

async function requireUser() {
  const user = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!user) redirect("/login");
  return user;
}

// was: pages/login.tsx posting to /api/login
export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = formData.get("user");
  if (typeof user !== "string" || !USERS.includes(user)) return { message: "Unknown user" };
  (await cookies()).set(SESSION_COOKIE, user, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 86400 });
  redirect(safeNext(formData.get("next")));
}

// was: fetch("/api/logout") then router.push("/login")
export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

// was: PUT /api/products/[id] + res.revalidate
export async function savePriceAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const id = String(formData.get("id"));
  const price = Number(formData.get("price"));
  if (!(price > 0)) return { message: "Price must be positive" };
  if (!(await updatePrice(id, price))) return { message: "Product not found" };
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  return { message: "Saved" };
}

// was: POST /api/products + res.revalidate
export async function addProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const price = Number(formData.get("price"));
  if (!name || !(price > 0)) return { message: "Name and a positive price are required" };
  await addProduct({ name, price, description: "Added from admin." });
  revalidatePath("/products");
  return { message: "Added" };
}

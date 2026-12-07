import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { addProduct, getProducts } from "@/lib/data";
import { SESSION_COOKIE } from "@/lib/session";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? ""; // was: req.query.q
  return NextResponse.json(await getProducts(q));
}

export async function POST(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) return NextResponse.json({ error: "Log in first" }, { status: 401 });
  const { name, price } = (await request.json().catch(() => ({}))) as { name?: unknown; price?: unknown };
  if (typeof name !== "string" || !name.trim() || typeof price !== "number" || !(price > 0)) {
    return NextResponse.json({ error: "name and a positive price are required" }, { status: 400 });
  }
  const product = await addProduct({ name: name.trim(), price, description: "Added from admin." });
  revalidatePath("/products"); // was: res.revalidate("/products")
  return NextResponse.json(product, { status: 201 });
}

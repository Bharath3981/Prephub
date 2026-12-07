import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getProduct, updatePrice } from "@/lib/data";
import { SESSION_COOKIE } from "@/lib/session";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const product = await getProduct((await params).id);
  return product ? NextResponse.json(product) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PUT(request: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!request.cookies.has(SESSION_COOKIE)) return NextResponse.json({ error: "Log in first" }, { status: 401 });
  const { price } = (await request.json().catch(() => ({}))) as { price?: unknown };
  if (typeof price !== "number" || !(price > 0)) return NextResponse.json({ error: "price must be positive" }, { status: 400 });
  const product = await updatePrice(id, price);
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  return NextResponse.json(product);
}

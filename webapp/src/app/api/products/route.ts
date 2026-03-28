import { getProducts } from "@/lib/db";

export async function GET() {
  try {
    const products = await getProducts();
    return Response.json(products);
  } catch (e) {
    return Response.json({ error: "Failed to load products" }, { status: 500 });
  }
}

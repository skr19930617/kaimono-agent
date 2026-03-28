import { getOrders } from "@/lib/db";

export async function GET() {
  try {
    const orders = await getOrders();
    return Response.json(orders);
  } catch {
    return Response.json({ error: "Failed to load orders" }, { status: 500 });
  }
}
